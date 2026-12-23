
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Address from '../models/Address.js';
import Coupon from '../models/Coupon.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { formatOrderNumber } from '../services/orderService.js';
import {
  reserveInventory,
  releaseInventory,
} from '../services/inventoryService.js';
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

const addStatusHistory = (order, status, message, userId = null) => {
  order.statusHistory.push({
    status,
    message: message || STATUS_MESSAGES[status] || 'Order status updated.',
    updatedAt: new Date(),
    updatedBy: userId,
  });
};

const hasColorSizeVariants = (product) =>
  product.variants?.some(
    (variant) => variant.color?.trim() && variant.size?.trim()
  );

const getVariant = (product, variantId) => {
  if (!variantId) return null;

  return product.variants?.find(
    (variant) => String(variant._id) === String(variantId)
  ) || null;
};

const getEffectivePrice = (product, variant = null) => {
  const price = variant?.price ?? product.price;
  const salePrice = variant?.salePrice;

  return salePrice != null && salePrice < price
    ? salePrice
    : price;
};

const getProductImage = (product, variant = null) =>
  variant?.images?.[0]?.url || product.images?.[0]?.url || '';

/**
 * Atomically claim cancellation before restoring stock.
 * This prevents two simultaneous cancellation requests
 * from restoring the same order's stock twice.
 */
const cancelOrderAndRestoreStock = async (order, userId) => {
  if (!['pending', 'confirmed'].includes(order.status)) {
    throw new ApiError(400, 'This order can no longer be cancelled.');
  }

  if (order.paymentStatus === 'paid') {
    throw new ApiError(
      400,
      'Paid orders require refund processing before cancellation.'
    );
  }

  const previousStatus = order.status;
  const cancelledAt = new Date();

  const claimedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      status: { $in: ['pending', 'confirmed'] },
      paymentStatus: { $ne: 'paid' },
    },
    {
      $set: {
        status: 'cancelled',
        cancelledAt,
      },
    },
    {
      new: true,
    }
  );

  if (!claimedOrder) {
    throw new ApiError(
      400,
      'This order has already been cancelled or updated.'
    );
  }

  try {
    await releaseInventory(
      claimedOrder.items.map((item) => ({
        product: item.product,
        variantId: item.variantId,
        quantity: item.quantity,
      }))
    );

    claimedOrder.statusHistory.push({
      status: 'cancelled',
      message: STATUS_MESSAGES.cancelled,
      updatedAt: cancelledAt,
      updatedBy: userId,
    });

    await claimedOrder.save();

    return claimedOrder;
  } catch (error) {
    // Restore the previous order state if stock restoration fails.
    await Order.updateOne(
      {
        _id: claimedOrder._id,
        status: 'cancelled',
        cancelledAt,
      },
      {
        $set: {
          status: previousStatus,
          cancelledAt: null,
        },
      }
    );

    throw error;
  }
};

