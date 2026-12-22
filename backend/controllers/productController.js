
import mongoose from 'mongoose';

import Product from '../models/Product.js';
import Order from '../models/Order.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import generateSlug from '../utils/generateSlug.js';

// ============================================
// COMMON FILTERS & HELPERS
// ============================================

const activeFilter = {
  isActive: true,
  status: 'active',
};

const getLimit = (value, defaultValue = 12) => {
  const limit = Number(value) || defaultValue;
  return Math.min(100, Math.max(1, limit));
};

const getPagination = (page, limit) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = getLimit(limit);

  return {
    currentPage,
    perPage,
    skip: (currentPage - 1) * perPage,
  };
};

const createSlug = (name) => {
  return generateSlug(name);
};

const populateProduct = (query) => {
  return query.populate('category', 'name slug');
};

// ============================================
// GET ALL ACTIVE PRODUCTS
// ============================================

export const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    sort,
    featured,
  } = req.query;

  const { currentPage, perPage, skip } = getPagination(
    page,
    limit
  );

  const filter = { ...activeFilter };

  if (category) {
    if (mongoose.isValidObjectId(category)) {
      filter.category = category;
    } else {
      const categoryProducts = await Product.find({
        ...activeFilter,
      })
        .populate({
          path: 'category',
          match: { slug: category },
          select: '_id',
        })
        .select('_id category');

      const matchingIds = categoryProducts
        .filter((item) => item.category)
        .map((item) => item._id);

      filter._id = { $in: matchingIds };
    }
  }

  if (brand) {
    filter.brand = {
      $regex: brand,
      $options: 'i',
    };
  }

  if (search?.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
      { brand: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = Math.max(0, Number(minPrice) || 0);
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = Math.max(0, Number(maxPrice) || 0);
    }
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  let sortOption = { createdAt: -1 };

  switch (sort) {
    case 'price-low':
      sortOption = { price: 1 };
      break;

    case 'price-high':
      sortOption = { price: -1 };
      break;

    case 'newest':
      sortOption = { createdAt: -1 };
      break;

    case 'oldest':
      sortOption = { createdAt: 1 };
      break;

    case 'popular':
      sortOption = { salesCount: -1 };
      break;

    case 'rating':
      sortOption = { averageRating: -1 };
      break;

    default:
      sortOption = { createdAt: -1 };
  }

  const [products, total] = await Promise.all([
    populateProduct(
      Product.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(perPage)
    ),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      page: currentPage,
      limit: perPage,
      total,
      pages: Math.ceil(total / perPage),
    },
  });
});

// ============================================
// GET SINGLE PRODUCT BY SLUG OR ID
// ============================================

export const getProductById = asyncHandler(async (req, res) => {
  const identifier = req.params.id;

  const conditions = [
    { slug: identifier },
  ];

  // Only search by _id when identifier is a valid ObjectId.
  // This prevents Mongoose ObjectId casting issues for slugs.
  if (mongoose.isValidObjectId(identifier)) {
    conditions.push({ _id: identifier });
  }

  const product = await populateProduct(
    Product.findOne({
      ...activeFilter,
      $or: conditions,
    })
  );

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  // Track product views.
  await Product.updateOne(
    { _id: product._id },
    { $inc: { viewCount: 1 } }
  );

  res.status(200).json({
    success: true,
    product,
  });
});

// ============================================
// CREATE PRODUCT
// ============================================

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };

  if (!data.name?.trim()) {
    throw new ApiError(400, 'Product name is required');
  }

  if (!data.category) {
    throw new ApiError(400, 'Product category is required');
  }

  if (!mongoose.isValidObjectId(data.category)) {
    throw new ApiError(400, 'Invalid product category');
  }

  const slug = data.slug?.trim()
    ? createSlug(data.slug)
    : createSlug(data.name);

  const existingProduct = await Product.findOne({ slug });

  if (existingProduct) {
    throw new ApiError(409, 'A product with this slug already exists');
  }

  const productData = {
    ...data,
    name: data.name.trim(),
    slug,
    createdBy: req.user?._id,
  };

  // Keep status and isActive synchronized.
  const status = productData.status || 'active';

  if (!['active', 'draft', 'inactive'].includes(status)) {
    throw new ApiError(400, 'Invalid product status');
  }

  productData.status = status;
  productData.isActive = status === 'active';

  const product = await Product.create(productData);

  const populatedProduct = await populateProduct(
    Product.findById(product._id)
  );

  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    product: populatedProduct,
  });
});

// ============================================
// UPDATE PRODUCT
// ============================================

