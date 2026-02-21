import { Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import { CategoryType } from '@prisma/client';
import categoryService from '../services/category.service';
import { createCategorySchema } from '../validators/category.validator';
import { AuthRequest } from '../middleware/auth.middleware';

export class CategoryController {
    async getCategories(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const type = req.query.type as CategoryType | undefined;
            const parentId = req.query.parentId as string | undefined;

            const result = await categoryService.getCategories(type, parentId);
            res.status(StatusCodes.OK).json({ success: true, data: result.items });
        } catch (error) {
            next(error);
        }
    }

    async createCategory(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            const validatedData = createCategorySchema.parse(req.body);
            const userId = req.user!.id;

            const result = await categoryService.createCategory(userId, validatedData);
            res.status(StatusCodes.CREATED).json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}

export default new CategoryController();
