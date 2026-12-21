
import { Router } from 'express';

import {
  getProductReviews,
  createReview,
  getAllReviews,
  updateReviewStatus,
  replyToReview,
  deleteReview,
} from '../controllers/reviewController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

// Customer routes
router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, createReview);

// Admin routes
router.get('/admin/all', protect, adminOnly, getAllReviews);
router.patch('/:id/status', protect, adminOnly, updateReviewStatus);
router.post('/:id/reply', protect, adminOnly, replyToReview);
router.delete('/:id', protect, adminOnly, deleteReview);

export default router;
