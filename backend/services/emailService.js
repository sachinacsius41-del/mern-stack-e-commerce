
import sendEmail from '../utils/sendEmail.js';

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

const money = (value = 0) =>
  `₹${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) =>
  new Date(date || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });

const formatStatus = (status = '') =>
  String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const addressHtml = (address = {}) => `
  <p style="margin:5px 0;">${escapeHtml(address.fullName)}</p>
  <p style="margin:5px 0;">${escapeHtml(address.addressLine1)}</p>
  ${address.addressLine2 ? `<p style="margin:5px 0;">${escapeHtml(address.addressLine2)}</p>` : ''}
  ${address.landmark ? `<p style="margin:5px 0;">Landmark: ${escapeHtml(address.landmark)}</p>` : ''}
  <p style="margin:5px 0;">
    ${escapeHtml(address.city)}, ${escapeHtml(address.state)} - ${escapeHtml(address.postalCode)}
  </p>
  <p style="margin:5px 0;">${escapeHtml(address.country)}</p>
  <p style="margin:5px 0;">Phone: ${escapeHtml(address.phone)}</p>
`;

const orderItemsHtml = (items = []) =>
  items.map((item) => `
    <tr>
      <td style="padding:14px 8px;border-bottom:1px solid #e9e4dc;">
        <strong>${escapeHtml(item.name)}</strong>
        ${item.sku ? `<br><span style="font-size:12px;color:#82796f;">SKU: ${escapeHtml(item.sku)}</span>` : ''}
      </td>
      <td style="padding:14px 8px;text-align:center;border-bottom:1px solid #e9e4dc;">
        ${Number(item.quantity || 0)}
      </td>
      <td style="padding:14px 8px;text-align:right;border-bottom:1px solid #e9e4dc;">
        ${money(item.price)}
      </td>
      <td style="padding:14px 8px;text-align:right;border-bottom:1px solid #e9e4dc;font-weight:600;">
        ${money(Number(item.price || 0) * Number(item.quantity || 0))}
      </td>
    </tr>
  `).join('');

const orderDetailsHtml = (order) => {
  const paymentMethod =
    order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay';

  return `
    <div style="margin:25px 0;padding:18px;background:#f7f5f1;border:1px solid #e9e4dc;">
      <h3 style="margin-top:0;color:#29231f;">Order Information</h3>
      <p><strong>Order Number:</strong> ${escapeHtml(order.orderNumber)}</p>
      <p><strong>Order Date:</strong> ${escapeHtml(formatDate(order.createdAt))}</p>
      <p><strong>Order Status:</strong> ${escapeHtml(formatStatus(order.status))}</p>
      <p><strong>Payment Method:</strong> ${escapeHtml(paymentMethod)}</p>
      <p><strong>Payment Status:</strong> ${escapeHtml(formatStatus(order.paymentStatus))}</p>
    </div>

    <h3 style="color:#29231f;">Your Items</h3>

    <table style="width:100%;border-collapse:collapse;font-size:13px;">
      <thead>
        <tr style="background:#f7f5f1;text-align:left;">
          <th style="padding:12px 8px;">Product</th>
          <th style="padding:12px 8px;text-align:center;">Qty</th>
          <th style="padding:12px 8px;text-align:right;">Price</th>
          <th style="padding:12px 8px;text-align:right;">Total</th>
        </tr>
      </thead>
      <tbody>
        ${orderItemsHtml(order.items)}
      </tbody>
    </table>

    <div style="margin-top:20px;margin-left:auto;max-width:320px;">
      <p style="display:flex;justify-content:space-between;">
        <span>Subtotal</span><strong>${money(order.subtotal)}</strong>
      </p>
      <p style="display:flex;justify-content:space-between;">
        <span>Discount</span><strong>-${money(order.discount)}</strong>
      </p>
      <p style="display:flex;justify-content:space-between;">
        <span>Shipping</span><strong>${money(order.shippingCharge)}</strong>
      </p>
      <p style="display:flex;justify-content:space-between;">
        <span>Tax</span><strong>${money(order.tax)}</strong>
      </p>
      <hr style="border:0;border-top:1px solid #e9e4dc;">
      <p style="display:flex;justify-content:space-between;font-size:18px;">
        <strong>Order Total</strong>
        <strong style="color:#a37547;">${money(order.totalAmount)}</strong>
      </p>
    </div>

    <div style="margin-top:25px;padding:18px;border:1px solid #e9e4dc;">
      <h3 style="margin-top:0;color:#29231f;">Delivery Address</h3>
      ${addressHtml(order.shippingAddress)}
    </div>

    ${order.notes ? `
      <div style="margin-top:20px;">
        <strong>Order Notes:</strong>
        <p>${escapeHtml(order.notes)}</p>
      </div>
    ` : ''}
  `;
};

const emailLayout = (content) => `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:25px 10px;background:#f7f5f1;font-family:Arial,Helvetica,sans-serif;color:#40342e;">
      <div style="max-width:650px;margin:0 auto;background:#ffffff;border:1px solid #e9e4dc;">
        <div style="padding:25px;text-align:center;background:#191816;">
          <h1 style="margin:0;color:#c49a6c;letter-spacing:5px;font-size:28px;">MAISON</h1>
          <p style="margin:8px 0 0;color:#e9e4dc;font-size:11px;letter-spacing:3px;">
            PREMIUM COLLECTION
          </p>
        </div>

        <div style="padding:28px 24px;">
          ${content}
        </div>

        <div style="padding:20px;text-align:center;background:#f7f5f1;color:#82796f;font-size:12px;">
          <p>Thank you for shopping with MAISON.</p>
          <p>Premium style. Timeless quality.</p>
        </div>
      </div>
    </body>
  </html>
