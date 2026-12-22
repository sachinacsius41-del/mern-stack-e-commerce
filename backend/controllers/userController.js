
import cloudinary from '../config/cloudinary.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

const uploadAvatarBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'premium-ecommerce/avatars',
        resource_type: 'image',
        transformation: [
          {
            width: 500,
            height: 500,
            crop: 'fill',
            gravity: 'face',
          },
          { quality: 'auto' },
          { fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
  } catch (error) {
    console.error('Profile image cleanup failed:', error.message);
  }
};

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;

  if (typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'Name is required.');
  }

  if (name.trim().length > 100) {
    throw new ApiError(400, 'Name cannot exceed 100 characters.');
  }

  if (phone !== undefined && typeof phone !== 'string') {
    throw new ApiError(400, 'Invalid phone number.');
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.name = name.trim();

  if (phone !== undefined) {
    user.phone = phone.trim();
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user,
  });
});

// Upload customer profile picture
export const uploadProfileAvatar = asyncHandler(async (req, res) => {
  if (req.user.role !== 'customer') {
    throw new ApiError(403, 'Customer account required.');
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new ApiError(503, 'Image upload service is not configured.');
  }

  if (!req.file) {
    throw new ApiError(400, 'Please select a profile picture.');
  }

  const result = await uploadAvatarBuffer(req.file.buffer);

  const user = await User.findById(req.user._id);

  if (!user) {
    await deleteCloudinaryImage(result.public_id);
    throw new ApiError(404, 'User not found.');
  }

  const oldPublicId = user.avatarPublicId;

  user.avatar = result.secure_url;
  user.avatarPublicId = result.public_id;

  try {
    await user.save();
  } catch (error) {
    await deleteCloudinaryImage(result.public_id);
    throw error;
  }

  if (oldPublicId && oldPublicId !== result.public_id) {
    await deleteCloudinaryImage(oldPublicId);
  }

  res.status(200).json({
    success: true,
    message: 'Profile picture updated successfully.',
    user,
  });
});

// Remove customer profile picture
export const removeProfileAvatar = asyncHandler(async (req, res) => {
  if (req.user.role !== 'customer') {
    throw new ApiError(403, 'Customer account required.');
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const oldPublicId = user.avatarPublicId;

  user.avatar = '';
  user.avatarPublicId = '';

  await user.save();

  if (oldPublicId) {
    await deleteCloudinaryImage(oldPublicId);
  }

  res.status(200).json({
    success: true,
    message: 'Profile picture removed successfully.',
    user,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Both password fields are required.');
  }

  if (newPassword.length < 8) {
    throw new ApiError(
      400,
      'New password must contain at least 8 characters.'
    );
  }

  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully.',
  });
});

export const deleteAccount = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const avatarPublicId = user.avatarPublicId;

  await User.findByIdAndDelete(req.user._id);

  if (avatarPublicId) {
    await deleteCloudinaryImage(avatarPublicId);
  }

  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });

  res.status(200).json({
    success: true,
    message: 'Account deleted successfully.',
  });
});
