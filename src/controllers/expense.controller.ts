import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import expenseService from '../services/expense.service';
import { createPersonalExpenseSchema, createSharedExpenseSchema } from '../validators/expense.validator';
import { AuthRequest } from '../middleware/auth.middleware';

export class ExpenseController {
    async createPersonal(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const validatedData = createPersonalExpenseSchema.parse(req.body);
            const userId = req.user!.id;

            const result = await expenseService.createPersonalExpense(userId, validatedData);
            res.status(StatusCodes.CREATED).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async createShared(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const validatedData = createSharedExpenseSchema.parse(req.body);
            const userId = req.user!.id;

            const result = await expenseService.createSharedExpense(userId, validatedData);
            res.status(StatusCodes.CREATED).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getPersonal(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.id;
            const result = await expenseService.getPersonalExpenses(userId, req.query);
            res.status(StatusCodes.OK).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    async getShared(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const groupId = req.query.groupId as string;
            if (!groupId) {
                return res.status(StatusCodes.BAD_REQUEST).json({
                    success: false,
                    error: { code: 'GROUP_ID_REQUIRED', message: 'groupId query param is required' }
                });
            }

            const result = await expenseService.getSharedExpenses(groupId, req.query);
            res.status(StatusCodes.OK).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

export default new ExpenseController();
