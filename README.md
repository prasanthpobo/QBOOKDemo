# MediBook - Clinic Appointment Booking System

A full-stack clinic appointment booking system with a patient-facing mobile-first app and an admin dashboard.

## Tech Stack

**Frontend:** React 18 + TypeScript + Tailwind CSS + Vite + Zustand + Framer Motion
**Backend:** Node.js + Express + Prisma + SQLite

## Quick Start

### Backend
```bash
cd backend
npm install
npx prisma migrate dev
npm run seed
npm run dev
```
Server runs on: http://localhost:3001

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs on: http://localhost:5173

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Patient | patient@example.com | password123 |
| Admin | admin@clinic.com | admin123 |
| Doctor | sarah@clinic.com | password123 |

## Features

### Patient App (Mobile-first)
- Login / Registration with role-based routing
- Home screen with specialty icons and top doctors
- Doctor search with filters (specialty, fee, rating)
- Doctor detail page with profile, availability, reviews
- 7-step appointment booking wizard (Type → Date → Time → Reason → Review → Payment → Confirm)
- Appointments dashboard (upcoming / past) with cancel & rate
- Appointment detail with prescription view
- Notifications center
- Profile with dark mode toggle

### Admin Dashboard
- KPI overview cards
- Weekly bar chart + appointment status donut chart
- Doctor management (CRUD + availability)
- Patient management with search
- Appointment management with status updates
- Prescription module
- Revenue reports with charts
- Settings

### Backend API
- JWT Authentication (access + refresh tokens)
- Doctors API with slot generation
- Appointments with conflict prevention
- Prescription management
- Dashboard stats
- Cron-based appointment reminders (logged)
