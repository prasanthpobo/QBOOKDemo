import { Router } from 'express';
import { getPatients, getPatientById, getPatientHistory, updatePatient } from '../controllers/patient.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'), getPatients);
router.get('/:id', authenticate, getPatientById);
router.get('/:id/history', authenticate, getPatientHistory);
router.put('/me', authenticate, authorize('PATIENT'), updatePatient);

export default router;
