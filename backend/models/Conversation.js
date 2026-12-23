
import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },

    lastMessage: {
      type: String,
      default: '',
      maxlength: 5000,
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },

    lastMessageSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    unreadForAdmin: {
      type: Number,
      default: 0,
      min: 0,
    },

    unreadForCustomer: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ lastMessageAt: -1 });

const Conversation = mongoose.model(
  'Conversation',
  conversationSchema
);

export default Conversation;
