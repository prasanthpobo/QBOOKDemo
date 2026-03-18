import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const generateTokens = (userId: string, role: string, email: string) => {
  const accessToken = jwt.sign(
    { id: userId, role, email },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: '30d' }
  );
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, role = 'PATIENT', gender, bloodGroup, dob } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, phone, role, passwordHash },
    });

    if (role === 'PATIENT') {
      await prisma.patient.create({
        data: {
          userId: user.id,
          gender,
          bloodGroup,
          dob: dob ? new Date(dob) : null,
        },
      });
    }

    const { accessToken, refreshToken } = generateTokens(user.id, user.role, user.email);
    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
      accessToken,
      refreshToken,
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed', details: String(err) });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const { accessToken, refreshToken } = generateTokens(user.id, user.role, user.email);

    let profileData = null;
    if (user.role === 'PATIENT') {
      profileData = await prisma.patient.findUnique({ where: { userId: user.id } });
    } else if (user.role === 'DOCTOR') {
      profileData = await prisma.doctor.findUnique({
        where: { userId: user.id },
        include: { specialty: true },
      });
    }

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, avatar: user.avatar },
      profile: profileData,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: String(err) });
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      res.status(401).json({ error: 'No refresh token' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { id: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });

    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    const tokens = generateTokens(user.id, user.role, user.email);
    res.json(tokens);
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

export const getMe = async (req: Request & { user?: { id: string; role: string } }, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, phone: true, role: true, avatar: true, createdAt: true },
    });

    let profile = null;
    if (user?.role === 'PATIENT') {
      profile = await prisma.patient.findUnique({ where: { userId: user.id } });
    } else if (user?.role === 'DOCTOR') {
      profile = await prisma.doctor.findUnique({
        where: { userId: user.id },
        include: { specialty: true, availability: true },
      });
    }

    res.json({ user, profile });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
};
