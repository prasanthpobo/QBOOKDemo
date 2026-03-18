import { create } from 'zustand';
import type { Doctor } from '../types';

interface BookingState {
  selectedDoctor: Doctor | null;
  appointmentType: 'CLINIC' | 'VIDEO' | 'HOME';
  selectedDate: string;
  selectedSlot: string;
  reason: string;
  paymentMethod: string;
  step: number;
  setDoctor: (doctor: Doctor) => void;
  setType: (type: 'CLINIC' | 'VIDEO' | 'HOME') => void;
  setDate: (date: string) => void;
  setSlot: (slot: string) => void;
  setReason: (reason: string) => void;
  setPaymentMethod: (method: string) => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedDoctor: null,
  appointmentType: 'CLINIC',
  selectedDate: '',
  selectedSlot: '',
  reason: '',
  paymentMethod: '',
  step: 1,

  setDoctor: (doctor) => set({ selectedDoctor: doctor }),
  setType: (type) => set({ appointmentType: type }),
  setDate: (date) => set({ selectedDate: date }),
  setSlot: (slot) => set({ selectedSlot: slot }),
  setReason: (reason) => set({ reason }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  setStep: (step) => set({ step }),
  nextStep: () => set((s) => ({ step: s.step + 1 })),
  prevStep: () => set((s) => ({ step: Math.max(1, s.step - 1) })),
  reset: () => set({ selectedDoctor: null, appointmentType: 'CLINIC', selectedDate: '', selectedSlot: '', reason: '', paymentMethod: '', step: 1 }),
}));
