import { z } from 'zod';

export const signupSchema = z.object({
    email: z.string().email(),
    username: z.string().min(3).regex(/^[a-zA-Z0-9_]+$/),
    password: z.string().min(6),
    name: z.string().min(2),
});

export const loginSchema = z.object({
    identifier: z.string().min(3), // email or username
    password: z.string(),
});

export type SignupDto = z.infer<typeof signupSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
