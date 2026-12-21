
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// Verify authentication
export const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(
      401,
      'Please log in to access this resource.'
    );
  }

  if (!process.env.JWT_SECRET) {
    throw new ApiError(
      500,
      'Authentication configuration is missing.'
    );
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new ApiError(
      401,
      'Your session is invalid or has expired.'
    );
  }

  const user = await User.findById(decoded.id);

  if (!user) {
    throw new ApiError(
      401,
      'The account associated with this session no longer exists.'
    );
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been blocked.');
  }

  req.user = user;

  next();
});

// Admin-only authorization
export const adminOnly = asyncHandler(async (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, 'Please log in first.');
  }

  if (req.user.role !== 'admin') {
    throw new ApiError(
      403,
      'Access denied. Administrator permission required.'
    );
  }

  next();
});
