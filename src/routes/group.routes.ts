import { Router } from 'express';
import groupController from '../controllers/group.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', groupController.getGroups);
router.get('/:id', groupController.getGroupById);
router.post('/', groupController.createGroup);
router.patch('/:id/members', groupController.updateMembers);

export default router;
