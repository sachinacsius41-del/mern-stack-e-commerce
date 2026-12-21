
export const calculateOrderTotals = ({
  items,
  shippingCharge = 0,
  discount = 0,
  tax = 0,
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order must contain at least one item.');
  }

  const subtotal = items.reduce((total, item) => {
    const price = Number(item.price);
    const quantity = Number(item.quantity);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      throw new Error('Invalid order item price or quantity.');
    }

    return total + price * quantity;
  }, 0);

  const shipping = Number(shippingCharge);
  const discountAmount = Number(discount);
  const taxAmount = Number(tax);

  if (
    !Number.isFinite(shipping) ||
    !Number.isFinite(discountAmount) ||
    !Number.isFinite(taxAmount) ||
    shipping < 0 ||
    discountAmount < 0 ||
    taxAmount < 0
  ) {
    throw new Error('Invalid order charges.');
  }

  if (discountAmount > subtotal + shipping + taxAmount) {
    throw new Error('Discount exceeds the order amount.');
  }

  const totalAmount = Math.max(
    0,
    subtotal + shipping + taxAmount - discountAmount
  );

  return {
    subtotal: Number(subtotal.toFixed(2)),
    shippingCharge: Number(shipping.toFixed(2)),
    discount: Number(discountAmount.toFixed(2)),
    tax: Number(taxAmount.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
  };
};

export const formatOrderNumber = (orderId) => {
  const date = new Date();
  const datePart = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('');

  const idPart = String(orderId).slice(-8).toUpperCase();

  return `ORD-${datePart}-${idPart}`;
};

export const canCancelOrder = (status) => {
  return ['pending', 'confirmed', 'processing'].includes(status);
};

export const canReturnOrder = (status) => {
  return status === 'delivered';
};
