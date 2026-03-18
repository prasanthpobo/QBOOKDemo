import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { addMinutes, format, parse, startOfDay, endOfDay } from '../utils/dateUtils';

export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const { specialty, gender, minFee, maxFee, minRating, search, page = '1', limit = '10', isActive } = req.query;

    const where: Record<string, unknown> = {};

    if (specialty) {
      where.specialty = { name: { contains: specialty as string } };
    }
    if (minFee || maxFee) {
      where.consultationFee = {
        ...(minFee ? { gte: parseFloat(minFee as string) } : {}),
        ...(maxFee ? { lte: parseFloat(maxFee as string) } : {}),
      };
    }
    if (minRating) {
      where.rating = { gte: parseFloat(minRating as string) };
    }
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    } else {
      where.isActive = true;
    }

    if (search || gender) {
      where.user = {
        ...(search ? { name: { contains: search as string } } : {}),
        ...(gender ? { } : {}),
      };
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const [doctors, total] = await Promise.all([
      prisma.doctor.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
          specialty: true,
          availability: { where: { isActive: true } },
        },
        orderBy: { rating: 'desc' },
        skip,
        take: parseInt(limit as string),
      }),
      prisma.doctor.count({ where }),
    ]);

    res.json({
      doctors,
      pagination: { total, page: parseInt(page as string), limit: parseInt(limit as string), pages: Math.ceil(total / parseInt(limit as string)) },
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getDoctorById = async (req: Request, res: Response): Promise<void> => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
        specialty: true,
        availability: { where: { isActive: true } },
        reviews: {
          include: { patient: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!doctor) {
      res.status(404).json({ error: 'Doctor not found' });
      return;
    }

    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getDoctorSlots = async (req: Request, res: Response): Promise<void> => {
  try {
    const { date } = req.query;
    if (!date) {
      res.status(400).json({ error: 'Date is required' });
      return;
    }

    const targetDate = new Date(date as string);
    const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const dayOfWeek = dayNames[targetDate.getDay()];

    const availability = await prisma.doctorAvailability.findUnique({
      where: { doctorId_dayOfWeek: { doctorId: req.params.id, dayOfWeek } },
    });

    if (!availability || !availability.isActive) {
      res.json({ slots: [], available: false });
      return;
    }

    // Generate time slots
    const slots: { time: string; label: string; available: boolean; period: string }[] = [];
    const start = parse(availability.startTime);
    const end = parse(availability.endTime);
    let current = start;

    while (current + availability.slotDurationMins * 60000 <= end) {
      const slotStart = format(current);
      const slotEnd = format(current + availability.slotDurationMins * 60000);
      const slotLabel = `${slotStart}-${slotEnd}`;

      const hour = new Date(current).getHours();
      const period = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

      slots.push({ time: slotLabel, label: slotLabel, available: true, period });
      current = addMinutes(current, availability.slotDurationMins);
    }

    // Mark booked slots
    const bookedAppointments = await prisma.appointment.findMany({
      where: {
        doctorId: req.params.id,
        date: { gte: startOfDay(targetDate), lte: endOfDay(targetDate) },
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      },
      select: { timeSlot: true },
    });

    const bookedSlots = new Set(bookedAppointments.map(a => a.timeSlot));
    slots.forEach(slot => {
      if (bookedSlots.has(slot.time)) slot.available = false;
    });

    res.json({ slots, dayOfWeek, availability });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const createDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, specialtyId, qualifications, experience, consultationFee, bio, hospital, availability } = req.body;

    const doctor = await prisma.doctor.create({
      data: {
        userId,
        specialtyId,
        qualifications: qualifications ? JSON.stringify(qualifications) : null,
        experience,
        consultationFee,
        bio,
        hospital,
      },
    });

    if (availability && Array.isArray(availability)) {
      await prisma.doctorAvailability.createMany({
        data: availability.map((a: { dayOfWeek: string; startTime: string; endTime: string; slotDurationMins?: number }) => ({
          doctorId: doctor.id,
          dayOfWeek: a.dayOfWeek,
          startTime: a.startTime,
          endTime: a.endTime,
          slotDurationMins: a.slotDurationMins || 30,
        })),
      });
    }

    res.status(201).json(doctor);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const updateDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { qualifications, availability, ...rest } = req.body;

    const doctor = await prisma.doctor.update({
      where: { id: req.params.id },
      data: {
        ...rest,
        qualifications: qualifications ? JSON.stringify(qualifications) : undefined,
        updatedAt: new Date(),
      },
    });

    if (availability && Array.isArray(availability)) {
      for (const a of availability) {
        await prisma.doctorAvailability.upsert({
          where: { doctorId_dayOfWeek: { doctorId: doctor.id, dayOfWeek: a.dayOfWeek } },
          update: { startTime: a.startTime, endTime: a.endTime, slotDurationMins: a.slotDurationMins || 30, isActive: a.isActive ?? true },
          create: { doctorId: doctor.id, dayOfWeek: a.dayOfWeek, startTime: a.startTime, endTime: a.endTime, slotDurationMins: a.slotDurationMins || 30 },
        });
      }
    }

    res.json(doctor);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const deleteDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.doctor.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ message: 'Doctor deactivated' });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
