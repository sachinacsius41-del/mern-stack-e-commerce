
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
    { returnDocument: 'after', upsert: true }
  );


// Format cart response - latest added product first
const formatCart = (cart) => {
  const items = [...cart.items]
    .reverse()
    .filter(
      (item) =>
        item.product &&
        item.product.isActive &&
        item.product.status === 'active'
    )
    .map((item) => {
      const product = item.product;
      const unitPrice = getPrice(product);

      return {
        _id: item._id,
        product,
        quantity: item.quantity,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

  const subtotal = items.reduce(
    (sum, item) => sum + item.lineTotal,
    0
  );

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return {
    _id: cart._id,
    items,
    subtotal,
    totalItems,
  };
};


// ========================================
// GET CART
// ========================================

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  await cart.populate('items.product');

  const formattedCart = formatCart(cart);

  res.status(200).json({
    success: true,
    cart: formattedCart,
  });
});

// ========================================
// ADD TO CART
// Same product will NOT increase quantity
// ========================================

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);

  if (
    !productId ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 20
  ) {
    throw new ApiError(
      400,
      'Provide a valid product and quantity (1–20).'
    );
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    status: 'active',
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (product.stock < 1) {
    throw new ApiError(400, 'Product is out of stock.');
  }

  if (qty > product.stock) {
    throw new ApiError(400, 'Insufficient stock.');
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === String(productId)
  );

  let alreadyInCart = false;

  if (existingItem) {
    // Keep the existing quantity unchanged.
    alreadyInCart = true;
  } else {
    cart.items.push({
      product: productId,
      quantity: qty,
    });

    await cart.save();
  }

  await cart.populate('items.product');

  const formattedCart = formatCart(cart);

  res.status(200).json({
    success: true,
    message: alreadyInCart
      ? 'Product is already in your bag.'
      : 'Product added to cart.',
    alreadyInCart,
    cart: formattedCart,
  });
});

// ========================================
// UPDATE CART ITEM QUANTITY
// Used by + and - buttons
// ========================================

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > 20
  ) {
    throw new ApiError(
      400,
      'Quantity must be between 1 and 20.'
    );
  }

  const cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const item = cart.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  const product = await Product.findById(item.product);

  if (
    !product ||
    !product.isActive ||
    product.status !== 'active'
  ) {
    throw new ApiError(404, 'Product is unavailable.');
  }

  if (qty > product.stock) {
    throw new ApiError(400, 'Insufficient stock.');
  }

  item.quantity = qty;

  await cart.save();
  await cart.populate('items.product');

  const formattedCart = formatCart(cart);

  res.status(200).json({
    success: true,
    message: 'Cart updated successfully.',
    cart: formattedCart,
  });
});

// ========================================
// REMOVE CART ITEM
// ========================================

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({
    user: req.user._id,
  });

  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const item = cart.items.id(req.params.itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  item.deleteOne();

  await cart.save();
  await cart.populate('items.product');

  const formattedCart = formatCart(cart);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    cart: formattedCart,
  });
});

// ========================================
// CLEAR CART
// ========================================

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  cart.items = [];

  await cart.save();

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully.',
    cart: {
      _id: cart._id,
      items: [],
      subtotal: 0,
      totalItems: 0,
    },
  });
});
