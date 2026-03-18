import { Router } from 'express';
import { getSpecialties } from '../controllers/review.controller';
import { authenticate, authorize } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { Request, Response } from 'express';

const router = Router();

router.get('/', getSpecialties);

router.post('/', authenticate, authorize('ADMIN'), async (req: Request, res: Response) => {
  try {
    const { name, icon, description } = req.body;
    const specialty = await prisma.specialty.create({ data: { name, icon, description } });
    res.status(201).json(specialty);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.put('/:id', authenticate, authorize('ADMIN'), async (req: Request, res: Response) => {
  try {
    const specialty = await prisma.specialty.update({ where: { id: req.params.id }, data: req.body });
    res.json(specialty);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

router.delete('/:id', authenticate, authorize('ADMIN'), async (req: Request, res: Response) => {
  try {
    await prisma.specialty.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ message: 'Specialty deactivated' });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

export default router;
