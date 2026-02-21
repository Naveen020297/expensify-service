import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import { config } from '../config/env';
import { AppError } from './error.middleware';

export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

export const authenticate = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError(StatusCodes.UNAUTHORIZED, 'Authentication required', 'UNAUTHORIZED'));
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, config.jwtSecret) as { id: string; email: string };
        req.user = decoded;
        next();
    } catch (error) {
        next(new AppError(StatusCodes.UNAUTHORIZED, 'Invalid or expired token', 'INVALID_TOKEN'));
    }
};
