import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create specialties
  const specialties = await Promise.all([
    prisma.specialty.upsert({ where: { name: 'General Medicine' }, update: {}, create: { name: 'General Medicine', icon: 'stethoscope', description: 'General health consultations' } }),
    prisma.specialty.upsert({ where: { name: 'Cardiology' }, update: {}, create: { name: 'Cardiology', icon: 'heart', description: 'Heart and cardiovascular system' } }),
    prisma.specialty.upsert({ where: { name: 'Dermatology' }, update: {}, create: { name: 'Dermatology', icon: 'sparkles', description: 'Skin, hair and nail conditions' } }),
    prisma.specialty.upsert({ where: { name: 'Orthopedics' }, update: {}, create: { name: 'Orthopedics', icon: 'bone', description: 'Bones, joints and muscles' } }),
    prisma.specialty.upsert({ where: { name: 'Pediatrics' }, update: {}, create: { name: 'Pediatrics', icon: 'baby', description: 'Children health care' } }),
    prisma.specialty.upsert({ where: { name: 'Dentistry' }, update: {}, create: { name: 'Dentistry', icon: 'tooth', description: 'Dental health and oral care' } }),
    prisma.specialty.upsert({ where: { name: 'ENT' }, update: {}, create: { name: 'ENT', icon: 'ear', description: 'Ear, Nose and Throat' } }),
    prisma.specialty.upsert({ where: { name: 'Neurology' }, update: {}, create: { name: 'Neurology', icon: 'brain', description: 'Brain and nervous system' } }),
  ]);

  const passwordHash = await bcrypt.hash('password123', 10);
  const adminHash = await bcrypt.hash('admin123', 10);

  // Create Admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@clinic.com' },
    update: {},
    create: {
      name: 'Dr. Admin',
      email: 'admin@clinic.com',
      phone: '+1234567890',
      role: 'ADMIN',
      passwordHash: adminHash,
    },
  });

  // Create Doctors
  const doctorData = [
    { name: 'Dr. Sarah Johnson', email: 'sarah@clinic.com', specialty: 'Cardiology', fee: 150, exp: 12, rating: 4.8, bio: 'Renowned cardiologist with 12 years experience in interventional cardiology.', hospital: 'City Heart Hospital', qualifications: ['MBBS', 'MD Cardiology', 'Fellowship in Interventional Cardiology'] },
    { name: 'Dr. Michael Chen', email: 'michael@clinic.com', specialty: 'Dermatology', fee: 120, exp: 8, rating: 4.7, bio: 'Board-certified dermatologist specializing in cosmetic and medical dermatology.', hospital: 'SkinCare Clinic', qualifications: ['MBBS', 'MD Dermatology'] },
    { name: 'Dr. Emily Rodriguez', email: 'emily@clinic.com', specialty: 'Pediatrics', fee: 100, exp: 10, rating: 4.9, bio: 'Compassionate pediatrician dedicated to child health and development.', hospital: 'Children\'s Medical Center', qualifications: ['MBBS', 'MD Pediatrics', 'Fellowship in Neonatology'] },
    { name: 'Dr. James Wilson', email: 'james@clinic.com', specialty: 'Orthopedics', fee: 180, exp: 15, rating: 4.6, bio: 'Expert orthopedic surgeon specializing in sports medicine and joint replacement.', hospital: 'Ortho Plus Clinic', qualifications: ['MBBS', 'MS Orthopedics', 'Fellowship in Sports Medicine'] },
    { name: 'Dr. Priya Patel', email: 'priya@clinic.com', specialty: 'Neurology', fee: 200, exp: 11, rating: 4.8, bio: 'Neurologist specializing in stroke management and epilepsy treatment.', hospital: 'NeuroStar Hospital', qualifications: ['MBBS', 'DM Neurology'] },
    { name: 'Dr. Robert Kim', email: 'robert@clinic.com', specialty: 'General Medicine', fee: 80, exp: 6, rating: 4.5, bio: 'Family physician providing comprehensive primary healthcare services.', hospital: 'Community Health Clinic', qualifications: ['MBBS', 'MD General Medicine'] },
  ];

  for (const doc of doctorData) {
    const specialty = specialties.find(s => s.name === doc.specialty);
    if (!specialty) continue;

    const user = await prisma.user.upsert({
      where: { email: doc.email },
      update: {},
      create: {
        name: doc.name,
        email: doc.email,
        role: 'DOCTOR',
        passwordHash,
        phone: '+1' + Math.floor(2000000000 + Math.random() * 8000000000),
      },
    });

    const doctor = await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialtyId: specialty.id,
        qualifications: JSON.stringify(doc.qualifications),
        experience: doc.exp,
        consultationFee: doc.fee,
        bio: doc.bio,
        hospital: doc.hospital,
        rating: doc.rating,
        totalReviews: Math.floor(50 + Math.random() * 200),
      },
    });

    // Add availability Mon-Sat
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    for (const day of days) {
      await prisma.doctorAvailability.upsert({
        where: { doctorId_dayOfWeek: { doctorId: doctor.id, dayOfWeek: day } },
        update: {},
        create: {
          doctorId: doctor.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          slotDurationMins: 30,
        },
      });
    }
  }

  // Create sample patient
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@example.com' },
    update: {},
    create: {
      name: 'John Patient',
      email: 'patient@example.com',
      phone: '+1987654321',
      role: 'PATIENT',
      passwordHash,
    },
  });

  await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      gender: 'MALE',
      bloodGroup: 'O+',
      allergies: 'Penicillin',
      chronicConditions: 'Hypertension',
    },
  });

  console.log('Seed complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
