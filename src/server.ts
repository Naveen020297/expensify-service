import app from './app';
import { config } from './config/env';
import logger from './utils/logger';
import prisma from './database/prisma';

const startServer = async () => {
    try {
        await prisma.$connect();
        logger.info('Connected to database');

        app.listen(config.port, () => {
            logger.info(`Server is running on port ${config.port} in ${config.nodeEnv} mode`);
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
