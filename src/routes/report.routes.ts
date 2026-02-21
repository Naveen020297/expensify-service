import { Router } from 'express';
import reportController from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/personal/summary', reportController.getPersonalSummary);
router.get('/shared/summary', reportController.getSharedSummary);
router.get('/shared/overview', reportController.getOverviewSummary);


export default router;
