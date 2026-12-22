
import mongoose from 'mongoose';

export const BANNER_POSITIONS = [
  'home',
  'shop',
  'about',
  'category',
  'product',
  'cart',
  'checkout',
  'account',
  'contact',
  'orders',
  'wishlist',
  'reviews',
];

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 200,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    mobileImage: {
      type: String,
      default: '',
      trim: true,
    },
    link: {
      type: String,
      default: '',
      trim: true,
    },
    buttonText: {
      type: String,
      default: 'Shop Now',
      trim: true,
    },
    position: {
      type: String,
      enum: BANNER_POSITIONS,
      default: 'home',
      index: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
    startsAt: {
      type: Date,
      default: null,
    },
    endsAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

bannerSchema.index({
  position: 1,
  isActive: 1,
  sortOrder: 1,
});

const Banner = mongoose.model('Banner', bannerSchema);

export default Banner;
