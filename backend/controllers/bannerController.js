import Banner, {
  BANNER_POSITIONS,
} from '../models/Banner.js';

import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// PUBLIC: Get active banners for storefront
export const getBanners = asyncHandler(async (req, res) => {
  const now = new Date();

  const filter = {
    isActive: true,

    $and: [
      {
        $or: [
          { startsAt: null },
          { startsAt: { $exists: false } },
          { startsAt: { $lte: now } },
        ],
      },
      {
        $or: [
          { endsAt: null },
          { endsAt: { $exists: false } },
          { endsAt: { $gte: now } },
        ],
      },
    ],
  };

  const position = String(req.query.position || '')
    .trim()
    .toLowerCase();

  if (position) {
    if (!BANNER_POSITIONS.includes(position)) {
      throw new ApiError(400, 'Invalid banner position.');
    }

    filter.position = position;
  }

  const banners = await Banner.find(filter)
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  res.status(200).json({
    success: true,
    count: banners.length,
    banners,
  });
});

// ADMIN: Get all banners
export const getAllBanners = asyncHandler(async (req, res) => {
  const banners = await Banner.find()
    .sort({
      sortOrder: 1,
      createdAt: -1,
    })
    .lean();

  res.status(200).json({
    success: true,
    count: banners.length,
    banners,
  });
});

// ADMIN: Create banner
export const createBanner = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (payload.position) {
    payload.position = String(payload.position)
      .trim()
      .toLowerCase();
  }

  if (
    payload.position &&
    !BANNER_POSITIONS.includes(payload.position)
  ) {
    throw new ApiError(400, 'Invalid banner position.');
  }

  if (typeof payload.image !== 'string' || !payload.image.trim()) {
    throw new ApiError(400, 'A valid banner image URL is required.');
  }

  const banner = await Banner.create(payload);

  res.status(201).json({
    success: true,
    message: 'Banner created successfully.',
    banner,
  });
});

// ADMIN: Update banner
export const updateBanner = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (payload.position) {
    payload.position = String(payload.position)
      .trim()
      .toLowerCase();

    if (!BANNER_POSITIONS.includes(payload.position)) {
      throw new ApiError(400, 'Invalid banner position.');
    }
  }

  if (
    payload.image !== undefined &&
    (typeof payload.image !== 'string' || !payload.image.trim())
  ) {
    throw new ApiError(400, 'A valid banner image URL is required.');
  }

  const banner = await Banner.findByIdAndUpdate(
    req.params.id,
    { $set: payload },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  );

  if (!banner) {
    throw new ApiError(404, 'Banner not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Banner updated successfully.',
    banner,
  });
});

// ADMIN: Delete banner
export const deleteBanner = asyncHandler(async (req, res) => {
  const banner = await Banner.findByIdAndDelete(req.params.id);

  if (!banner) {
    throw new ApiError(404, 'Banner not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Banner deleted successfully.',
  });
});