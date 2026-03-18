import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { startOfDay, endOfDay } from '../utils/dateUtils';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date();
    const todayStart = startOfDay(today);
    const todayEnd = endOfDay(today);

    const [
      totalAppointmentsToday,
      newPatientsToday,
      pendingConfirmations,
      totalDoctors,
      totalPatients,
      statusBreakdown,
      weeklyData,
      revenueToday,
    ] = await Promise.all([
      prisma.appointment.count({ where: { date: { gte: todayStart, lte: todayEnd } } }),
      prisma.patient.count({ where: { createdAt: { gte: todayStart, lte: todayEnd } } }),
      prisma.appointment.count({ where: { status: 'PENDING' } }),
      prisma.doctor.count({ where: { isActive: true } }),
      prisma.patient.count(),
      prisma.appointment.groupBy({ by: ['status'], _count: true }),
      // Last 7 days
      Promise.all(Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const start = startOfDay(d);
        const end = endOfDay(d);
        return prisma.appointment.count({ where: { date: { gte: start, lte: end } } })
          .then(count => ({ date: start.toISOString().split('T')[0], count }));
      })),
      prisma.appointment.aggregate({
        where: { date: { gte: todayStart, lte: todayEnd }, paymentStatus: 'PAID' },
        _sum: { fee: true },
      }),
    ]);

    res.json({
      totalAppointmentsToday,
      newPatientsToday,
      pendingConfirmations,
      totalDoctors,
      totalPatients,
      revenueToday: revenueToday._sum.fee || 0,
      appointmentsByStatus: statusBreakdown.reduce((acc: Record<string, number>, s) => {
        acc[s.status] = s._count;
        return acc;
      }, {}),
      weeklyAppointments: weeklyData,
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getRecentActivity = async (req: Request, res: Response): Promise<void> => {
  try {
    const appointments = await prisma.appointment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        doctor: { include: { user: { select: { name: true } } } },
        patient: { include: { user: { select: { name: true } } } },
      },
    });

    const activity = appointments.map(a => ({
      id: a.id,
      type: 'APPOINTMENT',
      description: `${a.patient.user.name} booked an appointment with ${a.doctor.user.name}`,
      status: a.status,
      createdAt: a.createdAt,
    }));

    res.json(activity);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};

export const getRevenueReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { period = 'monthly' } = req.query;

    const days = period === 'daily' ? 7 : period === 'weekly' ? 4 * 7 : 30;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = startOfDay(d);
      const end = endOfDay(d);

      const result = await prisma.appointment.aggregate({
        where: { date: { gte: start, lte: end }, paymentStatus: 'PAID' },
        _sum: { fee: true },
        _count: true,
      });

      data.push({
        date: start.toISOString().split('T')[0],
        revenue: result._sum.fee || 0,
        appointments: result._count,
      });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
