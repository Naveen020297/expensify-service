import prisma from '../database/prisma';
import { ExpenseType } from '@prisma/client';

export class ReportService {
    async getPersonalSummary(userId: string, query: any) {
        const { fromDate, toDate, month } = query;
        let gte: Date, lt: Date;

        if (month) {
            const [year, m] = month.split('-');
            gte = new Date(Number(year), Number(m) - 1, 1);
            lt = new Date(Number(year), Number(m), 1);
        } else if (fromDate && toDate) {
            gte = new Date(fromDate);
            lt = new Date(toDate);
        } else {
            const now = new Date();
            gte = new Date(now.getFullYear(), now.getMonth(), 1);
            lt = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        }

        const expenses = await prisma.expense.findMany({
            where: {
                createdBy: userId,
                type: ExpenseType.PERSONAL,
                expenseDate: { gte, lt },
            },
            include: { category: true },
        });

        const totalAmount = expenses.reduce((sum, e) => sum + e.totalAmount, 0);

        const byCategoryMap = new Map<string, { categoryId: string; categoryName: string; totalAmount: number }>();

        expenses.forEach(e => {
            const existing = byCategoryMap.get(e.categoryId);
            if (existing) {
                existing.totalAmount += e.totalAmount;
            } else {
                byCategoryMap.set(e.categoryId, {
                    categoryId: e.categoryId,
                    categoryName: e.category.name,
                    totalAmount: e.totalAmount,
                });
            }
        });

        return {
            period: { from: gte.toISOString().split('T')[0], to: lt.toISOString().split('T')[0] },
            totalAmount,
            currency: expenses[0]?.currency || 'INR',
            byCategory: Array.from(byCategoryMap.values()),
        };
    }

    async getSharedSummary(groupId: string, query: any) {
        const { fromDate, toDate, month } = query;
        let gte: Date, lt: Date;

        if (month) {
            const [year, m] = month.split('-');
            gte = new Date(Number(year), Number(m) - 1, 1);
            lt = new Date(Number(year), Number(m), 1);
        } else if (fromDate && toDate) {
            gte = new Date(fromDate);
            lt = new Date(toDate);
        } else {
            const now = new Date();
            gte = new Date(now.getFullYear(), now.getMonth(), 1);
            lt = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        }

        const group = await prisma.group.findUnique({
            where: { id: groupId },
            include: { members: { include: { user: true } } },
        });

        if (!group) throw new Error('Group not found');

        const expenses = await prisma.expense.findMany({
            where: {
                groupId,
                type: ExpenseType.SHARED,
                expenseDate: { gte, lt },
            },
            include: {
                splits: true,
                category: true,
                creator: { select: { id: true, name: true, email: true } }
            },
            orderBy: { expenseDate: 'desc' }
        });

        const groupTotal = expenses.reduce((sum, e) => sum + e.totalAmount, 0);

        const perMemberTotals = group.members.map(member => {
            const totalShare = expenses.reduce((sum, exp) => {
                const split = exp.splits.find(s => s.memberUserId === member.userId);
                return sum + (split?.shareAmount || 0);
            }, 0);
            return {
                userId: member.userId,
                name: member.user.name,
                totalShare,
            };
        });

        // Net balances calculation
        const netBalances = group.members.map(member => {
            const paidAmount = expenses
                .filter(e => e.createdBy === member.userId)
                .reduce((sum, e) => sum + e.totalAmount, 0);

            const totalShareValue = perMemberTotals.find(p => p.userId === member.userId)?.totalShare || 0;

            return {
                userId: member.userId,
                net: paidAmount - totalShareValue,
            };
        });

        return {
            groupId,
            groupName: group.name,
            period: { from: gte.toISOString().split('T')[0], to: lt.toISOString().split('T')[0] },
            groupTotal,
            currency: expenses[0]?.currency || 'INR',
            perMemberTotals,
            netBalances,
            expenses: expenses.map(e => ({
                id: e.id,
                label: e.label,
                totalAmount: e.totalAmount,
                expenseDate: e.expenseDate,
                categoryId: e.categoryId,
                categoryName: e.category.name,
                paidBy: e.creator.name,
                paidById: e.createdBy,
                splits: e.splits.map(s => ({
                    userId: s.memberUserId,
                    amount: s.shareAmount,
                    included: s.included
                }))
            }))
        };
    }
    async getOverviewSummary(userId: string, query: any) {
        const { fromDate, toDate, month } = query;
        let gte: Date, lt: Date;

        if (month) {
            const [year, m] = month.split('-');
            gte = new Date(Number(year), Number(m) - 1, 1);
            lt = new Date(Number(year), Number(m), 1);
        } else if (fromDate && toDate) {
            gte = new Date(fromDate);
            lt = new Date(toDate);
        } else {
            const now = new Date();
            gte = new Date(now.getFullYear(), now.getMonth(), 1);
            lt = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        }

        const memberships = await prisma.groupMember.findMany({
            where: { userId },
            include: {
                group: {
                    include: {
                        expenses: {
                            where: {
                                type: ExpenseType.SHARED,
                                expenseDate: { gte, lt },
                            }
                        }
                    }
                }
            },
        });

        const summaries = memberships.map(m => {
            const totalAmount = m.group.expenses.reduce((sum, e) => sum + e.totalAmount, 0);
            return {
                groupId: m.groupId,
                groupName: m.group.name,
                totalAmount,
            };
        });

        const totalSharedAmount = summaries.reduce((sum, s) => sum + s.totalAmount, 0);

        return {
            period: { from: gte.toISOString().split('T')[0], to: lt.toISOString().split('T')[0] },
            totalSharedAmount,
            summaries,
        };
    }
}

export default new ReportService();
