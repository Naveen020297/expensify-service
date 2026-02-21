import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    databaseUrl: process.env.DATABASE_URL,
    jwtSecret: process.env.JWT_SECRET || 'super-secret-key',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

if (!config.databaseUrl) {
    throw new Error('DATABASE_URL is not defined in environment variables');
}
