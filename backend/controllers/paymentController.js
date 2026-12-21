
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';

import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

import {
  createRazorpayOrder,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from '../services/paymentService.js';

// Create Razorpay payment order
export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  if (!orderId) {
    throw new ApiError(400, 'Order ID is required.');
  }

  const order = await Order.findOne({
    _id: orderId,
    user: req.user._id,
  });

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.paymentMethod !== 'razorpay') {
    throw new ApiError(400, 'This order does not use Razorpay.');
  }

  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'This order has already been paid.');
  }

  if (order.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled orders cannot be paid.');
  }

  const razorpayOrder = await createRazorpayOrder({
    amount: order.total,
    receipt: order.orderNumber,
    notes: {
      orderId: order._id.toString(),
    },
  });

  await Payment.create({
    order: order._id,
    user: req.user._id,
    provider: 'razorpay',
    amount: order.total,
    currency: 'INR',
    status: 'pending',
    razorpayOrderId: razorpayOrder.id,
  });

  res.status(201).json({
    success: true,
    message: 'Payment order created successfully.',
    razorpayOrder,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

// Verify Razorpay payment
export const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  if (
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    throw new ApiError(
      400,
      'Payment verification details are incomplete.'
    );
  }

  const payment = await Payment.findOne({
    razorpayOrderId: razorpay_order_id,
    user: req.user._id,
  });

  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  if (payment.status === 'success') {
    return res.status(200).json({
      success: true,
      message: 'Payment already verified.',
    });
  }

  const valid = verifyRazorpaySignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });

  if (!valid) {
    payment.status = 'failed';
    payment.failureReason = 'Invalid payment signature';
    await payment.save();

    throw new ApiError(400, 'Payment verification failed.');
  }

  const order = await Order.findById(payment.order);

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.paymentStatus === 'paid') {
    return res.status(200).json({
      success: true,
      message: 'Payment already completed.',
    });
  }

  if (order.status === 'cancelled') {
    throw new ApiError(400, 'This order has been cancelled.');
  }

  payment.status = 'success';
  payment.razorpayPaymentId = razorpay_payment_id;
  payment.razorpaySignature = razorpay_signature;

  await payment.save();

  order.paymentStatus = 'paid';
  order.status = 'confirmed';

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Payment verified successfully.',
    order,
  });
});

// Handle Razorpay webhook
export const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.body;

  if (!Buffer.isBuffer(rawBody)) {
    throw new ApiError(400, 'Webhook raw body is not available.');
  }

  const valid = verifyWebhookSignature({
    rawBody,
    signature,
  });

  if (!valid) {
    throw new ApiError(400, 'Invalid webhook signature.');
  }

  let event;

  try {
    event = JSON.parse(rawBody.toString('utf8'));
  } catch {
    throw new ApiError(400, 'Invalid webhook payload.');
  }

  if (event.event === 'payment.captured') {
    const entity = event.payload?.payment?.entity;

    if (entity?.order_id) {
      const payment = await Payment.findOne({
        razorpayOrderId: entity.order_id,
      });

      if (payment && payment.status !== 'success') {
        payment.status = 'success';
        payment.razorpayPaymentId = entity.id;

        await payment.save();

        await Order.findByIdAndUpdate(payment.order, {
          paymentStatus: 'paid',
          status: 'confirmed',
        });
      }
    }
  }

  if (event.event === 'payment.failed') {
    const entity = event.payload?.payment?.entity;

    if (entity?.order_id) {
      await Payment.findOneAndUpdate(
        {
          razorpayOrderId: entity.order_id,
          status: 'pending',
        },
        {
          status: 'failed',
          failureReason:
            entity.error_description || 'Payment failed',
        }
      );
    }
  }

  res.status(200).json({
    success: true,
    received: true,
  });
});
