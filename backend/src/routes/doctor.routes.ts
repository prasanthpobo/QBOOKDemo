import { Router } from 'express';
import { getDoctors, getDoctorById, getDoctorSlots, createDoctor, updateDoctor, deleteDoctor } from '../controllers/doctor.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/slots', getDoctorSlots);
router.post('/', authenticate, authorize('ADMIN', 'RECEPTIONIST'), createDoctor);
router.put('/:id', authenticate, authorize('ADMIN', 'RECEPTIONIST', 'DOCTOR'), updateDoctor);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDoctor);

export default router;
