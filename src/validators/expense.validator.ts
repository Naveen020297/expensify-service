import { z } from 'zod';
import { QuantityUnit, CurrencyCode } from '@prisma/client';

export const createPersonalExpenseSchema = z.object({
    categoryId: z.string(),
    label: z.string(),
    quantity: z.number(),
    quantityUnit: z.nativeEnum(QuantityUnit),
    pricePerUnit: z.number(),
    currency: z.nativeEnum(CurrencyCode),
    expenseDate: z.string(), // ISO date
    notes: z.string().optional(),
});

export const createSharedExpenseSchema = createPersonalExpenseSchema.extend({
    groupId: z.string(),
    includedMemberIds: z.array(z.string()),
    splitMode: z.enum(['EQUAL']).default('EQUAL'), // Expand as needed
});

export type CreatePersonalExpenseDto = z.infer<typeof createPersonalExpenseSchema>;
export type CreateSharedExpenseDto = z.infer<typeof createSharedExpenseSchema>;
