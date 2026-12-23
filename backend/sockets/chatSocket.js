
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

const MAX_MESSAGE_LENGTH = 5000;

const initializeChatSocket = (httpServer) => {
  const allowedOrigins = [
    'http://localhost:5173',
    'https://mern-stack-e-commerce-cloth.vercel.app',
    process.env.CLIENT_URL,
  ].filter(Boolean);

  const isAllowedVercelPreview = (origin) => {
    try {
      const url = new URL(origin);

      return (
        url.protocol === 'https:' &&
        /^mern-stack-e-commerce-[a-z0-9-]+-sachinacsius41-4359\.vercel\.app$/i.test(
          url.hostname
        )
      );
    } catch {
      return false;
    }
  };

  const io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (
          !origin ||
          allowedOrigins.includes(origin) ||
          isAllowedVercelPreview(origin)
        ) {
          return callback(null, true);
        }

        return callback(new Error('Socket CORS origin not allowed.'));
      },
      credentials: true,
    },
  });

  // Authenticate every socket connection using JWT.
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '') ||
        socket.handshake.headers?.cookie
          ?.split(';')
          .map((item) => item.trim())
          .find((item) => item.startsWith('token='))
          ?.slice(6);

      if (!token || !process.env.JWT_SECRET) {
        return next(new Error('Authentication required.'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user || user.isBlocked) {
        return next(new Error('Account unavailable.'));
      }

      socket.user = user;

      next();
    } catch {
      next(new Error('Invalid or expired authentication.'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    const role = socket.user.role;

    // Each user joins their own private room.
    socket.join(`user:${userId}`);

    // Admins join the admin notification room.
    if (role === 'admin') {
      socket.join('admins');
    }

    // Join a conversation only after checking ownership/role.
    socket.on('chat:join', async (payload, callback) => {
  try {
    const conversationId =
      typeof payload === 'string'
        ? payload
        : payload?.conversationId;

    if (!conversationId) {
      return callback?.({
        success: false,
        message: 'Conversation ID is required.',
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return callback?.({
        success: false,
        message: 'Conversation not found.',
      });
    }

    if (
      role !== 'admin' &&
      conversation.customer.toString() !== userId
    ) {
      return callback?.({
        success: false,
        message: 'Access denied.',
      });
    }

    socket.join(`conversation:${conversationId}`);

    callback?.({ success: true });
  } catch (error) {
    console.error('Chat join error:', error.message);

    callback?.({
      success: false,
      message: 'Unable to join conversation.',
    });
  }
});

    // Send and persist a message.
    socket.on('chat:send', async (payload, callback) => {
      try {
        const conversationId = payload?.conversationId;
        const text = payload?.text?.trim();

        if (!conversationId || !text || text.length > MAX_MESSAGE_LENGTH) {
          return callback?.({
            success: false,
            message: 'Invalid message.',
          });
        }

        let conversation = await Conversation.findById(conversationId);

        if (!conversation || conversation.status === 'closed') {
          return callback?.({
            success: false,
            message: 'Conversation is unavailable.',
          });
        }

        if (
          role !== 'admin' &&
          conversation.customer.toString() !== userId
        ) {
          return callback?.({
            success: false,
            message: 'Access denied.',
          });
        }

        const message = await Message.create({
          conversation: conversation._id,
          sender: socket.user._id,
          senderRole: role,
          text,
        });

        conversation.lastMessage = text;
        conversation.lastMessageAt = message.createdAt;
        conversation.lastMessageSender = socket.user._id;

        if (role === 'admin') {
          conversation.unreadForCustomer += 1;
          conversation.unreadForAdmin = 0;
        } else {
          conversation.unreadForAdmin += 1;
          conversation.unreadForCustomer = 0;
        }

        await conversation.save();

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar role')
          .lean();

        const result = {
          success: true,
          message: populatedMessage,
        };

        // Deliver to the conversation and customer.
        io.to(`conversation:${conversationId}`).emit(
          'chat:new-message',
          populatedMessage
        );

        // Notify all admin sessions when a customer sends a message.
        if (role !== 'admin') {
          io.to('admins').emit('chat:conversation-updated', {
            conversationId,
            conversation,
            message: populatedMessage,
          });
        } else {
          io.to(`user:${conversation.customer}`).emit(
            'chat:conversation-updated',
            {
              conversationId,
              conversation,
              message: populatedMessage,
            }
          );
        }

        callback?.(result);
      } catch (error) {
        console.error('Chat send error:', error.message);

        callback?.({
          success: false,
          message: 'Unable to send message.',
        });
      }
    });

    // Mark messages as read.
    socket.on('chat:read', async (payload, callback) => {
  try {
    const conversationId =
      typeof payload === 'string'
        ? payload
        : payload?.conversationId;

    if (!conversationId) {
      return callback?.({
        success: false,
        message: 'Conversation ID is required.',
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (
      !conversation ||
      (role !== 'admin' &&
        conversation.customer.toString() !== userId)
    ) {
      return callback?.({
        success: false,
        message: 'Access denied.',
      });
    }

    const senderRole = role === 'admin' ? 'customer' : 'admin';

    await Message.updateMany(
      {
        conversation: conversationId,
        senderRole,
        readAt: null,
      },
      {
        $set: { readAt: new Date() },
      }
    );

    if (role === 'admin') {
      conversation.unreadForAdmin = 0;
    } else {
      conversation.unreadForCustomer = 0;
    }

    await conversation.save();

    io.to(`conversation:${conversationId}`).emit(
      'chat:messages-read',
      {
        conversationId,
        readerRole: role,
      }
    );

    callback?.({ success: true });
  } catch (error) {
    console.error('Chat read error:', error.message);

    callback?.({
      success: false,
      message: 'Unable to mark messages as read.',
    });
  }
});

    // Typing indicator.
    socket.on('chat:typing', async (payload) => {
      try {
        const { conversationId, isTyping } = payload || {};

        const conversation = await Conversation.findById(conversationId);

        if (
          !conversation ||
          (role !== 'admin' &&
            conversation.customer.toString() !== userId)
        ) {
          return;
        }

        socket.to(`conversation:${conversationId}`).emit(
          'chat:typing',
          {
            userId,
            role,
            isTyping: Boolean(isTyping),
          }
        );
      } catch {
        // Ignore typing indicator errors.
      }
    });
  });

  return io;
};

export default initializeChatSocket;
