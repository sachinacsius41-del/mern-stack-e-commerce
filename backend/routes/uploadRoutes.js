
import { Router } from 'express';
import multer from 'multer';
import {
  uploadImages,
  deleteImage,
} from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (req, file, callback) => {
    if (file.mimetype?.startsWith('image/')) {
      return callback(null, true);
    }

    callback(new Error('Only image files are allowed.'));
  },
});

router.use(protect, adminOnly);

router.post('/images', upload.array('images', 10), uploadImages);
router.delete('/images', deleteImage);

export default router;
