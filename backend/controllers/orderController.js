
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Address from '../models/Address.js';
import Coupon from '../models/Coupon.js';

import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

import { formatOrderNumber } from '../services/orderService.js';

import {
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
} from '../services/emailService.js';

import mongoose from 'mongoose';

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
];

const STATUS_MESSAGES = {
  pending: 'Your order has been placed successfully.',
  confirmed: 'Your order has been confirmed.',
  processing: 'Your order is being processed.',
  packed: 'Your order has been packed and is ready for dispatch.',
  shipped: 'Your order has been dispatched.',
  out_for_delivery: 'Your order is out for delivery.',
  delivered: 'Your order has been delivered successfully.',
  cancelled: 'Your order has been cancelled.',
  returned: 'Your order has been marked as returned.',
};

// Send customer email without interrupting order operations.
const safelySendOrderEmail = async (emailFunction, user, order, label) => {
  try {
    if (!user?.email) {
      console.warn(`${label}: Customer email not available.`);
      return;
    }

    await emailFunction(user, order);
  } catch (error) {
    console.error(`${label}:`, error.message);
  }
};

const addStatusHistory = (
  order,
  status,
  message,
  userId = null
) => {
  order.statusHistory.push({
    status,
    message:
      message ||
      STATUS_MESSAGES[status] ||
      'Order status updated.',
    updatedAt: new Date(),
    updatedBy: userId,
  });
};

// ============================================
// CREATE ORDER
// ============================================

export const createOrder = asyncHandler(async (req, res) => {
  const {
    addressId,
    paymentMethod,
    couponCode,
    notes,
  } = req.body;

  if (!['razorpay', 'cod'].includes(paymentMethod)) {
    throw new ApiError(400, 'Invalid payment method.');
  }

  const address = await Address.findOne({
    _id: addressId,
    user: req.user._id,
  });

  if (!address) {
    throw new ApiError(404, 'Shipping address not found.');
  }

  const cart = await Cart.findOne({
    user: req.user._id,
  }).populate('items.product');

  if (!cart || !cart.items.length) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (
      !product ||
      !product.isActive ||
      product.status !== 'active'
    ) {
      throw new ApiError(
        400,
        'A product in your cart is unavailable.'
      );
    }

    if (product.stock < item.quantity) {
      throw new ApiError(
        400,
        `${product.name} has insufficient stock.`
      );
    }

    const unitPrice =
      product.salePrice != null &&
      product.salePrice < product.price
        ? product.salePrice
        : product.price;

    subtotal += unitPrice * item.quantity;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0]?.url || '',
      price: unitPrice,
      quantity: item.quantity,
      sku: product.sku,
    });
  }

  subtotal = Number(subtotal.toFixed(2));

  // Coupon calculation
  let discount = 0;
  let coupon = null;

  if (couponCode) {
    coupon = await Coupon.findOne({
      code: String(couponCode).trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      throw new ApiError(400, 'Invalid coupon.');
    }

    const now = new Date();

    if (
      (coupon.startsAt && coupon.startsAt > now) ||
      (coupon.expiresAt && coupon.expiresAt < now)
    ) {
      throw new ApiError(
        400,
        'Coupon is not currently valid.'
      );
    }

    if (
      coupon.usageLimit &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      throw new ApiError(
        400,
        'Coupon usage limit reached.'
      );
    }

    if (subtotal < coupon.minOrderAmount) {
      throw new ApiError(
        400,
        'Order does not meet the coupon minimum.'
      );
    }

    const userUsage = coupon.usedBy.filter(
      (entry) =>
        entry.user.toString() === req.user._id.toString()
    ).length;

    if (
      coupon.perUserLimit &&
      userUsage >= coupon.perUserLimit
    ) {
      throw new ApiError(
        400,
        'You have reached your coupon usage limit.'
      );
    }

    discount =
      coupon.discountType === 'percentage'
        ? (subtotal * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscount != null) {
      discount = Math.min(discount, coupon.maxDiscount);
    }

    discount = Number(
      Math.min(discount, subtotal).toFixed(2)
    );
  }

  const shipping =
    subtotal - discount >= 1999 ? 0 : 99;

  const tax = 0;

  const total = Number(
    (subtotal - discount + shipping + tax).toFixed(2)
  );

  // Reserve stock
  const reserved = [];

  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        {
          new: true,
        }
      );

      if (!updated) {
        throw new ApiError(
          400,
          `Insufficient stock for ${item.name}.`
        );
      }

      reserved.push(item);
    }

    // Create order
    const order = await Order.create({
      orderNumber: formatOrderNumber(
        new mongoose.Types.ObjectId()
      ),

      user: req.user._id,

      items: orderItems,

      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        landmark: address.landmark,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      },

      paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',

      tracking: {},

      statusHistory: [
        {
          status: 'pending',
          message: STATUS_MESSAGES.pending,
          updatedAt: new Date(),
          updatedBy: req.user._id,
        },
      ],

      subtotal,
      shippingCharge: shipping,
      discount,
      tax,
      totalAmount: total,

      coupon: coupon?._id,

      notes,
    });

    // Update coupon usage
    if (coupon) {
      coupon.usedCount += 1;
      coupon.usedBy.push({
        user: req.user._id,
      });

      await coupon.save();
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    // Send complete order confirmation email
    await safelySendOrderEmail(
      sendOrderConfirmationEmail,
      req.user,
      order,
      'Order confirmation email failed'
    );

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order,
    });
  } catch (error) {
    // Restore reserved stock if order creation fails.
    await Promise.allSettled(
      reserved.map((item) =>
        Product.updateOne(
          { _id: item.product },
          {
            $inc: { stock: item.quantity },
          }
        )
      )
    );

    throw error;
  }
});

