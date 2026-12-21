
import StoreSettings from '../models/StoreSettings.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const DEFAULT_SETTINGS = {
  storeName: 'Premium Store',
  currency: 'INR',
  shippingCharge: 99,
  freeShippingThreshold: 1999,
  taxRate: 0,
};

export const getSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne();

  if (!settings) {
    settings = await StoreSettings.create(DEFAULT_SETTINGS);
  }

  res.status(200).json({ success: true, settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates._id;
  delete updates.__v;

  let settings = await StoreSettings.findOne();

  if (!settings) {
    settings = await StoreSettings.create({
      ...DEFAULT_SETTINGS,
      ...updates,
    });
  } else {
    Object.assign(settings, updates);
    await settings.save();
  }

  res.status(200).json({
    success: true,
    message: 'Store settings updated successfully.',
    settings,
  });
});
