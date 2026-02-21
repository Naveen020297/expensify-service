import { z } from 'zod';
import { CategoryType } from '@prisma/client';

export const createCategorySchema = z.object({
    type: z.nativeEnum(CategoryType),
    name: z.string().min(1),
    parentId: z.string().optional().nullable(),
});

export type CreateCategoryDto = z.infer<typeof createCategorySchema>;
