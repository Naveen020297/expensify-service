import { Prisma, Category } from '@prisma/client';
import prisma from '../database/prisma';

export class CategoryRepository {
    async findMany(where: Prisma.CategoryWhereInput): Promise<Category[]> {
        return prisma.category.findMany({ where });
    }

    async findById(id: string): Promise<Category | null> {
        return prisma.category.findUnique({ where: { id } });
    }

    async create(data: Prisma.CategoryCreateInput): Promise<Category> {
        return prisma.category.create({ data });
    }
}

export default new CategoryRepository();