/**
 * CREATE ORDER
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, couponCode, notes } = req.body;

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

  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product');

  if (!cart || !cart.items.length) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of cart.items) {
    const product = item.product;

    if (!product || !product.isActive || product.status !== 'active') {
      throw new ApiError(
        400,
        'A product in your cart is unavailable.'
      );
    }

    const variantProduct = hasColorSizeVariants(product);
    let variant = null;

    if (item.variantId) {
      variant = getVariant(product, item.variantId);

      if (
        !variant ||
        !variant.color?.trim() ||
        !variant.size?.trim()
      ) {
        throw new ApiError(
          400,
          `The selected variant for ${product.name} is unavailable.`
        );
      }
    } else if (variantProduct) {
      throw new ApiError(
        400,
        `Please select a color and size for ${product.name}.`
      );
    }

    const availableStock = Number(
      variant ? variant.stock : product.stock
    );

    if (availableStock < item.quantity) {
      throw new ApiError(
        400,
        `Insufficient stock for ${product.name}.`
      );
    }

    const unitPrice = getEffectivePrice(product, variant);

    subtotal += unitPrice * item.quantity;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: getProductImage(product, variant),
      price: unitPrice,
      quantity: item.quantity,
      sku: variant?.sku || product.sku || '',
      variantId: variant?._id || null,
      color: variant?.color || '',
      colorCode: variant?.colorCode || '',
      size: variant?.size || '',
    });
  }

  subtotal = Number(subtotal.toFixed(2));

  // COUPON VALIDATION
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
      throw new ApiError(400, 'Coupon is not currently valid.');
    }

    if (
      coupon.usageLimit != null &&
      coupon.usedCount >= coupon.usageLimit
    ) {
      throw new ApiError(400, 'Coupon usage limit reached.');
    }

    if (subtotal < coupon.minOrderAmount) {
      throw new ApiError(
        400,
        'Order does not meet the coupon minimum.'
      );
    }

    const userUsage = (coupon.usedBy || []).filter(
      (entry) =>
        entry.user.toString() === req.user._id.toString()
    ).length;

    if (
      coupon.perUserLimit != null &&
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

  const shipping = subtotal - discount >= 1999 ? 0 : 99;
  const tax = 0;

  const total = Number(
    (subtotal - discount + shipping + tax).toFixed(2)
  );

  let reserved = [];
  let createdOrder = null;
  let couponUpdated = false;
  let couponUsageId = null;

  try {
    // RESERVE INVENTORY
    reserved = await reserveInventory(orderItems);

    // CREATE ORDER
    createdOrder = await Order.create({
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
      coupon: coupon?._id || null,
      notes,
    });

    // UPDATE COUPON USAGE
    if (coupon) {
      const usageEntry = {
        _id: new mongoose.Types.ObjectId(),
        user: req.user._id,
      };

      const couponResult = await Coupon.updateOne(
        {
          _id: coupon._id,
          isActive: true,
          $or: [
            { usageLimit: null },
            { usageLimit: { $exists: false } },
            {
              $expr: {
                $lt: ['$usedCount', '$usageLimit'],
              },
            },
          ],
        },
        {
          $inc: { usedCount: 1 },
          $push: { usedBy: usageEntry },
        }
      );

      if (couponResult.modifiedCount !== 1) {
        throw new ApiError(
          400,
          'Coupon usage limit reached.'
        );
      }

      couponUpdated = true;
      couponUsageId = usageEntry._id;
    }

    // CLEAR CART
    cart.items = [];
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order: createdOrder,
    });
  } catch (error) {
    // ROLLBACK COUPON
    if (couponUpdated && coupon) {
      await Coupon.updateOne(
        { _id: coupon._id },
        {
          $inc: { usedCount: -1 },
          $pull: {
            usedBy: { _id: couponUsageId },
          },
        }
      );
    }

    // REMOVE CREATED ORDER
    if (createdOrder) {
      await Order.deleteOne({
        _id: createdOrder._id,
      });
    }

    // RESTORE RESERVED INVENTORY
    if (reserved.length > 0) {
      await releaseInventory(reserved);
    }

    throw error;
  }
});

/**
 * GET CUSTOMER ORDERS
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 10)
  );

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Order.countDocuments({ user: req.user._id }),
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

/**
 * GET ORDER DETAILS
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const filter = { _id: req.params.id };

  if (req.user.role !== 'admin') {
    filter.user = req.user._id;
  }

  const order = await Order.findOne(filter)
    .populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

/**
 * CANCEL CUSTOMER ORDER
 */
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const cancelledOrder = await cancelOrderAndRestoreStock(
    order,
    req.user._id
  );

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully.',
    order: cancelledOrder,
  });
});

/**
 * GET ALL ORDERS (ADMIN)
 */
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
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

/**
 * UPDATE ORDER STATUS (ADMIN)
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid order status.');
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (['cancelled', 'returned'].includes(order.status)) {
    throw new ApiError(400, 'This order is already closed.');
  }

  if (status === 'cancelled') {
    if (!['pending', 'confirmed'].includes(order.status)) {
      throw new ApiError(
        400,
        'This order can no longer be cancelled.'
      );
    }

    const cancelledOrder = await cancelOrderAndRestoreStock(
      order,
      req.user._id
    );

    return res.status(200).json({
      success: true,
      message: 'Order cancelled and inventory restored.',
      order: cancelledOrder,
    });
  }

  if (status === 'delivered') {
    order.deliveredAt = new Date();

    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }
  }

  if (status !== order.status) {
    order.status = status;

    addStatusHistory(
      order,
      status,
      message || STATUS_MESSAGES[status],
      req.user._id
    );
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Order status updated.',
    order,
  });
});

/**
 * UPDATE ORDER TRACKING (ADMIN)
 */
export const updateOrderTracking = asyncHandler(async (req, res) => {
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

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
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
});
