
import sendEmail from '../utils/sendEmail.js';

export const sendWelcomeEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: 'Welcome to Premium Ecommerce',
    text: `Hello ${user.name}, welcome to our store!`,
    html: `
      <h2>Welcome, ${user.name}!</h2>
      <p>Thank you for joining Premium Ecommerce.</p>
      <p>We are happy to have you with us.</p>
    `,
  });
};

export const sendPasswordResetEmail = async (user, resetUrl) => {
  return sendEmail({
    to: user.email,
    subject: 'Reset Your Password',
    text: `Reset your password using this link: ${resetUrl}`,
    html: `
      <h2>Password Reset</h2>
      <p>Hello ${user.name},</p>
      <p>Click below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>If you did not request this, ignore this email.</p>
    `,
  });
};

export const sendOrderConfirmationEmail = async (user, order) => {
  return sendEmail({
    to: user.email,
    subject: `Order Confirmation - ${order.orderNumber}`,
    text: `Your order ${order.orderNumber} has been received.`,
    html: `
      <h2>Thank you for your order!</h2>
      <p>Hello ${user.name},</p>
      <p>Your order number is <strong>${order.orderNumber}</strong>.</p>
      <p>Order total: ₹${Number(order.totalAmount).toFixed(2)}</p>
      <p>We will notify you when your order is updated.</p>
    `,
  });
};

export const sendOrderStatusEmail = async (user, order) => {
  return sendEmail({
    to: user.email,
    subject: `Order Update - ${order.orderNumber}`,
    text: `Your order status is now ${order.status}.`,
    html: `
      <h2>Order Status Update</h2>
      <p>Hello ${user.name},</p>
      <p>Order: <strong>${order.orderNumber}</strong></p>
      <p>New status: <strong>${order.status}</strong></p>
    `,
  });
};

export default {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
};
