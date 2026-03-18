import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Bell, ChevronRight } from 'lucide-react';
import type { Doctor, Specialty } from '../../types';
import { doctorApi, specialtyApi } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { BottomNav } from '../../components/patient/BottomNav';
import { DoctorCard } from '../../components/patient/DoctorCard';
import { DoctorCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { SPECIALTY_ICONS } from '../../lib/utils';

export const Home = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [doctorsRes, specialtiesRes] = await Promise.all([
        doctorApi.getAll({ limit: 6 }),
        specialtyApi.getAll(),
      ]);
      setDoctors(doctorsRes.data.doctors);
      setSpecialties(specialtiesRes.data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) navigate(`/doctors?search=${encodeURIComponent(search)}`);
    else navigate('/doctors');
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 px-4 pt-12 pb-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white translate-y-10 -translate-x-10" />
        </div>
        <div className="relative flex items-start justify-between mb-6">
          <div>
            <p className="text-primary-100 text-sm">{greeting()},</p>
            <h1 className="text-white font-bold text-2xl">{user?.name?.split(' ')[0] || 'Guest'} 👋</h1>
            <p className="text-primary-100 text-sm mt-0.5">Find your doctor and book an appointment</p>
          </div>
          <button onClick={() => navigate('/notifications')} className="relative w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <Bell size={20} className="text-white" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full" />
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor, specialty..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </form>
      </div>

      <div className="px-4 -mt-4">
        {/* Specialties */}
        <div className="card p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900 dark:text-white">Specialties</h2>
            <button onClick={() => navigate('/doctors')} className="flex items-center gap-1 text-primary-500 text-sm">
              See all <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {(loading ? Array(8).fill(null) : specialties.slice(0, 8)).map((spec, i) => (
              <motion.button
                key={spec?.id || i}
                whileTap={{ scale: 0.95 }}
                onClick={() => spec && navigate(`/doctors?specialty=${spec.name}`)}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center text-2xl">
                  {spec ? (SPECIALTY_ICONS[spec.name] || '🏥') : <div className="w-7 h-7 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />}
                </div>
                <span className="text-[10px] text-gray-600 dark:text-gray-400 text-center leading-tight">
                  {spec?.name || ''}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Top Doctors */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900 dark:text-white">Top Rated Doctors</h2>
            <button onClick={() => navigate('/doctors')} className="flex items-center gap-1 text-primary-500 text-sm">
              See all <ChevronRight size={16} />
            </button>
          </div>
          {/* Horizontal scroll */}
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {loading
              ? Array(4).fill(null).map((_, i) => <DoctorCardSkeleton key={i} />)
              : doctors.slice(0, 6).map((doc) => (
                <DoctorCard key={doc.id} doctor={doc} horizontal />
              ))
            }
          </div>
        </div>

        {/* Available Doctors */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-900 dark:text-white">Available Doctors</h2>
            <button onClick={() => navigate('/doctors')} className="flex items-center gap-1 text-primary-500 text-sm">
              See all <ChevronRight size={16} />
            </button>
          </div>
          <div className="space-y-3">
            {loading
              ? Array(3).fill(null).map((_, i) => <DoctorCardSkeleton key={i} />)
              : doctors.slice(0, 3).map((doc) => <DoctorCard key={doc.id} doctor={doc} />)
            }
          </div>
        </div>

        {/* Health Tip Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-secondary-500 to-secondary-600 rounded-2xl p-4 mb-4 text-white"
        >
          <p className="text-xs font-medium opacity-80 mb-1">💡 Health Tip of the Day</p>
          <p className="font-semibold text-sm">Drink at least 8 glasses of water daily to stay hydrated and improve your overall health.</p>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};
