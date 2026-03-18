export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN' | 'RECEPTIONIST';
  avatar?: string;
}

export interface Patient {
  id: string;
  userId: string;
  user: User;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  allergies?: string;
  chronicConditions?: string;
  address?: string;
  emergencyContact?: string;
}

export interface Specialty {
  id: string;
  name: string;
  icon?: string;
  description?: string;
  isActive: boolean;
}

export interface DoctorAvailability {
  id: string;
  doctorId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMins: number;
  isActive: boolean;
}

export interface Doctor {
  id: string;
  userId: string;
  user: User;
  specialtyId: string;
  specialty: Specialty;
  qualifications?: string | string[];
  experience: number;
  consultationFee: number;
  bio?: string;
  hospital?: string;
  rating: number;
  totalReviews: number;
  isActive: boolean;
  availability: DoctorAvailability[];
}

export interface TimeSlot {
  time: string;
  label: string;
  available: boolean;
  period: 'morning' | 'afternoon' | 'evening';
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctor: Doctor;
  patient: Patient;
  date: string;
  timeSlot: string;
  type: 'CLINIC' | 'VIDEO' | 'HOME';
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  reason?: string;
  notes?: string;
  fee: number;
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  paymentMethod?: string;
  createdAt: string;
  prescription?: Prescription;
  review?: Review;
}

export interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  diagnosis?: string;
  medicines: Medicine[];
  labTests: string[];
  notes?: string;
  createdAt: string;
  doctor: Doctor;
}

export interface Review {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  patient: User;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalAppointmentsToday: number;
  newPatientsToday: number;
  pendingConfirmations: number;
  totalDoctors: number;
  totalPatients: number;
  revenueToday: number;
  appointmentsByStatus: Record<string, number>;
  weeklyAppointments: { date: string; count: number }[];
}

export interface BookingForm {
  doctorId: string;
  date: string;
  timeSlot: string;
  type: 'CLINIC' | 'VIDEO' | 'HOME';
  reason: string;
  paymentMethod: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}
