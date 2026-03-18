import { Router } from 'express';
import { createPrescription, getPrescriptionByAppointment, getPrescriptions } from '../controllers/prescription.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, authorize('DOCTOR'), createPrescription);
router.get('/', authenticate, getPrescriptions);
router.get('/:appointmentId', authenticate, getPrescriptionByAppointment);

export default router;
