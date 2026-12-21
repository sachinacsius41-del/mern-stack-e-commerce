
import { Router } from 'express';
import {
  getSettings,
  updateSettings,
} from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

router.get('/', getSettings);
router.patch('/', protect, adminOnly, updateSettings);

export default router;
