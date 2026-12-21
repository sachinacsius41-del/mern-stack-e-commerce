
import crypto from 'crypto';
import cloudinary from '../config/cloudinary.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import generateToken from '../utils/generateToken.js';

import {
  sendWelcomeEmail,
  sendPasswordResetEmail,
} from '../services/emailService.js';

const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearTokenCookie = (res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
};

const getValidatedBody = (req) => req.validated?.body || req.body;

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  role: user.role,
  avatar: user.avatar || '',
  avatarPublicId: user.avatarPublicId || '',
  lastLogin: user.lastLogin,
});

// Register customer
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = getValidatedBody(req);
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, 'Email is already registered.');
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    role: 'customer',
  });

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  sendWelcomeEmail(user).catch((error) => {
    console.error('Welcome email failed:', error.message);
  });

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: publicUser(user),
  });
});

// Customer login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = getValidatedBody(req);

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been blocked.');
  }

  if (user.role !== 'customer') {
    throw new ApiError(
      403,
      'Administrator accounts must use the admin login page.'
    );
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Customer login successful.',
    token,
    user: publicUser(user),
  });
});

// Admin login
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = getValidatedBody(req);

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been blocked.');
  }

  if (user.role !== 'admin') {
    throw new ApiError(403, 'Access denied. This account is not an administrator.');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id);
  setTokenCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Administrator login successful.',
    token,
    user: publicUser(user),
  });
});

// Logout
export const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

// Current logged-in user
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: publicUser(req.user),
  });
});

// Admin profile
export const getAdminProfile = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Administrator access required.');
  }

  res.status(200).json({
    success: true,
    user: publicUser(req.user),
  });
});

// Update admin profile
export const updateAdminProfile = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Administrator access required.');
  }

  const { name, email, phone, avatar, avatarPublicId } = getValidatedBody(req);

  if (typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'Name is required.');
  }

  if (name.trim().length > 100) {
    throw new ApiError(400, 'Name cannot exceed 100 characters.');
  }

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  if (phone !== undefined && typeof phone !== 'string') {
    throw new ApiError(400, 'Invalid phone number.');
  }

  if (avatar !== undefined && typeof avatar !== 'string') {
    throw new ApiError(400, 'Invalid profile image.');
  }

  if (avatarPublicId !== undefined && typeof avatarPublicId !== 'string') {
    throw new ApiError(400, 'Invalid profile image reference.');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const duplicate = await User.findOne({
    email: normalizedEmail,
    _id: { $ne: req.user._id },
  });

  if (duplicate) {
    throw new ApiError(409, 'This email is already registered to another account.');
  }

  const oldPublicId = req.user.avatarPublicId;
  const newPublicId = avatarPublicId ?? req.user.avatarPublicId;

  req.user.name = name.trim();
  req.user.email = normalizedEmail;

  if (phone !== undefined) {
    req.user.phone = phone.trim();
  }

  if (avatar !== undefined) {
    req.user.avatar = avatar;
  }

  if (avatarPublicId !== undefined) {
    req.user.avatarPublicId = avatarPublicId;
  }

  await req.user.save();

  // Remove the previous Cloudinary image after successful database update.
  if (oldPublicId && oldPublicId !== newPublicId) {
    cloudinary.uploader.destroy(oldPublicId, {
      resource_type: 'image',
    }).catch((error) => {
      console.error('Old admin avatar cleanup failed:', error.message);
    });
  }

  res.status(200).json({
    success: true,
    message: 'Admin profile updated successfully.',
    user: publicUser(req.user),
  });
});

// Change admin password
export const changeAdminPassword = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Administrator access required.');
  }

  const { currentPassword, newPassword, confirmPassword } = getValidatedBody(req);

  if (!currentPassword || !newPassword || !confirmPassword) {
    throw new ApiError(400, 'All password fields are required.');
  }

  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must contain at least 8 characters.');
  }

  if (newPassword !== confirmPassword) {
    throw new ApiError(400, 'New password and confirmation do not match.');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from current password.');
  }

  const admin = await User.findById(req.user._id).select('+password');

  if (!admin || !(await admin.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect.');
  }

  admin.password = newPassword;
  await admin.save();

  // Invalidate the current cookie; admin must log in again.
  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully. Please log in again.',
  });
});

// Shared password reset email handler
const handleForgotPassword = async (req, res, role) => {
  const { email } = getValidatedBody(req);

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
    role,
  });

  if (user) {
    const resetToken = crypto.randomBytes(32).toString('hex');

    user.passwordResetToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const baseUrl = process.env.CLIENT_URL;

    const resetPath = role === 'admin'
      ? `/admin/reset-password/${resetToken}`
      : `/reset-password/${resetToken}`;

    try {
      await sendPasswordResetEmail(user, `${baseUrl}${resetPath}`);
    } catch (error) {
      console.error('PASSWORD RESET EMAIL ERROR:', error);

      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });

      throw new ApiError(500, 'Unable to send password reset email.');
    }
  }

  res.status(200).json({
    success: true,
    message: 'If that email is registered, a reset link will be sent.',
  });
};

export const forgotPassword = asyncHandler(async (req, res) => {
  await handleForgotPassword(req, res, 'customer');
});

export const adminForgotPassword = asyncHandler(async (req, res) => {
  await handleForgotPassword(req, res, 'admin');
});

// Shared password reset handler
const handleResetPassword = async (req, res, role) => {
  const { token } = req.validated?.params || req.params;
  const { password } = getValidatedBody(req);

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
    role,
  });

  if (!user) {
    throw new ApiError(400, 'Reset link is invalid or expired.');
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  if (role === 'customer') {
    const authToken = generateToken(user._id);
    setTokenCookie(res, authToken);

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully.',
      token: authToken,
    });
  }

  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Admin password reset successfully. Please log in again.',
  });
};

export const resetPassword = asyncHandler(async (req, res) => {
  await handleResetPassword(req, res, 'customer');
});

export const adminResetPassword = asyncHandler(async (req, res) => {
  await handleResetPassword(req, res, 'admin');
});
