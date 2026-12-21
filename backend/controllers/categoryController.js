
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import generateSlug from '../utils/generateSlug.js';

const activeProductFilter = {
  isActive: true,
  status: 'active',
};

const addProductCounts = async (categories) => {
  if (!categories.length) return [];

  const counts = await Product.aggregate([
    {
      $match: {
        ...activeProductFilter,
        category: { $in: categories.map((category) => category._id) },
      },
    },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
      },
    },
  ]);

  const countMap = new Map(
    counts.map((item) => [String(item._id), item.count])
  );

  return categories.map((category) => {
    const item = category.toObject ? category.toObject() : category;

    return {
      ...item,
      productCount: countMap.get(String(category._id)) || 0,
    };
  });
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: 'image',
    });
  } catch (error) {
    console.error('Category image cleanup failed:', error.message);
  }
};

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .populate('parent', 'name slug')
    .sort({ sortOrder: 1, name: 1 });

  const categoriesWithCounts = await addProductCounts(categories);

  res.status(200).json({
    success: true,
    categories: categoriesWithCounts,
  });
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findOne({
    $or: [{ _id: req.params.id }, { slug: req.params.id }],
    isActive: true,
  }).populate('parent', 'name slug');

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const [categoryWithCount] = await addProductCounts([category]);

  res.status(200).json({
    success: true,
    category: categoryWithCount,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const data = req.body;

  if (!data.name?.trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const category = await Category.create({
    name: data.name.trim(),
    slug: data.slug?.trim() || generateSlug(data.name),
    description: data.description || '',
    image: data.image || '',
    imagePublicId: data.imagePublicId || '',
    parent: data.parent || null,
    isActive: data.isActive ?? true,
    sortOrder: Number(data.sortOrder) || 0,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category: {
      ...category.toObject(),
      productCount: 0,
    },
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const data = req.body;
  const category = await Category.findById(req.params.id);

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const oldImagePublicId = category.imagePublicId;

  if (data.name !== undefined) {
    category.name = data.name.trim();

    if (!data.slug) {
      category.slug = generateSlug(data.name);
    }
  }

  if (data.slug !== undefined) {
    category.slug = data.slug.trim().toLowerCase();
  }

  if (data.description !== undefined) {
    category.description = data.description;
  }

  if (data.image !== undefined) {
    category.image = data.image;
  }

  if (data.imagePublicId !== undefined) {
    category.imagePublicId = data.imagePublicId;
  }

  if (data.parent !== undefined) {
    category.parent = data.parent || null;
  }

  if (data.isActive !== undefined) {
    category.isActive = data.isActive;
  }

  if (data.sortOrder !== undefined) {
    category.sortOrder = Number(data.sortOrder) || 0;
  }

  await category.save();

  if (
    oldImagePublicId &&
    oldImagePublicId !== category.imagePublicId
  ) {
    await deleteCloudinaryImage(oldImagePublicId);
  }

  const [categoryWithCount] = await addProductCounts([category]);

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category: categoryWithCount,
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const productExists = await Product.exists({
    category: req.params.id,
  });

  if (productExists) {
    throw new ApiError(
      409,
      'Move or remove this category’s products before deleting it.'
    );
  }

  const category = await Category.findByIdAndDelete(req.params.id);

  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  await deleteCloudinaryImage(category.imagePublicId);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
