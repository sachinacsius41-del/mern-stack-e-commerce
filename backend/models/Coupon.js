
import mongoose from 'mongoose';

const couponUsageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
});

const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },

  description: {
    type: String,
    default: '',
  },

  discountType: {
    type: String,
    enum: ['percentage', 'fixed'],
    required: true,
  },

  discountValue: {
    type: Number,
    required: true,
    min: 0,
  },

  maxDiscount: {
    type: Number,
    default: null,
    min: 0,
  },

  minOrderAmount: {
    type: Number,
    default: 0,
    min: 0,
  },

  usageLimit: {
    type: Number,
    default: null,
    min: 1,
  },

  usedCount: {
    type: Number,
    default: 0,
    min: 0,
  },

  perUserLimit: {
    type: Number,
    default: 1,
    min: 1,
  },

  usedBy: {
    type: [couponUsageSchema],
    default: [],
  },

  startsAt: {
    type: Date,
    default: null,
  },

  expiresAt: {
    type: Date,
    default: null,
  },

  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

const Coupon = mongoose.model('Coupon', couponSchema);

export default Coupon;
