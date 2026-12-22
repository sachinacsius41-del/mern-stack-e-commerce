
import { Router } from 'express';

import {
  register,
  login,
  adminLogin,
  googleLogin,
  adminGoogleLogin,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  adminForgotPassword,
  adminResetPassword,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
} from '../controllers/authController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

import {
  authLimiter,
  passwordResetLimiter,
} from '../middleware/rateLimitMiddleware.js';

import { validate } from '../middleware/validateMiddleware.js';

import {
  registerValidator,
  loginValidator,
  googleLoginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';

const router = Router();

// Customer registration
router.post(
  '/register',
  authLimiter,
  validate(registerValidator),
  register
);

// Customer email/password login
router.post(
  '/login',
  authLimiter,
  validate(loginValidator),
  login
);

// Customer Google login
router.post(
  '/google',
  authLimiter,
  validate(googleLoginValidator),
  googleLogin
);

// Admin email/password login
router.post(
  '/admin/login',
  authLimiter,
  validate(loginValidator),
  adminLogin
);

// Admin Google login
router.post(
  '/admin/google',
  authLimiter,
  validate(googleLoginValidator),
  adminGoogleLogin
);

// Customer password recovery
router.post(
  '/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordValidator),
  forgotPassword
);

router.patch(
  '/reset-password/:token',
  passwordResetLimiter,
  validate(resetPasswordValidator),
  resetPassword
);

// Admin password recovery
router.post(
  '/admin/forgot-password',
  passwordResetLimiter,
  validate(forgotPasswordValidator),
  adminForgotPassword
);

router.patch(
  '/admin/reset-password/:token',
  passwordResetLimiter,
  validate(resetPasswordValidator),
  adminResetPassword
);

// Protected authentication routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);

// Admin profile routes
router.get(
  '/admin/profile',
  protect,
  adminOnly,
  getAdminProfile
);

router.patch(
  '/admin/profile',
  protect,
  adminOnly,
  updateAdminProfile
);

router.patch(
  '/admin/change-password',
  protect,
  adminOnly,
  changeAdminPassword
);

export default router;
