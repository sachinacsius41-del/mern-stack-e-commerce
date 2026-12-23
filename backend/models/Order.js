
import mongoose from 'mongoose';

// Order item schema
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },

  name: {
    type: String,
    required: true,
    trim: true,
  },

  image: {
    type: String,
    default: '',
  },

  price: {
    type: Number,
    required: true,
    min: 0,
  },

  quantity: {
    type: Number,
    required: true,
    min: 1,
  },

  sku: {
    type: String,
    default: '',
    trim: true,
  },

  // Product variant snapshot
  variantId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },

  color: {
    type: String,
    default: '',
    trim: true,
  },

  colorCode: {
    type: String,
    default: '',
    trim: true,
  },

  size: {
    type: String,
    default: '',
    trim: true,
  },
}, {
  _id: false,
});

// Shipping address schema
const addressSchema = new mongoose.Schema({
  fullName: {
    type: String,
    default: '',
  },

  phone: {
    type: String,
    default: '',
  },

  addressLine1: {
    type: String,
    default: '',
  },

  addressLine2: {
    type: String,
    default: '',
  },

  landmark: {
    type: String,
    default: '',
  },

  city: {
    type: String,
    default: '',
  },

  state: {
    type: String,
    default: '',
  },

  postalCode: {
    type: String,
    default: '',
  },

  country: {
    type: String,
    default: '',
  },
}, {
  _id: false,
});

// Order status history schema
const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'processing',
      'packed',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'returned',
    ],
    required: true,
  },

  message: {
    type: String,
    default: '',
  },

  updatedAt: {
    type: Date,
    default: Date.now,
  },

  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
}, {
  _id: false,
});

// Tracking schema
const trackingSchema = new mongoose.Schema({
  courierName: {
    type: String,
    default: '',
  },

  trackingNumber: {
    type: String,
    default: '',
  },

  trackingUrl: {
    type: String,
    default: '',
  },

  estimatedDelivery: {
    type: Date,
    default: null,
  },
}, {
  _id: false,
});

// Main order schema
const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true,
    trim: true,
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },

  items: {
    type: [orderItemSchema],
    required: true,
    validate: {
      validator: (items) => items.length > 0,
      message: 'Order must contain at least one item.',
    },
  },

  shippingAddress: {
    type: addressSchema,
    required: true,
  },

  paymentMethod: {
    type: String,
    enum: ['razorpay', 'cod'],
    required: true,
  },

  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },

  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'processing',
      'packed',
      'shipped',
      'out_for_delivery',
      'delivered',
      'cancelled',
      'returned',
    ],
    default: 'pending',
  },

  tracking: {
    type: trackingSchema,
    default: () => ({}),
  },

  statusHistory: {
    type: [statusHistorySchema],
    default: [],
  },

  subtotal: {
    type: Number,
    required: true,
    min: 0,
  },

  shippingCharge: {
    type: Number,
    default: 0,
    min: 0,
  },

  discount: {
    type: Number,
    default: 0,
    min: 0,
  },

  tax: {
    type: Number,
    default: 0,
    min: 0,
  },

  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },

  coupon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    default: null,
  },

  notes: {
    type: String,
    default: '',
  },

  cancelledAt: {
    type: Date,
    default: null,
  },

  deliveredAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });

// orderNumber already has unique: true.
// Do not add another orderNumber index.

const Order = mongoose.model('Order', orderSchema);

export default Order;
