
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const getPrice = (product) =>
  product.salePrice != null && product.salePrice < product.price
    ? product.salePrice
    : product.price;

const getOrCreateCart = async (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { new: true, upsert: true }
  );

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  await cart.populate('items.product');

  const items = cart.items
    .filter((item) => item.product && item.product.isActive)
    .map((item) => ({
      product: item.product,
      quantity: item.quantity,
      unitPrice: getPrice(item.product),
      lineTotal: getPrice(item.product) * item.quantity,
    }));

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  res.status(200).json({
    success: true,
    cart: { _id: cart._id, items, subtotal },
  });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);

  if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 20) {
    throw new ApiError(400, 'Provide a valid product and quantity (1–20).');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    status: 'active',
  });

  if (!product) throw new ApiError(404, 'Product not found.');
  if (product.stock < qty) throw new ApiError(400, 'Insufficient stock.');

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + qty;
    if (newQuantity > 20 || newQuantity > product.stock) {
      throw new ApiError(400, 'Requested quantity exceeds available stock.');
    }
    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({ product: productId, quantity: qty });
  }

  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    success: true,
    message: 'Product added to cart.',
    cart,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
    throw new ApiError(400, 'Quantity must be between 1 and 20.');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found.');

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, 'Cart item not found.');

  const product = await Product.findById(item.product);
  if (!product || !product.isActive) {
    throw new ApiError(404, 'Product is unavailable.');
  }

  if (qty > product.stock) throw new ApiError(400, 'Insufficient stock.');

  item.quantity = qty;
  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    success: true,
    message: 'Cart updated.',
    cart,
  });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found.');

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new ApiError(404, 'Cart item not found.');

  item.deleteOne();
  await cart.save();

  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    cart,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();

  res.status(200).json({
    success: true,
    message: 'Cart cleared.',
    cart,
  });
});
