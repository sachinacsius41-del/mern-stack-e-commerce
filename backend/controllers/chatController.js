
import mongoose from 'mongoose';

import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const MESSAGE_LIMIT = 50;

const validateObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Customer: Get or create own conversation
export const getMyConversation = asyncHandler(async (req, res) => {
  if (req.user.role !== 'customer') {
    throw new ApiError(403, 'Only customers can access this resource.');
  }

  let conversation = await Conversation.findOne({
    customer: req.user._id,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      customer: req.user._id,
    });
  }

  res.status(200).json({
    success: true,
    conversation,
  });
});

// Customer: Get own messages
export const getMyMessages = asyncHandler(async (req, res) => {
  if (!validateObjectId(req.params.conversationId)) {
    throw new ApiError(400, 'Invalid conversation ID.');
  }

  const conversation = await Conversation.findOne({
    _id: req.params.conversationId,
    customer: req.user._id,
  });

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    MESSAGE_LIMIT,
    Math.max(1, Number(req.query.limit) || MESSAGE_LIMIT)
  );

  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversation._id })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Message.countDocuments({
      conversation: conversation._id,
    }),
  ]);

  res.status(200).json({
    success: true,
    messages: messages.reverse(),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Admin: Get all conversations
export const getAllConversations = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 20)
  );

  const search = req.query.search?.trim();

  const filter = {};

  if (search) {
    const users = await mongoose.model('User').find({
      role: 'customer',
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');

    filter.customer = {
      $in: users.map((user) => user._id),
    };
  }

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .populate('customer', 'name email avatar')
      .populate('lastMessageSender', 'name role')
      .sort({ lastMessageAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Conversation.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    conversations,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Admin: Get messages from a customer conversation
export const getAdminMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;

  if (!validateObjectId(conversationId)) {
    throw new ApiError(400, 'Invalid conversation ID.');
  }

  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    MESSAGE_LIMIT,
    Math.max(1, Number(req.query.limit) || MESSAGE_LIMIT)
  );

  const [messages, total] = await Promise.all([
    Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Message.countDocuments({
      conversation: conversationId,
    }),
  ]);

  res.status(200).json({
    success: true,
    conversation,
    messages: messages.reverse(),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});
