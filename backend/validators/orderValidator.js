
import { z } from 'zod';

const orderItemSchema = z.object({
  product: z.string().min(1),
  quantity: z.number().int().positive(),
});

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().max(200).optional(),
  landmark: z.string().max(150).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().min(4).max(12),
  country: z.string().trim().default('India'),
});

export const createOrderValidator = z.object({
  body: z.object({
    items: z.array(orderItemSchema).min(1),
    shippingAddress: shippingAddressSchema,
    paymentMethod: z.enum(['razorpay', 'cod']),
    couponCode: z.string().trim().optional(),
    notes: z.string().max(1000).optional(),
  }),
});

export const updateOrderStatusValidator = z.object({
  params: z.object({
    id: z.string().min(1),
  }),
  body: z.object({
    status: z.enum([
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
    ]),
  }),
});
