import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Appointment } from '../../types';
import { appointmentApi, reviewApi } from '../../api/client';
import { BottomNav } from '../../components/patient/BottomNav';
import { AppointmentCard } from '../../components/patient/AppointmentCard';
import { AppointmentCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';

export const Appointments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [ratingModal, setRatingModal] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const navigate = useNavigate();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await appointmentApi.getAll();
      setAppointments(res.data.appointments);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const upcoming = appointments.filter(a => !['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(a.status));
  const past = appointments.filter(a => ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(a.status));
  const displayed = tab === 'upcoming' ? upcoming : past;

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentApi.cancel(id);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch {
      toast.error('Failed to cancel appointment');
    }
  };

  const handleRate = async () => {
    if (!ratingModal) return;
    try {
      await reviewApi.create({ appointmentId: ratingModal.id, rating, comment });
      toast.success('Review submitted!');
      setRatingModal(null);
      fetchAppointments();
    } catch {
      toast.error('Failed to submit review');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 pt-12 pb-4 sticky top-0 z-30">
        <h1 className="font-bold text-xl text-gray-900 dark:text-white mb-4">My Appointments</h1>
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          {(['upcoming', 'past'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow' : 'text-gray-500 dark:text-gray-400'}`}
            >
              {t} ({t === 'upcoming' ? upcoming.length : past.length})
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {loading
          ? Array(3).fill(null).map((_, i) => <AppointmentCardSkeleton key={i} />)
          : displayed.length === 0
            ? <EmptyState
                icon={tab === 'upcoming' ? '📅' : '📋'}
                title={tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
                description={tab === 'upcoming' ? 'Book an appointment with a doctor to get started' : 'Your past appointments will appear here'}
                action={tab === 'upcoming' ? (
                  <button onClick={() => navigate('/doctors')} className="btn-primary px-6 py-2.5">
                    Find a Doctor
                  </button>
                ) : undefined}
              />
            : displayed.map(appt => (
                <AppointmentCard
                  key={appt.id}
                  appointment={appt}
                  onCancel={tab === 'upcoming' ? handleCancel : undefined}
                  onReschedule={tab === 'upcoming' ? (id) => navigate(`/book/${appt.doctorId}`) : undefined}
                  onRate={tab === 'past' ? (a) => { setRatingModal(a); setRating(5); setComment(''); } : undefined}
                />
              ))
        }
      </div>

      {/* Rating Modal */}
      <AnimatePresence>
        {ratingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end"
            onClick={(e) => e.target === e.currentTarget && setRatingModal(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white dark:bg-gray-900 rounded-t-3xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Rate Doctor</h3>
                <button onClick={() => setRatingModal(null)}><X size={20} className="text-gray-500" /></button>
              </div>
              <p className="text-gray-500 text-sm mb-4">Rate your experience with {ratingModal.doctor.user.name}</p>

              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setRating(s)}>
                    <Star size={36} className={s <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  </button>
                ))}
              </div>

              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Write your review (optional)"
                rows={3}
                className="input-field resize-none mb-4"
              />

              <button onClick={handleRate} className="w-full btn-primary py-3">Submit Review</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
};
