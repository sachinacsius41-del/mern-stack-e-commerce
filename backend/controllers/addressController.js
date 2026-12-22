
import Address from '../models/Address.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

export const getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id })
    .sort({ isDefault: -1, createdAt: -1 });

  res.status(200).json({ success: true, addresses });
});

export const getAddressById = asyncHandler(async (req, res) => {
  const address = await Address.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!address) throw new ApiError(404, 'Address not found.');

  res.status(200).json({ success: true, address });
});

export const createAddress = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  const addressCount = await Address.countDocuments({ user: req.user._id });
  if (addressCount >= 10) {
    throw new ApiError(400, 'You can save a maximum of 10 addresses.');
  }

  if (data.isDefault || addressCount === 0) {
    await Address.updateMany(
      { user: req.user._id },
      { $set: { isDefault: false } }
    );
    data.isDefault = true;
  }

  const address = await Address.create({
    ...data,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Address added successfully.',
    address,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  if (data.isDefault === true) {
    await Address.updateMany(
      { user: req.user._id },
      { $set: { isDefault: false } }
    );
  }

  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: data },
    { returnDocument: 'after', runValidators: true }
  );

  if (!address) throw new ApiError(404, 'Address not found.');

  res.status(200).json({
    success: true,
    message: 'Address updated successfully.',
    address,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!address) throw new ApiError(404, 'Address not found.');

  if (address.isDefault) {
    const nextAddress = await Address.findOne({ user: req.user._id })
      .sort({ createdAt: -1 });

    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  res.status(200).json({
    success: true,
    message: 'Address deleted successfully.',
  });
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!address) throw new ApiError(404, 'Address not found.');

  await Address.updateMany(
    { user: req.user._id },
    { $set: { isDefault: false } }
  );

  address.isDefault = true;
  await address.save();

  res.status(200).json({
    success: true,
    message: 'Default address updated.',
    address,
  });
});
