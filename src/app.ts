import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/error.middleware';
import logger from './utils/logger';

// TODO: Import routes
import authRoutes from './routes/auth.routes';
import expenseRoutes from './routes/expense.routes';
import groupRoutes from './routes/group.routes';
import categoryRoutes from './routes/category.routes';
import reportRoutes from './routes/report.routes';
import userRoutes from './routes/user.routes';

const app = express();

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    logger.info({
        method: req.method,
        url: req.url,
        body: req.body,
    });
    next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/expenses', expenseRoutes);
app.use('/groups', groupRoutes);
app.use('/categories', categoryRoutes);
app.use('/reports', reportRoutes);
app.use('/users', userRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

// Error handling
app.use(errorHandler);

export default app;
