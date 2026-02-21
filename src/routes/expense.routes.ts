import { Router } from 'express';
import expenseController from '../controllers/expense.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/personal', expenseController.createPersonal);
router.get('/personal', expenseController.getPersonal);

router.post('/shared', expenseController.createShared);
router.get('/shared', expenseController.getShared);

export default router;