// ============================================
// CUSTOMER ORDERS
// ============================================

export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(
    1,
    Number(req.query.page) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 10)
  );

  const [orders, total] = await Promise.all([
    Order.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Order.countDocuments({
      user: req.user._id,
    }),
  ]);

  res.status(200).json({
    success: true,
    orders,

    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// ============================================
// GET SINGLE ORDER
// ============================================

export const getOrderById = asyncHandler(async (req, res) => {
  const filter = {
    _id: req.params.id,
  };

  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }

  const order = await Order.findOne(filter).populate(
    'user',
    'name email'
  );

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

// ============================================
// CANCEL CUSTOMER ORDER
// ============================================

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    throw new ApiError(
      400,
      'This order can no longer be cancelled.'
    );
  }

  if (order.paymentStatus === 'paid') {
    throw new ApiError(
      400,
      'This order has been paid. Contact support to request a refund.'
    );
  }

  for (const item of order.items) {
    await Product.updateOne(
      {
        _id: item.product,
      },
      {
        $inc: { stock: item.quantity },
      }
    );
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();

  addStatusHistory(
    order,
    'cancelled',
    STATUS_MESSAGES.cancelled,
    req.user._id
  );

  await order.save();

  // Send cancellation email with complete order details.
  await safelySendOrderEmail(
    sendOrderStatusEmail,
    req.user,
    order,
    'Order cancellation email failed'
  );

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully.',
    order,
  });
});

// ============================================
// ADMIN: GET ALL ORDERS
// ============================================

export const getAllOrders = asyncHandler(async (req, res) => {
  const page = Math.max(
    1,
    Number(req.query.page) || 1
  );

  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 20)
  );

  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.paymentStatus) {
    filter.paymentStatus = req.query.paymentStatus;
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,

    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// ============================================
// ADMIN: UPDATE ORDER STATUS
// ============================================

export const updateOrderStatus = asyncHandler(
  async (req, res) => {
    const { status, message } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      throw new ApiError(
        400,
        'Invalid order status.'
      );
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      throw new ApiError(404, 'Order not found.');
    }

    if (['cancelled', 'returned'].includes(order.status)) {
      throw new ApiError(
        400,
        'This order is already closed.'
      );
    }

    const previousStatus = order.status;

    if (
      status === 'cancelled' &&
      order.paymentStatus === 'paid'
    ) {
      throw new ApiError(
        400,
        'Paid orders require refund processing before cancellation.'
      );
    }

    // Restore stock when admin cancels order.
    if (
      status === 'cancelled' &&
      previousStatus !== 'cancelled'
    ) {
      for (const item of order.items) {
        await Product.updateOne(
          {
            _id: item.product,
          },
          {
            $inc: { stock: item.quantity },
          }
        );
      }

      order.cancelledAt = new Date();
    }

    if (status === 'delivered') {
      order.deliveredAt = new Date();

      if (order.paymentMethod === 'cod') {
        order.paymentStatus = 'paid';
      }
    }

    if (status !== previousStatus) {
      order.status = status;

      addStatusHistory(
        order,
        status,
        message || STATUS_MESSAGES[status],
        req.user._id
      );
    }

    await order.save();

    // Notify customer only when status actually changes.
    if (previousStatus !== status) {
      const populatedOrder = await order.populate(
        'user',
        'name email'
      );

      await safelySendOrderEmail(
        sendOrderStatusEmail,
        populatedOrder.user,
        populatedOrder,
        'Order status email failed'
      );
    }

    res.status(200).json({
      success: true,
      message: 'Order status updated.',
      order,
    });
  }
);

// ============================================
// ADMIN: UPDATE TRACKING
// ============================================

export const updateOrderTracking = asyncHandler(
  async (req, res) => {
    const {
      courierName,
      trackingNumber,
      trackingUrl,
      estimatedDelivery,
    } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      throw new ApiError(404, 'Order not found.');
    }

    if (['cancelled', 'returned'].includes(order.status)) {
      throw new ApiError(
        400,
        'Tracking cannot be updated for a closed order.'
      );
    }

    if (
      estimatedDelivery &&
      Number.isNaN(new Date(estimatedDelivery).getTime())
    ) {
      throw new ApiError(
        400,
        'Invalid estimated delivery date.'
      );
    }

    if (trackingUrl) {
      try {
        const parsedUrl = new URL(trackingUrl);

        if (
          !['http:', 'https:'].includes(parsedUrl.protocol)
        ) {
          throw new Error('Invalid protocol');
        }
      } catch {
        throw new ApiError(
          400,
          'Please provide a valid tracking URL.'
        );
      }
    }

    order.tracking = {
      courierName: courierName?.trim() || '',
      trackingNumber: trackingNumber?.trim() || '',
      trackingUrl: trackingUrl?.trim() || '',

      estimatedDelivery: estimatedDelivery
        ? new Date(estimatedDelivery)
        : null,
    };

    await order.save();

    res.status(200).json({
      success: true,
      message: 'Tracking details updated successfully.',
      order,
    });
  }
);
