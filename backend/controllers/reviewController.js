
import mongoose from 'mongoose';

import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// Refresh product rating using approved reviews only
const refreshProductRating = async (productId) => {
  const result = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
        status: 'approved',
      },
    },
    {
      $group: {
        _id: '$product',
        average: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    $set: {
      ratings: {
        average: result[0]?.average || 0,
        count: result[0]?.count || 0,
      },
    },
  });
};

// Get approved reviews for a product
export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

  const filter = {
    product: productId,
    status: 'approved',
  };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name avatar')
      .populate('product', 'name slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Review.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Public: Get all approved customer reviews
export const getPublicReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 12));

  const filter = {
    status: 'approved',
  };

  const [reviews, total, ratingStats] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name avatar')
      .populate('product', 'name slug')
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),

    Review.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          average: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const stats = {
    averageRating: Number(
      (ratingStats[0]?.average || 0).toFixed(1)
    ),
    totalReviews: ratingStats[0]?.count || 0,
  };

  res.status(200).json({
    success: true,
    reviews,
    stats,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Create product review
export const createReview = asyncHandler(async (req, res) => {
  const body = req.body || {};

  const rating = body.rating ?? body.stars;
  const comment =
    body.comment ??
    body.review ??
    body.reviewText ??
    body.text ??
    body.message;

  const title = body.title || '';
  const productId = req.params.productId;

  if (!req.user?._id) {
    throw new ApiError(401, 'Please login to submit a review.');
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  if (
    rating === undefined ||
    rating === null ||
    rating === '' ||
    comment === undefined ||
    comment === null ||
    !String(comment).trim()
  ) {
    throw new ApiError(
      400,
      'Rating and review comment are required. Please enter a rating and write your review.'
    );
  }

  const numericRating = Number(rating);

  if (
    !Number.isInteger(numericRating) ||
    numericRating < 1 ||
    numericRating > 5
  ) {
    throw new ApiError(400, 'Rating must be between 1 and 5.');
  }

  const product = await Product.findOne({
    _id: productId,
    isActive: true,
  });

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': productId,
    status: 'delivered',
  });

  if (!hasPurchased) {
    throw new ApiError(
      403,
      'You can review products you have purchased and received.'
    );
  }

  const existing = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  if (existing) {
    throw new ApiError(409, 'You have already reviewed this product.');
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    rating: numericRating,
    title: String(title).trim(),
    comment: String(comment).trim(),
    status: 'pending',
  });

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully and is awaiting approval.',
    review,
  });
});

// Admin: Get all reviews
export const getAllReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

  const filter = {};

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name email avatar')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Review.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// Admin: Update review status and featured state
export const updateReviewStatus = asyncHandler(async (req, res) => {
  const { status, isFeatured } = req.body || {};
  const updates = {};

  if (status !== undefined) {
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      throw new ApiError(400, 'Invalid review status.');
    }

    updates.status = status;
  }

  if (isFeatured !== undefined) {
    updates.isFeatured = Boolean(isFeatured);
  }

  if (!Object.keys(updates).length) {
    throw new ApiError(400, 'No review updates provided.');
  }

  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  await refreshProductRating(review.product);

  res.status(200).json({
    success: true,
    message: 'Review updated successfully.',
    review,
  });
});

// Admin: Reply to review
export const replyToReview = asyncHandler(async (req, res) => {
  const { reply } = req.body || {};

  if (typeof reply !== 'string' || !reply.trim()) {
    throw new ApiError(400, 'Reply is required.');
  }

  const review = await Review.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        adminReply: reply.trim(),
        repliedAt: new Date(),
      },
    },
    { returnDocument: 'after', runValidators: true }
  );

  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Reply saved successfully.',
    review,
  });
});

// Admin: Delete review
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);

  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  await refreshProductRating(review.product);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully.',
  });
});
