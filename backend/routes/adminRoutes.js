
import { Router } from 'express';

import {
  getDashboardStats,
  getUsers,
  updateUserStatus,
} from '../controllers/adminController.js';

import {
  getAdminProducts,
} from '../controllers/productController.js';

import {
  protect,
  adminOnly,
} from '../middleware/authMiddleware.js';

const router = Router();

// All admin routes require authentication and admin access.
router.use(protect, adminOnly);

// Dashboard
router.get('/dashboard', getDashboardStats);

// Admin products - includes active, draft and inactive.
router.get('/products', getAdminProducts);

// Users
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);

export default router;
