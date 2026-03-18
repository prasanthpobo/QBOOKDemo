import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Patient, Doctor } from '../types';

interface AuthState {
  user: User | null;
  profile: Patient | Doctor | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, profile: Patient | Doctor | null, accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  updateProfile: (profile: Partial<Patient | Doctor>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (user, profile, accessToken, refreshToken) => {
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ user, profile, accessToken, refreshToken, isAuthenticated: true });
      },

      updateUser: (updates) =>
        set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),

      updateProfile: (updates) =>
        set((state) => ({ profile: state.profile ? { ...state.profile, ...updates } as Patient | Doctor : null })),

      logout: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, profile: null, accessToken: null, refreshToken: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
