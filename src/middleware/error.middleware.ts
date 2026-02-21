import { Request, Response, NextFunction } from 'express';
import { StatusCodes } from 'http-status-codes';
import logger from '../utils/logger';

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public code: string
    ) {
        super(message);
    }
}

export const errorHandler = (
    err: Error | AppError,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const statusCode = err instanceof AppError ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
    const errorCode = err instanceof AppError ? err.code : 'INTERNAL_SERVER_ERROR';

    logger.error({
        err: {
            message: err.message,
            stack: err.stack,
            code: errorCode,
        },
        req: {
            url: req.url,
            method: req.method,
        },
    });

    res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message: err.message,
        },
    });
};
