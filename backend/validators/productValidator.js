
import { z } from 'zod';

const productFields = {
  name: z.string().trim().min(2).max(200),

  description: z.string().trim().min(10),

  shortDescription: z.string().max(500).optional(),

  category: z.string().min(1),

  brand: z.string().max(100).optional(),

  price: z.coerce.number().nonnegative(),

  salePrice: z.coerce.number().nonnegative().nullable().optional(),

  stock: z.coerce.number().int().nonnegative(),

  sku: z.string().trim().max(100).optional(),

  tags: z.array(z.string().trim()).optional(),

  images: z.array(
    z.object({
      url: z.string().url(),
      publicId: z.string().optional(),
      width: z.number().optional(),
      height: z.number().optional(),
      format: z.string().optional(),
    }).passthrough()
  ).optional(),

  isFeatured: z.boolean().optional(),

  isActive: z.boolean().optional(),

  status: z.enum(['active', 'inactive', 'draft']).optional(),

  seoTitle: z.string().max(200).optional(),

  seoDescription: z.string().max(500).optional(),
};

export const createProductValidator = z.object({
  body: z.object(productFields),
});

const updateProductFields = {
  ...productFields,

  // Description can be empty while editing.
  description: z.string().trim().max(3000).optional(),
};

export const updateProductValidator = z.object({
  params: z.object({
    id: z.string().min(1),
  }),

  body: z.object(updateProductFields)
    .partial()
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message: 'At least one product field is required.',
      }
    ),
});
