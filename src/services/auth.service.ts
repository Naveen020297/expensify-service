import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { StatusCodes } from 'http-status-codes';
import userRepository from '../repositories/user.repository';
import { config } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import { LoginDto, SignupDto } from '../validators/auth.validator';

export class AuthService {
    async signup(data: SignupDto) {
        const existingUser = await userRepository.findByEmail(data.email);
        if (existingUser) {
            throw new AppError(StatusCodes.CONFLICT, 'Email already exists', 'EMAIL_EXISTS');
        }

        const existingUsername = await userRepository.findByUsername(data.username);
        if (existingUsername) {
            throw new AppError(StatusCodes.CONFLICT, 'Username already taken', 'USERNAME_EXISTS');
        }

        const passwordHash = await bcrypt.hash(data.password, 10);
        const user = await userRepository.create({
            email: data.email,
            username: data.username,
            name: data.name,
            passwordHash,
        });

        const token = this.generateToken(user.id, user.email);

        return {
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                name: user.name,
                createdAt: user.createdAt,
            },
            token,
        };
    }

    async login(data: LoginDto) {
        // Search by email or username
        let user = await userRepository.findByEmail(data.identifier);
        if (!user) {
            user = await userRepository.findByUsername(data.identifier);
        }

        if (!user) {
            throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid credentials', 'INVALID_CREDENTIALS');
        }

        const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new AppError(StatusCodes.UNAUTHORIZED, 'Invalid credentials', 'INVALID_CREDENTIALS');
        }

        const token = this.generateToken(user.id, user.email);

        return {
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            token,
        };
    }

    private generateToken(userId: string, email: string): string {
        return jwt.sign({ id: userId, email }, config.jwtSecret, {
            expiresIn: config.jwtExpiresIn,
        });
    }
}

export default new AuthService();