`;

export const sendWelcomeEmail = async (user) => {
  return sendEmail({
    to: user.email,
    subject: 'Welcome to MAISON',
    text: `Hello ${user.name}, welcome to MAISON!`,
    html: emailLayout(`
      <h2>Welcome, ${escapeHtml(user.name)}!</h2>
      <p>Thank you for joining MAISON. We are happy to have you with us.</p>
    `),
  });
};

export const sendPasswordResetEmail = async (user, resetUrl) => {
  const safeUrl = escapeHtml(resetUrl);

  return sendEmail({
    to: user.email,
    subject: 'Reset Your Password - MAISON',
    text: `Reset your password using this link: ${resetUrl}`,
    html: emailLayout(`
      <h2>Password Reset</h2>
      <p>Hello ${escapeHtml(user.name)},</p>
      <p>Click below to reset your password:</p>
      <a href="${safeUrl}" style="display:inline-block;padding:12px 22px;background:#a37547;color:#fff;text-decoration:none;">
        Reset Password
      </a>
      <p>If you did not request this, ignore this email.</p>
    `),
  });
};

export const sendOrderConfirmationEmail = async (user, order) => {
  return sendEmail({
    to: user.email,
    subject: `MAISON Order Confirmation - ${order.orderNumber}`,
    text: [
      `Hello ${user.name},`,
      `Your order ${order.orderNumber} has been placed successfully.`,
      `Order total: ${money(order.totalAmount)}`,
      `Payment method: ${order.paymentMethod}`,
      `Order status: ${order.status}`,
      'Thank you for shopping with MAISON.',
    ].join('\n'),
    html: emailLayout(`
      <h2 style="color:#a37547;">Thank you for your order!</h2>
      <p>Hello ${escapeHtml(user.name)},</p>
      <p>Your order has been placed successfully. Here is your complete order summary.</p>
      ${orderDetailsHtml(order)}
      <p style="margin-top:25px;">We will keep you updated about your order.</p>
    `),
  });
};

export const sendOrderStatusEmail = async (user, order) => {
  const status = formatStatus(order.status);

  return sendEmail({
    to: user.email,
    subject: `MAISON Order Update - ${order.orderNumber}`,
    text: [
      `Hello ${user.name},`,
      `Your order ${order.orderNumber} status is now ${status}.`,
      STATUS_MESSAGES_FOR_EMAIL[order.status] || 'Your order has been updated.',
    ].join('\n'),
    html: emailLayout(`
      <h2>Order Status Update</h2>
      <p>Hello ${escapeHtml(user.name)},</p>
      <p>Your order status has been updated.</p>
      <div style="padding:18px;background:#f7f5f1;border:1px solid #e9e4dc;">
        <p><strong>Order Number:</strong> ${escapeHtml(order.orderNumber)}</p>
        <p><strong>New Status:</strong>
          <span style="color:#a37547;font-weight:bold;">${escapeHtml(status)}</span>
        </p>
        <p>${escapeHtml(STATUS_MESSAGES_FOR_EMAIL[order.status] || 'Your order has been updated.')}</p>
      </div>
      <p>Your original order details are included below for reference.</p>
      ${orderDetailsHtml(order)}
    `),
  });
};

const STATUS_MESSAGES_FOR_EMAIL = {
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

export default {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendOrderConfirmationEmail,
  sendOrderStatusEmail,
};
