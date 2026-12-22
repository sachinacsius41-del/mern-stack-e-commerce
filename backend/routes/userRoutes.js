
import { Router } from 'express';
import multer from 'multer';

import {
  getProfile,
  updateProfile,
  uploadProfileAvatar,
  removeProfileAvatar,
  changePassword,
  deleteAccount,
} from '../controllers/userController.js';

import { protect } from '../middleware/authMiddleware.js';

const router = Router();

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error('Only JPG, PNG, WEBP and AVIF images are allowed.')
      );
    }

    callback(null, true);
  },
});

router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);

router.post(
  '/profile/avatar',
  avatarUpload.single('avatar'),
  uploadProfileAvatar
);

router.delete('/profile/avatar', removeProfileAvatar);

router.patch('/change-password', changePassword);
router.delete('/account', deleteAccount);

export default router;
