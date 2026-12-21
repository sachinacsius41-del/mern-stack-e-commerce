
import { z } from 'zod';

export const createCouponValidator = z.object({
  body: z.object({
    code: z.string().trim().min(3).max(30).toUpperCase(),
    description: z.string().max(500).optional(),
    discountType: z.enum(['percentage', 'fixed']),
    discountValue: z.number().positive(),
    maxDiscount: z.number().nonnegative().nullable().optional(),
    minOrderAmount: z.number().nonnegative().optional(),
    usageLimit: z.number().int().positive().nullable().optional(),
    perUserLimit: z.number().int().positive().optional(),
    startsAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const applyCouponValidator = z.object({
  body: z.object({
    code: z.string().trim().min(1).max(30).toUpperCase(),
  }),
});
