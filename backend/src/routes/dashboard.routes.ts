import { Router } from 'express';
import { getDashboardStats, getRecentActivity, getRevenueReport } from '../controllers/dashboard.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/stats', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getDashboardStats);
router.get('/recent-activity', authenticate, authorize('ADMIN', 'RECEPTIONIST'), getRecentActivity);
router.get('/revenue', authenticate, authorize('ADMIN'), getRevenueReport);

export default router;
