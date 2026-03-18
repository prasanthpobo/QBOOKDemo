import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/auth';

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { appointmentId, rating, comment } = req.body;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { patient: true },
    });

    if (!appointment || appointment.patient.userId !== req.user!.id) {
      res.status(403).json({ error: 'Not authorized' });
      return;
    }

    if (appointment.status !== 'COMPLETED') {
      res.status(400).json({ error: 'Can only review completed appointments' });
      return;
    }

    const review = await prisma.review.create({
      data: {
        patientId: req.user!.id,
        doctorId: appointment.doctorId,
        appointmentId,
        rating,
        comment,
      },
    });

    // Update doctor rating
    const doctorReviews = await prisma.review.aggregate({
      where: { doctorId: appointment.doctorId },
      _avg: { rating: true },
      _count: true,
    });

    await prisma.doctor.update({
      where: { id: appointment.doctorId },
      data: {
        rating: doctorReviews._avg.rating || 0,
        totalReviews: doctorReviews._count,
      },
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getSpecialties = async (req: Request, res: Response): Promise<void> => {
  try {
    const specialties = await prisma.specialty.findMany({
      where: { isActive: true },
      include: { _count: { select: { doctors: true } } },
    });
    res.json(specialties);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
