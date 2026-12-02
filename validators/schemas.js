import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export const createTransactionSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').optional(),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  type: z.enum(['income', 'expense'], {
    errorMap: () => ({ message: "Type must be 'income' or 'expense'" })
  }),
  category: z.string().trim().min(1, 'Category is required'),
  description: z.string().trim().optional(),
  date: z.string().optional()
});

export const updateTransactionSchema = createTransactionSchema.partial();