
import { z } from 'zod';

// Customer registration
export const registerValidator = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().toLowerCase(),
    phone: z.string().trim().max(20).optional(),
    password: z.string().min(8).max(100),
  }),
});

// Email/password login
export const loginValidator = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1),
  }),
});

// Google login
export const googleLoginValidator = z.object({
  body: z.object({
    idToken: z.string().min(1, 'Google ID token is required.'),
  }),
});

// Forgot password
export const forgotPasswordValidator = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
  }),
});

// Reset password
export const resetPasswordValidator = z.object({
  params: z.object({
    token: z.string().min(1),
  }),
  body: z.object({
    password: z.string().min(8).max(100),
  }),
});
