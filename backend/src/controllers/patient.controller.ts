import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const getPatients = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { search, page = '1', limit = '20' } = req.query;

    const where = search ? { user: { name: { contains: search as string } } } : {};

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        where,
        include: { user: { select: { id: true, name: true, email: true, phone: true, avatar: true, createdAt: true } } },
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.patient.count({ where }),
    ]);

    res.json({ patients, pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string), pages: Math.ceil(total / parseInt(limit as string)) } });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getPatientById = async (req: Request, res: Response): Promise<void> => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id },
      include: { user: { select: { id: true, name: true, email: true, phone: true, avatar: true } } },
    });

    if (!patient) {
      res.status(404).json({ error: 'Patient not found' });
      return;
    }

    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getPatientHistory = async (req: Request, res: Response): Promise<void> => {
  try {
    const appointments = await prisma.appointment.findMany({
      where: { patientId: req.params.id },
      include: {
        doctor: { include: { user: { select: { name: true, avatar: true } }, specialty: true } },
        prescription: true,
        review: true,
      },
      orderBy: { date: 'desc' },
    });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const updatePatient = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, phone, gender, bloodGroup, dob, allergies, chronicConditions, address, emergencyContact } = req.body;

    // Update user name/phone
    if (name || phone) {
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { ...(name ? { name } : {}), ...(phone ? { phone } : {}) },
      });
    }

    const patient = await prisma.patient.update({
      where: { userId: req.user!.id },
      data: {
        gender,
        bloodGroup,
        dob: dob ? new Date(dob) : undefined,
        allergies,
        chronicConditions,
        address,
        emergencyContact,
        updatedAt: new Date(),
      },
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    });

    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
