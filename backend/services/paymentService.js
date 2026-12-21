
import crypto from 'node:crypto';
import getRazorpay from '../config/razorpay.js';

export const createRazorpayOrder = async ({
  amount,
  receipt,
  notes = {},
}) => {
  const orderAmount = Number(amount);

  if (!Number.isFinite(orderAmount) || orderAmount <= 0) {
    throw new Error('Invalid payment amount.');
  }

  const amountInPaise = Math.round(orderAmount * 100);

  if (!Number.isSafeInteger(amountInPaise)) {
    throw new Error('Payment amount is too large.');
  }

  const razorpay = getRazorpay();

  return razorpay.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt: String(receipt).slice(0, 40),
    notes,
  });
};

export const verifyRazorpaySignature = ({
  orderId,
  paymentId,
  signature,
}) => {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret || !orderId || !paymentId || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(String(signature));

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    expectedBuffer,
    receivedBuffer
  );
};

export const verifyWebhookSignature = ({
  rawBody,
  signature,
}) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret || !rawBody || !signature) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(String(signature));

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    expectedBuffer,
    receivedBuffer
  );
};
