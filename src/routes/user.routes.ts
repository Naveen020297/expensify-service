import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import prisma from '../database/prisma';
import { StatusCodes } from 'http-status-codes';

const router = Router();

router.use(authenticate);

router.get('/search', async (req, res, next) => {
    try {
        const { query } = req.query;
        if (!query || typeof query !== 'string') {
            return res.status(StatusCodes.BAD_REQUEST).json({ message: 'Query is required' });
        }

        const users = await prisma.user.findMany({
            where: {
                OR: [
                    { email: { contains: query, mode: 'insensitive' } },
                    { username: { contains: query, mode: 'insensitive' } },
                    { name: { contains: query, mode: 'insensitive' } },
                ],
            },
            select: {
                id: true,
                email: true,
                username: true,
                name: true,
            },
            take: 10,
        });

        res.json({ success: true, data: users });
    } catch (error) {
        next(error);
    }
});

export default router;
