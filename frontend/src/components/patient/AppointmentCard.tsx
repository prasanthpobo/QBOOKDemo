import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video, Home, Building2 } from 'lucide-react';
import type { Appointment } from '../../types';
import { Avatar } from '../ui/Avatar';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDate } from '../../lib/utils';

const typeIcons = {
  CLINIC: <Building2 size={14} />,
  VIDEO: <Video size={14} />,
  HOME: <Home size={14} />,
};

const typeLabels = {
  CLINIC: 'In-Clinic',
  VIDEO: 'Video Call',
  HOME: 'Home Visit',
};

interface AppointmentCardProps {
  appointment: Appointment;
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
  onRate?: (appointment: Appointment) => void;
}

export const AppointmentCard = ({ appointment, onCancel, onReschedule, onRate }: AppointmentCardProps) => {
  const navigate = useNavigate();
  const isPast = ['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(appointment.status);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4"
    >
      <div className="flex items-start gap-3">
        <Avatar name={appointment.doctor.user.name} src={appointment.doctor.user.avatar || undefined} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{appointment.doctor.user.name}</h3>
              <p className="text-xs text-primary-500">{appointment.doctor.specialty.name}</p>
            </div>
            <StatusBadge status={appointment.status} />
          </div>

          <div className="mt-2 space-y-1">
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Calendar size={13} />
              <span className="text-xs">{formatDate(appointment.date)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              <Clock size={13} />
              <span className="text-xs">{appointment.timeSlot}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
              {typeIcons[appointment.type]}
              <span className="text-xs">{typeLabels[appointment.type]}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          onClick={() => navigate(`/appointments/${appointment.id}`)}
          className="flex-1 py-2 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          View Details
        </button>
        {!isPast && onCancel && (
          <button
            onClick={() => onCancel(appointment.id)}
            className="flex-1 py-2 border border-red-200 text-red-600 text-xs font-medium rounded-xl hover:bg-red-50 transition-colors"
          >
            Cancel
          </button>
        )}
        {!isPast && onReschedule && (
          <button
            onClick={() => onReschedule(appointment.id)}
            className="flex-1 py-2 bg-primary-500 text-white text-xs font-medium rounded-xl hover:bg-primary-600 transition-colors"
          >
            Reschedule
          </button>
        )}
        {appointment.status === 'COMPLETED' && !appointment.review && onRate && (
          <button
            onClick={() => onRate(appointment)}
            className="flex-1 py-2 bg-yellow-500 text-white text-xs font-medium rounded-xl hover:bg-yellow-600 transition-colors"
          >
            Rate Doctor
          </button>
        )}
      </div>
    </motion.div>
  );
};
