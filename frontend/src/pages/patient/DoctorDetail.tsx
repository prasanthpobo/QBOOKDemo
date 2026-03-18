import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, Award, Heart } from 'lucide-react';
import type { Doctor, Review } from '../../types';
import { doctorApi } from '../../api/client';
import { Avatar } from '../../components/ui/Avatar';
import { StarRating } from '../../components/ui/StarRating';
import { formatCurrency } from '../../lib/utils';

export const DoctorDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState<Doctor & { reviews?: Review[] } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<'about' | 'reviews'>('about');

  const fetchDoctor = useCallback(async () => {
    try {
      const res = await doctorApi.getById(id!);
      setDoctor(res.data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDoctor(); }, [fetchDoctor]);

  const qualifications: string[] = doctor?.qualifications
    ? (typeof doctor.qualifications === 'string' ? JSON.parse(doctor.qualifications) : doctor.qualifications)
    : [];

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const dayLabels: Record<string, string> = { MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu', FRIDAY: 'Fri', SATURDAY: 'Sat', SUNDAY: 'Sun' };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 animate-pulse">
        <div className="h-64 bg-gray-200 dark:bg-gray-700" />
        <div className="px-4 space-y-3 mt-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-40" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32" />
        </div>
      </div>
    );
  }

  if (!doctor) return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <p className="text-gray-500">Doctor not found</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 px-4 pt-12 pb-6 relative">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate(-1)} className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <ArrowLeft size={18} className="text-white" />
          </button>
          <button onClick={() => setSaved(!saved)} className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Heart size={18} className={saved ? 'text-red-400 fill-red-400' : 'text-white'} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <Avatar name={doctor.user.name} src={doctor.user.avatar || undefined} size="xl" className="border-4 border-white shadow-lg" />
          <div className="text-white">
            <h1 className="text-xl font-bold">{doctor.user.name}</h1>
            <p className="text-primary-100">{doctor.specialty.name}</p>
            {doctor.hospital && (
              <div className="flex items-center gap-1 mt-1">
                <MapPin size={12} className="text-primary-200" />
                <p className="text-primary-100 text-xs">{doctor.hospital}</p>
              </div>
            )}
            <div className="mt-2">
              <StarRating rating={doctor.rating} size={14} showCount count={doctor.totalReviews} />
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mt-5">
          {[
            { label: 'Experience', value: `${doctor.experience}yr` },
            { label: 'Patients', value: `${doctor.totalReviews * 3}+` },
            { label: 'Reviews', value: `${doctor.totalReviews}` },
          ].map(stat => (
            <div key={stat.label} className="flex-1 bg-white/20 rounded-xl p-3 text-center text-white">
              <p className="font-bold text-lg">{stat.value}</p>
              <p className="text-xs text-primary-100">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4">
        {/* Tabs */}
        <div className="flex gap-2 mb-4 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
          {['about', 'reviews'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow' : 'text-gray-500 dark:text-gray-400'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'about' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {doctor.bio && (
              <div className="card p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">About</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {qualifications.length > 0 && (
              <div className="card p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Award size={16} className="text-primary-500" /> Qualifications
                </h3>
                <div className="space-y-2">
                  {qualifications.map((q, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary-500 rounded-full" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Availability */}
            {doctor.availability.length > 0 && (
              <div className="card p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                  <Clock size={16} className="text-primary-500" /> Available Days
                </h3>
                <div className="flex gap-2 flex-wrap">
                  {days.map(day => {
                    const avail = doctor.availability.find(a => a.dayOfWeek === day);
                    return (
                      <div
                        key={day}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium ${avail?.isActive ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border border-primary-200' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}
                      >
                        {dayLabels[day]}
                        {avail?.isActive && (
                          <div className="text-[10px] mt-0.5 opacity-70">{avail.startTime}-{avail.endTime}</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'reviews' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            {doctor.reviews && doctor.reviews.length > 0 ? (
              doctor.reviews.map(review => (
                <div key={review.id} className="card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Avatar name={review.patient.name} size="sm" />
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{review.patient.name}</p>
                      <StarRating rating={review.rating} size={12} />
                    </div>
                    <span className="ml-auto text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString()}</span>
                  </div>
                  {review.comment && <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>}
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">⭐</p>
                <p className="text-gray-500">No reviews yet</p>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Book Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400">Consultation fee</p>
            <p className="font-bold text-xl text-gray-900 dark:text-white">{formatCurrency(doctor.consultationFee)}</p>
          </div>
          <button
            onClick={() => navigate(`/book/${doctor.id}`)}
            className="btn-primary px-8 py-3 text-base"
          >
            Book Appointment
          </button>
        </div>
      </div>
    </div>
  );
};
