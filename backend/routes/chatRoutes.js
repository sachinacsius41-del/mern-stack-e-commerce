
import { Router } from 'express';

import {
  getMyConversation,
  getMyMessages,
  getAllConversations,
  getAdminMessages,
} from '../controllers/chatController.js';

import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

// Customer routes
router.get('/my-conversation', protect, getMyConversation);

router.get(
  '/my-conversation/:conversationId/messages',
  protect,
  getMyMessages
);

// Admin routes
router.get(
  '/admin/conversations',
  protect,
  adminOnly,
  getAllConversations
);

router.get(
  '/admin/conversations/:conversationId/messages',
  protect,
  adminOnly,
  getAdminMessages
);

export default router;
