import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { prisma } from './lib/prisma';

dotenv.config();

import authRoutes from './routes/auth.routes';
import doctorRoutes from './routes/doctor.routes';
import appointmentRoutes from './routes/appointment.routes';
import patientRoutes from './routes/patient.routes';
import prescriptionRoutes from './routes/prescription.routes';
import dashboardRoutes from './routes/dashboard.routes';
import notificationRoutes from './routes/notification.routes';
import specialtyRoutes from './routes/specialty.routes';
import { createReview } from './controllers/review.controller';
import { authenticate, authorize } from './middleware/auth';

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : '*',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/specialties', specialtyRoutes);
app.post('/api/reviews', authenticate, authorize('PATIENT'), createReview);

app.get('/api/health', (_, res) => res.json({ status: 'OK', timestamp: new Date().toISOString() }));

// Cron: Appointment reminders (runs every hour)
cron.schedule('0 * * * *', async () => {
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in1h = new Date(now.getTime() + 60 * 60 * 1000);

  const upcoming24 = await prisma.appointment.findMany({
    where: {
      date: { gte: new Date(in24h.getTime() - 30 * 60 * 1000), lte: new Date(in24h.getTime() + 30 * 60 * 1000) },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    include: { patient: { include: { user: true } }, doctor: { include: { user: true } } },
  });

  for (const appt of upcoming24) {
    console.log(`[REMINDER] 24h reminder sent to ${appt.patient.user.name} for appointment with ${appt.doctor.user.name}`);
  }

  const upcoming1 = await prisma.appointment.findMany({
    where: {
      date: { gte: new Date(in1h.getTime() - 15 * 60 * 1000), lte: new Date(in1h.getTime() + 15 * 60 * 1000) },
      status: { in: ['PENDING', 'CONFIRMED'] },
    },
    include: { patient: { include: { user: true } }, doctor: { include: { user: true } } },
  });

  for (const appt of upcoming1) {
    console.log(`[REMINDER] 1h reminder sent to ${appt.patient.user.name} for appointment with ${appt.doctor.user.name}`);
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
