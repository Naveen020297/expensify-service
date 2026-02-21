import { ExpenseType, StatusCodes } from 'http-status-codes'; // Wait, I need Prisma ExpenseType
import { ExpenseType as PrismaExpenseType } from '@prisma/client';
import expenseRepository from '../repositories/expense.repository';
import groupRepository from '../repositories/group.repository';
import categoryRepository from '../repositories/category.repository';
import { CreatePersonalExpenseDto, CreateSharedExpenseDto } from '../validators/expense.validator';
import { AppError } from '../middleware/error.middleware';

export class ExpenseService {
    async createPersonalExpense(userId: string, data: CreatePersonalExpenseDto) {
        const category = await categoryRepository.findById(data.categoryId);
        if (!category || category.type !== 'PERSONAL') {
            throw new AppError(400, 'Invalid category for personal expense', 'INVALID_CATEGORY');
        }

        const totalAmount = data.quantity * data.pricePerUnit;

        return expenseRepository.create({
            type: PrismaExpenseType.PERSONAL,
            label: data.label,
            quantity: data.quantity,
            quantityUnit: data.quantityUnit,
            pricePerUnit: data.pricePerUnit,
            currency: data.currency,
            totalAmount,
            expenseDate: new Date(data.expenseDate),
            notes: data.notes,
            creator: { connect: { id: userId } },
            category: { connect: { id: data.categoryId } },
        });
    }

    async createSharedExpense(userId: string, data: CreateSharedExpenseDto) {
        const group = await groupRepository.findById(data.groupId);
        if (!group) {
            throw new AppError(404, 'Group not found', 'GROUP_NOT_FOUND');
        }

        const totalAmount = data.quantity * data.pricePerUnit;
        const includedMemberIds = data.includedMemberIds;
        const shareAmount = totalAmount / includedMemberIds.length;

        // Build splits for all group members
        const splits = group.members.map(member => ({
            memberUserId: member.userId,
            shareAmount: includedMemberIds.includes(member.userId) ? shareAmount : 0,
            included: includedMemberIds.includes(member.userId),
        }));

        return expenseRepository.create({
            type: PrismaExpenseType.SHARED,
            label: data.label,
            quantity: data.quantity,
            quantityUnit: data.quantityUnit,
            pricePerUnit: data.pricePerUnit,
            currency: data.currency,
            totalAmount,
            expenseDate: new Date(data.expenseDate),
            notes: data.notes,
            creator: { connect: { id: userId } },
            category: { connect: { id: data.categoryId } },
            group: { connect: { id: data.groupId } },
            splits: {
                create: splits,
            },
        });
    }

    async getPersonalExpenses(userId: string, query: any) {
        const { fromDate, toDate, month, categoryId, page = 1, pageSize = 20 } = query;
        const skip = (Number(page) - 1) * Number(pageSize);
        const take = Number(pageSize);

        const where: any = {
            createdBy: userId,
            type: PrismaExpenseType.PERSONAL,
        };

        if (categoryId) where.categoryId = categoryId;

        if (month) {
            const [year, m] = month.split('-');
            where.expenseDate = {
                gte: new Date(Number(year), Number(m) - 1, 1),
                lt: new Date(Number(year), Number(m), 1),
            };
        } else if (fromDate && toDate) {
            where.expenseDate = {
                gte: new Date(fromDate),
                lte: new Date(toDate),
            };
        }

        const { items, total } = await expenseRepository.findMany(where, skip, take);

        return {
            items,
            pagination: {
                page: Number(page),
                pageSize: Number(pageSize),
                totalItems: total,
                totalPages: Math.ceil(total / take),
            },
            filters: { fromDate, toDate, categoryId, month },
        };
    }

    async getSharedExpenses(groupId: string, query: any) {
        const { fromDate, toDate, month, memberId, page = 1, pageSize = 20 } = query;
        const skip = (Number(page) - 1) * Number(pageSize);
        const take = Number(pageSize);

        const where: any = {
            groupId,
            type: PrismaExpenseType.SHARED,
        };

        if (memberId) {
            where.splits = {
                some: { memberUserId: memberId, included: true },
            };
        }

        if (month) {
            const [year, m] = month.split('-');
            where.expenseDate = {
                gte: new Date(Number(year), Number(m) - 1, 1),
                lt: new Date(Number(year), Number(m), 1),
            };
        } else if (fromDate && toDate) {
            where.expenseDate = {
                gte: new Date(fromDate),
                lte: new Date(toDate),
            };
        }

        const { items, total } = await expenseRepository.findMany(where, skip, take);

        return {
            items,
            pagination: {
                page: Number(page),
                pageSize: Number(pageSize),
                totalItems: total,
                totalPages: Math.ceil(total / take),
            },
            filters: { groupId, fromDate, toDate, month, memberId },
        };
    }
}

export default new ExpenseService();
