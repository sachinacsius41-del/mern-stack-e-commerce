
import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: 'Premium Ecommerce',
    },
    logo: {
      type: String,
      default: '',
    },
    favicon: {
      type: String,
      default: '',
    },
    supportEmail: {
      type: String,
      default: '',
    },
    supportPhone: {
      type: String,
      default: '',
    },
    currency: {
      type: String,
      default: 'INR',
    },
    shippingCharge: {
      type: Number,
      default: 0,
    },
    freeShippingThreshold: {
      type: Number,
      default: 2500,
    },
    taxRate: {
      type: Number,
      default: 0,
    },
    announcementText: {
      type: String,
      default: '',
      maxlength: 300,
    },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

const StoreSettings = mongoose.model(
  'StoreSettings',
  storeSettingsSchema
);

export default StoreSettings;
