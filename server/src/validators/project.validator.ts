import { z } from 'zod';

export const projectQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  course: z.string().optional(),
  tech: z.string().optional(),
  minPrice: z.string().transform((val) => parseFloat(val)).optional(),
  maxPrice: z.string().transform((val) => parseFloat(val)).optional(),
  priceStatus: z.enum(['free', 'paid']).optional(),
  isFeatured: z.string().transform((val) => val === 'true').optional(),
  isTrending: z.string().transform((val) => val === 'true').optional(),
  sort: z.enum([
    'newest',
    'oldest',
    'price-low',
    'price-high',
    'best-selling',
    'highest-rated',
    'most-downloaded',
    'recently-updated',
    'rating',
    'popular'
  ]).optional(),
  limit: z.string().optional().default('20').transform((val) => parseInt(val, 10)),
  page: z.string().optional().default('1').transform((val) => parseInt(val, 10)),
});

export type ProjectQueryInput = z.infer<typeof projectQuerySchema>;
