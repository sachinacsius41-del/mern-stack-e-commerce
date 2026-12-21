
import { Router } from 'express';
import {
  createContact,
  getContacts,
  updateContactStatus,
  replyToContact,
} from '../controllers/contactController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

router.post('/', createContact);

router.get('/', protect, adminOnly, getContacts);
router.patch('/:id/status', protect, adminOnly, updateContactStatus);
router.post('/:id/reply', protect, adminOnly, replyToContact);

export default router;
