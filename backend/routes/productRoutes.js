
import { Router } from 'express';

import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getFeaturedProducts,
  getTrendingProducts,
  getNewArrivals,
  getMostSearchedProducts,
} from '../controllers/productController.js';

import {
  protect,
  adminOnly,
} from '../middleware/authMiddleware.js';

import { validate } from '../middleware/validateMiddleware.js';

import {
  createProductValidator,
  updateProductValidator,
} from '../validators/productValidator.js';

const router = Router();

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/trending', getTrendingProducts);
router.get('/new-arrivals', getNewArrivals);
router.get('/most-searched', getMostSearchedProducts);
router.get('/:id', getProductById);

// Admin product actions
router.post(
  '/',
  protect,
  adminOnly,
  validate(createProductValidator),
  createProduct,
);

router.patch(
  '/:id',
  protect,
  adminOnly,
  validate(updateProductValidator),
  updateProduct,
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  deleteProduct,
);

export default router;
