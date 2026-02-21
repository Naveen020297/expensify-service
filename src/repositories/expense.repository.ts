import { Prisma, Expense, ExpenseSplit } from '@prisma/client';
import prisma from '../database/prisma';

export class ExpenseRepository {
    async create(data: Prisma.ExpenseCreateInput): Promise<Expense & { splits: ExpenseSplit[] }> {
        return prisma.expense.create({
            data,
            include: { splits: true },
        });
    }

    async findMany(where: Prisma.ExpenseWhereInput, skip: number, take: number) {
        const [items, total] = await Promise.all([
            prisma.expense.findMany({
                where,
                skip,
                take,
                orderBy: { expenseDate: 'desc' },
                include: { splits: true, category: true },
            }),
            prisma.expense.count({ where }),
        ]);
        return { items, total };
    }

    async findById(id: string) {
        return prisma.expense.findUnique({
            where: { id },
            include: { splits: true, category: true },
        });
    }
}

export default new ExpenseRepository();
