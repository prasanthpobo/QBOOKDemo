import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Star } from 'lucide-react';
import type { Doctor } from '../../types';
import { Avatar } from '../ui/Avatar';
import { formatCurrency } from '../../lib/utils';

interface DoctorCardProps {
  doctor: Doctor;
  horizontal?: boolean;
}

export const DoctorCard = ({ doctor, horizontal }: DoctorCardProps) => {
  const navigate = useNavigate();
  const qualifications = typeof doctor.qualifications === 'string'
    ? JSON.parse(doctor.qualifications || '[]')
    : doctor.qualifications || [];

  if (horizontal) {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={() => navigate(`/doctors/${doctor.id}`)}
        className="card p-4 flex-shrink-0 w-48 cursor-pointer"
      >
        <Avatar name={doctor.user.name} src={doctor.user.avatar || undefined} size="lg" className="mb-3" />
        <h3 className="font-semibold text-sm text-gray-900 dark:text-white truncate">{doctor.user.name}</h3>
        <p className="text-xs text-primary-500 mb-1">{doctor.specialty.name}</p>
        <div className="flex items-center gap-1">
          <Star size={12} className="text-yellow-400 fill-yellow-400" />
          <span className="text-xs text-gray-600 dark:text-gray-400">{doctor.rating.toFixed(1)}</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(`/doctors/${doctor.id}`)}
      className="card p-4 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-3">
        <Avatar name={doctor.user.name} src={doctor.user.avatar || undefined} size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-white truncate">{doctor.user.name}</h3>
          <p className="text-sm text-primary-500">{doctor.specialty.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{qualifications.slice(0, 2).join(', ')}</p>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Star size={14} className="text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-medium">{doctor.rating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">({doctor.totalReviews})</span>
            </div>
            <div className="flex items-center gap-1 text-gray-400">
              <Clock size={12} />
              <span className="text-xs">{doctor.experience}yr exp</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(doctor.consultationFee)}</p>
          <p className="text-xs text-gray-400">per visit</p>
        </div>
      </div>
      {doctor.hospital && (
        <div className="flex items-center gap-1 mt-3 text-gray-500 dark:text-gray-400">
          <MapPin size={12} />
          <span className="text-xs truncate">{doctor.hospital}</span>
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/doctors/${doctor.id}`); }}
          className="flex-1 py-2 border border-primary-500 text-primary-600 text-sm font-medium rounded-xl hover:bg-primary-50 transition-colors"
        >
          View Profile
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/book/${doctor.id}`); }}
          className="flex-1 py-2 bg-primary-500 text-white text-sm font-medium rounded-xl hover:bg-primary-600 transition-colors"
        >
          Book Now
        </button>
      </div>
    </motion.div>
  );
};
