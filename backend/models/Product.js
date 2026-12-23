
import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
    trim: true,
  },
  publicId: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
}, { _id: false });

// New color + size variant schema
const variantSchema = new mongoose.Schema({
  color: {
    type: String,
    trim: true,
    default: '',
  },
  colorCode: {
    type: String,
    trim: true,
    default: '',
  },
  size: {
    type: String,
    trim: true,
    default: '',
  },
  sku: {
    type: String,
    trim: true,
    uppercase: true,
    default: '',
  },
  price: {
    type: Number,
    min: 0,
    default: null,
  },
  salePrice: {
    type: Number,
    min: 0,
    default: null,
  },
  stock: {
    type: Number,
    min: 0,
    default: 0,
  },
  images: {
    type: [imageSchema],
    default: [],
  },

  // Legacy generic variant compatibility
  name: String,
  value: String,
}, { _id: true });

// Product schema
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  sku: {
    type: String,
    unique: true,
    sparse: true,
    uppercase: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  shortDescription: {
    type: String,
    default: '',
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  brand: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  salePrice: {
    type: Number,
    default: null,
    min: 0,
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
  },
  images: {
    type: [imageSchema],
    default: [],
  },

  // Supports color-size combinations
  variants: {
    type: [variantSchema],
    default: [],
  },

  tags: {
    type: [String],
    default: [],
  },
  specifications: {
    type: Map,
    of: String,
    default: {},
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'draft'],
    default: 'active',
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  searchCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  seoTitle: String,
  seoDescription: String,
}, {
  timestamps: true,
});

// Indexes
productSchema.index({
  name: 'text',
  description: 'text',
  tags: 'text',
});

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ searchCount: -1 });
productSchema.index({ 'variants.sku': 1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
