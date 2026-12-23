
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const getPrice = (product, variant = null) => {
  const price = variant?.price ?? product.price;
  const salePrice = variant?.salePrice;

  return salePrice != null && salePrice < price
    ? salePrice
    : price;
};

const hasColorSizeVariants = (product) =>
  product.variants?.some(
    (variant) => variant.color?.trim() && variant.size?.trim()
  );

const findVariant = (product, variantId) => {
  if (!variantId) return null;

  return product.variants?.find(
    (variant) => String(variant._id) === String(variantId)
  ) || null;
};

const getOrCreateCart = async (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    {
      returnDocument: 'after',
      upsert: true,
    }
  );

const getVariantImage = (variant, product) =>
  variant?.images?.[0]?.url || product.images?.[0]?.url || '';

const formatCart = (cart) => {
  const items = [...(cart.items || [])]
    .reverse()
    .filter((item) => item.product && item.product.isActive)
    .map((item) => {
      const product = item.product;

      const variant = item.variantId
        ? findVariant(product, item.variantId)
        : null;

      const unitPrice = getPrice(product, variant);

      return {
        _id: item._id,
        product,
        quantity: item.quantity,
        variantId: variant?._id || null,

        variant: variant
          ? {
              _id: variant._id,
              color: variant.color || '',
              colorCode: variant.colorCode || '',
              size: variant.size || '',
              sku: variant.sku || '',
              image: getVariantImage(variant, product),
              price: variant.price ?? product.price,
              salePrice: variant.salePrice ?? null,
              stock: variant.stock,
            }
          : null,

        image: getVariantImage(variant, product),
        sku: variant?.sku || product.sku || '',
        availableStock: variant ? variant.stock : product.stock,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    });

  const subtotal = items.reduce(
    (total, item) => total + item.lineTotal,
    0
  );

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return {
    _id: cart._id,
    items,
    subtotal,
    totalItems,
  };
};

// GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  await cart.populate('items.product');

  res.status(200).json({
    success: true,
    cart: formatCart(cart),
  });
});

// POST /api/cart/items
export const addToCart = asyncHandler(async (req, res) => {
  const {
    productId,
    quantity = 1,
    variantId = null,
  } = req.body;

  if (!productId) {
    throw new ApiError(400, 'Product ID is required.');
  }

  const parsedQuantity = Number(quantity);

  if (
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity < 1
  ) {
    throw new ApiError(400, 'Quantity must be a positive integer.');
  }

  const product = await Product.findById(productId);

  if (!product || !product.isActive || product.status !== 'active') {
    throw new ApiError(404, 'Product is not available.');
  }

  const variantProduct = hasColorSizeVariants(product);

  let variant = null;

  if (variantId) {
    variant = findVariant(product, variantId);

    if (!variant || !variant.color || !variant.size) {
      throw new ApiError(400, 'Selected product variant is invalid.');
    }
  } else if (variantProduct) {
    throw new ApiError(400, 'Please select a color and size.');
  }

  const availableStock = variant ? variant.stock : product.stock;

  if (availableStock < parsedQuantity) {
    throw new ApiError(400, 'Not enough stock available.');
  }

  const cart = await getOrCreateCart(req.user._id);

  const existingItem = cart.items.find((item) => {
    const sameProduct =
      String(item.product) === String(productId);

    const sameVariant =
      String(item.variantId || '') === String(variant?._id || '');

    return sameProduct && sameVariant;
  });

  // Preserve existing behavior: adding an existing line does not
  // increase its quantity automatically.
  if (!existingItem) {
    cart.items.push({
      product: productId,
      variantId: variant?._id || null,
      quantity: parsedQuantity,
    });
  }

  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    success: true,
    message: existingItem
      ? 'This item is already in your cart.'
      : 'Product added to cart successfully.',
    cart: formatCart(cart),
  });
});

// PATCH /api/cart/items/:itemId
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { itemId } = req.params;

  const parsedQuantity = Number(quantity);

  if (
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity < 1
  ) {
    throw new ApiError(400, 'Quantity must be a positive integer.');
  }

  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const item = cart.items.id(itemId);

  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  const product = await Product.findById(item.product);

  if (!product || !product.isActive || product.status !== 'active') {
    throw new ApiError(404, 'Product is no longer available.');
  }

  const variant = item.variantId
    ? findVariant(product, item.variantId)
    : null;

  if (item.variantId && !variant) {
    throw new ApiError(400, 'Selected product variant is no longer available.');
  }

  if (!item.variantId && hasColorSizeVariants(product)) {
    throw new ApiError(400, 'Please select a product variant.');
  }

  const availableStock = variant ? variant.stock : product.stock;

  if (parsedQuantity > availableStock) {
    throw new ApiError(400, 'Requested quantity exceeds available stock.');
  }

  item.quantity = parsedQuantity;

  await cart.save();
  await cart.populate('items.product');

  res.status(200).json({
    success: true,
    message: 'Cart quantity updated.',
    cart: formatCart(cart),
  });
});

// DELETE /api/cart/items/:itemId
export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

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

  res.status(200).json({
    success: true,
    message: 'Product removed from cart.',
    cart: formatCart(cart),
  });
});

// DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);

  cart.items = [];

  await cart.save();

  res.status(200).json({
    success: true,
    message: 'Cart cleared successfully.',
    cart: formatCart(cart),
  });
});