export const updateProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;
  const data = { ...req.body };

  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const existingProduct = await Product.findById(productId);

  if (!existingProduct) {
    throw new ApiError(404, 'Product not found');
  }

  // Generate slug when product name changes.
  if (data.name?.trim()) {
    data.name = data.name.trim();

    if (!data.slug) {
      data.slug = createSlug(data.name);
    }
  }

  // Ensure old products without a slug get one on update.
  if (!data.slug && !existingProduct.slug) {
    data.slug = createSlug(data.name || existingProduct.name);
  }

  if (data.slug) {
    data.slug = createSlug(data.slug);

    const duplicateSlug = await Product.findOne({
      slug: data.slug,
      _id: { $ne: productId },
    });

    if (duplicateSlug) {
      throw new ApiError(409, 'A product with this slug already exists');
    }
  }

  // Validate category when changed.
  if (data.category) {
    if (!mongoose.isValidObjectId(data.category)) {
      throw new ApiError(400, 'Invalid product category');
    }
  }

  // Keep status and isActive synchronized.
  if (Object.prototype.hasOwnProperty.call(data, 'status')) {
    if (!['active', 'draft', 'inactive'].includes(data.status)) {
      throw new ApiError(400, 'Invalid product status');
    }

    data.isActive = data.status === 'active';
  } else if (Object.prototype.hasOwnProperty.call(data, 'isActive')) {
    data.status = data.isActive ? 'active' : 'inactive';
  }

  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    { $set: data },
    {
      returnDocument: 'after',
      runValidators: true,
    }
  );

  const populatedProduct = await populateProduct(
    Product.findById(updatedProduct._id)
  );

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product: populatedProduct,
  });
});

// ============================================
// DELETE PRODUCT - SOFT DELETE
// ============================================

export const deleteProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  if (!mongoose.isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product ID');
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, 'Product not found');
  }

  product.isActive = false;
  product.status = 'inactive';

  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product deactivated successfully',
  });
});

// ============================================
// GET FEATURED PRODUCTS
// ============================================

export const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = getLimit(req.query.limit, 8);

  const products = await populateProduct(
    Product.find({
      ...activeFilter,
      isFeatured: true,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
  );

  res.status(200).json({
    success: true,
    products,
  });
});

// ============================================
// GET TRENDING PRODUCTS
// ============================================

export const getTrendingProducts = asyncHandler(async (req, res) => {
  const limit = getLimit(req.query.limit, 8);

  const products = await populateProduct(
    Product.find(activeFilter)
      .sort({
        salesCount: -1,
        viewCount: -1,
        createdAt: -1,
      })
      .limit(limit)
  );

  res.status(200).json({
    success: true,
    products,
  });
});

// ============================================
// GET NEW ARRIVALS
// ============================================

export const getNewArrivals = asyncHandler(async (req, res) => {
  const limit = getLimit(req.query.limit, 8);

  const products = await populateProduct(
    Product.find(activeFilter)
      .sort({ createdAt: -1 })
      .limit(limit)
  );

  res.status(200).json({
    success: true,
    products,
  });
});

// ============================================
// GET MOST SEARCHED PRODUCTS
// ============================================

export const getMostSearchedProducts = asyncHandler(async (req, res) => {
  const limit = getLimit(req.query.limit, 8);

  const products = await populateProduct(
    Product.find(activeFilter)
      .sort({
        searchCount: -1,
        viewCount: -1,
        createdAt: -1,
      })
      .limit(limit)
  );

  res.status(200).json({
    success: true,
    products,
  });
});

// ============================================
// GET ALL PRODUCTS FOR ADMIN
// ============================================

export const getAdminProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 100,
    search,
    status,
    category,
  } = req.query;

  const { currentPage, perPage, skip } = getPagination(
    page,
    limit
  );

  const filter = {};

  if (status) {
    if (!['active', 'draft', 'inactive'].includes(status)) {
      throw new ApiError(400, 'Invalid product status');
    }

    filter.status = status;
  }

  if (category) {
    if (!mongoose.isValidObjectId(category)) {
      throw new ApiError(400, 'Invalid category ID');
    }

    filter.category = category;
  }

  if (search?.trim()) {
    filter.$or = [
      { name: { $regex: search.trim(), $options: 'i' } },
      { description: { $regex: search.trim(), $options: 'i' } },
      { brand: { $regex: search.trim(), $options: 'i' } },
      { sku: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  const [products, total] = await Promise.all([
    populateProduct(
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
    ),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      page: currentPage,
      limit: perPage,
      total,
      pages: Math.ceil(total / perPage),
    },
  });
});
