import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const createPrescription = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { appointmentId, diagnosis, medicines, labTests, notes } = req.body;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { doctor: true },
    });

    if (!appointment) {
      res.status(404).json({ error: 'Appointment not found' });
      return;
    }

    // Update appointment status to COMPLETED
    await prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'COMPLETED' },
    });

    const prescription = await prisma.prescription.create({
      data: {
        appointmentId,
        doctorId: appointment.doctorId,
        diagnosis,
        medicines: medicines ? JSON.stringify(medicines) : null,
        labTests: labTests ? JSON.stringify(labTests) : null,
        notes,
      },
    });

    // Notify patient
    await prisma.notification.create({
      data: {
        userId: (await prisma.patient.findUnique({ where: { id: appointment.patientId } }))!.userId,
        type: 'PRESCRIPTION_ADDED',
        title: 'Prescription Available',
        message: 'Your doctor has added a prescription for your recent appointment.',
      },
    });

    res.status(201).json(prescription);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getPrescriptionByAppointment = async (req: Request, res: Response): Promise<void> => {
  try {
    const prescription = await prisma.prescription.findUnique({
      where: { appointmentId: req.params.appointmentId },
      include: {
        doctor: { include: { user: { select: { name: true } }, specialty: true } },
        appointment: {
          include: {
            patient: { include: { user: { select: { name: true } } } },
          },
        },
      },
    });

    if (!prescription) {
      res.status(404).json({ error: 'Prescription not found' });
      return;
    }

    const result = {
      ...prescription,
      medicines: prescription.medicines ? JSON.parse(prescription.medicines) : [],
      labTests: prescription.labTests ? JSON.parse(prescription.labTests) : [],
    };

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getPrescriptions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const where: Record<string, unknown> = {};

    if (req.user!.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId: req.user!.id } });
      if (doctor) where.doctorId = doctor.id;
    }

    const prescriptions = await prisma.prescription.findMany({
      where,
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        appointment: { include: { patient: { include: { user: { select: { name: true } } } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(prescriptions.map(p => ({
      ...p,
      medicines: p.medicines ? JSON.parse(p.medicines) : [],
      labTests: p.labTests ? JSON.parse(p.labTests) : [],
    })));
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
