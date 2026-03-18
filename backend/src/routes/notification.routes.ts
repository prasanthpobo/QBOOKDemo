import { Router } from 'express';
import { getUserNotifications, markNotificationRead, markAllRead } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getUserNotifications);
router.patch('/:id/read', authenticate, markNotificationRead);
router.patch('/read-all', authenticate, markAllRead);

export default router;
