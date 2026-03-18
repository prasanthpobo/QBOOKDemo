import { Router } from 'express';
import { bookAppointment, getAppointments, getAppointmentById, updateAppointmentStatus, cancelAppointment } from '../controllers/appointment.controller';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, authorize('PATIENT', 'RECEPTIONIST', 'ADMIN'), bookAppointment);
router.get('/', authenticate, getAppointments);
router.get('/:id', authenticate, getAppointmentById);
router.patch('/:id/status', authenticate, authorize('DOCTOR', 'ADMIN', 'RECEPTIONIST'), updateAppointmentStatus);
router.delete('/:id', authenticate, cancelAppointment);

export default router;
