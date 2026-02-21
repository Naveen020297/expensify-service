import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import authService from '../services/auth.service';
import { signupSchema, loginSchema } from '../validators/auth.validator';

export class AuthController {
    async signup(req: Request, res: Response, next: NextFunction) {
        try {
            const validatedData = signupSchema.parse(req.body);
            const result = await authService.signup(validatedData);
            res.status(StatusCodes.CREATED).json(result);
        } catch (error) {
            next(error);
        }
    }

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const validatedData = loginSchema.parse(req.body);
            const result = await authService.login(validatedData);
            res.status(StatusCodes.OK).json(result);
        } catch (error) {
            next(error);
        }
    }
}

export default new AuthController();
