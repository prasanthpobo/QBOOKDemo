import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';
import { startOfDay, endOfDay } from '../utils/dateUtils';

export const bookAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { doctorId, date, timeSlot, type, reason, paymentMethod } = req.body;

    // Get patient record
    const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
    if (!patient) {
      res.status(404).json({ error: 'Patient profile not found' });
      return;
    }

    // Get doctor fee
    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (!doctor || !doctor.isActive) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    const appointmentDate = new Date(date);

    // Check conflict
    const existing = await prisma.appointment.findFirst({
      where: { doctorId, date: { gte: startOfDay(appointmentDate), lte: endOfDay(appointmentDate) }, timeSlot, status: { notIn: ['CANCELLED', 'NO_SHOW'] } },
    });

    if (existing) {
      res.status(409).json({ error: 'Time slot already booked' });
      return;
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId,
        date: appointmentDate,
        timeSlot,
        type: type || 'CLINIC',
        status: 'PENDING',
        reason,
        fee: doctor.consultationFee,
        paymentMethod,
        paymentStatus: paymentMethod ? 'PAID' : 'PENDING',
      },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } }, specialty: true } },
        patient: { include: { user: { select: { name: true } } } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        type: 'APPOINTMENT_BOOKED',
        title: 'Appointment Booked',
        message: `Your appointment with ${appointment.doctor.user.name} on ${appointmentDate.toDateString()} at ${timeSlot} has been confirmed.`,
      },
    });

    res.status(201).json(appointment);
  } catch (err: unknown) {
    if ((err as { code?: string }).code === 'P2002') {
      res.status(409).json({ error: 'Time slot already booked' });
    } else {
      res.status(500).json({ error: String(err) });
    }
  }
};

export const getAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, type, doctorId, patientId, startDate, endDate, page = '1', limit = '20' } = req.query;

    const where: Record<string, unknown> = {};

    // Role-based filtering
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId: req.user!.id } });
      if (patient) where.patientId = patient.id;
    } else if (req.user!.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
      if (doctor) where.doctorId = doctor.id;
    }

    if (status) where.status = status;
    if (type) where.type = type;
    if (doctorId && req.user!.role !== 'DOCTOR') where.doctorId = doctorId;
    if (patientId && req.user!.role !== 'PATIENT') where.patientId = patientId;
    if (startDate || endDate) {
      where.date = {
        ...(startDate ? { gte: new Date(startDate as string) } : {}),
        ...(endDate ? { lte: new Date(endDate as string) } : {}),
      };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        include: {
          doctor: { include: { user: { select: { name: true, avatar: true } }, specialty: true } },
          patient: { include: { user: { select: { name: true, avatar: true } } } },
          prescription: true,
          review: true,
        },
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.appointment.count({ where }),
    ]);

    res.json({ appointments, pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string), pages: Math.ceil(total / parseInt(limit as string)) } });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getAppointmentById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true, email: true, phone: true } }, specialty: true } },
        patient: { include: { user: { select: { name: true, avatar: true, email: true, phone: true } } } },
        prescription: true,
        review: true,
      },
    });

    if (!appointment) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const updateAppointmentStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, notes } = req.body;

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status, notes, updatedAt: new Date() },
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { include: { user: { select: { name: true } } } },
      },
    });

    // Notify patient on status change
    const patient = await prisma.patient.findUnique({ where: { id: appointment.patientId } });
    if (patient) {
      await prisma.notification.create({
        data: {
          userId: patient.userId,
          type: 'APPOINTMENT_STATUS',
          title: 'Appointment Update',
          message: `Your appointment with ${appointment.doctor.user.name} has been ${status.toLowerCase()}.`,
        },
      });
    }

    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED', updatedAt: new Date() },
    });
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
