
import Coupon from '../models/Coupon.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });

  res.status(200).json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body, code: String(req.body.code).trim().toUpperCase() };

  const coupon = await Coupon.create(data);

  res.status(201).json({
    success: true,
    message: 'Coupon created successfully.',
    coupon,
  });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  if (data.code) data.code = String(data.code).trim().toUpperCase();

  const coupon = await Coupon.findByIdAndUpdate(
    req.params.id,
    { $set: data },
    { returnDocument: 'after', runValidators: true }
  );

  if (!coupon) throw new ApiError(404, 'Coupon not found.');

  res.status(200).json({
    success: true,
    message: 'Coupon updated successfully.',
    coupon,
  });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);

  if (!coupon) throw new ApiError(404, 'Coupon not found.');

  res.status(200).json({
    success: true,
    message: 'Coupon deleted successfully.',
  });
});

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  const amount = Number(subtotal);

  if (!code || !Number.isFinite(amount) || amount < 0) {
    throw new ApiError(400, 'Provide a valid coupon code and subtotal.');
  }

  const coupon = await Coupon.findOne({
    code: String(code).trim().toUpperCase(),
    isActive: true,
  });

  if (!coupon) throw new ApiError(404, 'Invalid coupon code.');

  const now = new Date();

  if (coupon.startsAt && coupon.startsAt > now) {
    throw new ApiError(400, 'This coupon is not active yet.');
  }

  if (coupon.expiresAt && coupon.expiresAt < now) {
    throw new ApiError(400, 'This coupon has expired.');
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, 'Coupon usage limit reached.');
  }

  if (amount < coupon.minOrderAmount) {
    throw new ApiError(
      400,
      `Minimum order amount is ₹${coupon.minOrderAmount}.`
    );
  }

  const userUsage = coupon.usedBy.filter(
    (entry) => entry.user.toString() === req.user._id.toString()
  ).length;

  if (coupon.perUserLimit && userUsage >= coupon.perUserLimit) {
    throw new ApiError(400, 'You have already used this coupon the maximum number of times.');
  }

  let discount = coupon.discountType === 'percentage'
    ? (amount * coupon.discountValue) / 100
    : coupon.discountValue;

  if (coupon.maxDiscount != null) {
    discount = Math.min(discount, coupon.maxDiscount);
  }

  discount = Math.min(Number(discount.toFixed(2)), amount);

  res.status(200).json({
    success: true,
    coupon: {
      id: coupon._id,
      code: coupon.code,
      discount,
      finalSubtotal: Number((amount - discount).toFixed(2)),
    },
  });
});
