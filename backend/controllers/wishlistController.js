
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const getOrCreateWishlist = async (userId) =>
  Wishlist.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, products: [] } },
    { returnDocument: 'after', upsert: true }
  );

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  await wishlist.populate({
    path: 'products',
    match: { isActive: true, status: 'active' },
    populate: { path: 'category', select: 'name slug' },
  });

  res.status(200).json({ success: true, wishlist });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  if (!productId) throw new ApiError(400, 'Product ID is required.');

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    status: 'active',
  });

  if (!product) throw new ApiError(404, 'Product not found.');

  const wishlist = await getOrCreateWishlist(req.user._id);

  const alreadyAdded = wishlist.products.some(
    (id) => id.toString() === productId
  );

  if (!alreadyAdded) {
    wishlist.products.push(productId);
    await wishlist.save();
  }

  await wishlist.populate('products');

  res.status(200).json({
    success: true,
    message: alreadyAdded ? 'Already in wishlist.' : 'Added to wishlist.',
    wishlist,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) throw new ApiError(404, 'Wishlist not found.');

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== req.params.productId
  );

  await wishlist.save();

  res.status(200).json({
    success: true,
    message: 'Removed from wishlist.',
    wishlist,
  });
});

export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = [];
  await wishlist.save();

  res.status(200).json({
    success: true,
    message: 'Wishlist cleared.',
    wishlist,
  });
});
