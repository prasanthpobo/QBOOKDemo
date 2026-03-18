import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin, FileText, Pill } from 'lucide-react';
import type { Appointment } from '../../types';
import { appointmentApi } from '../../api/client';
import { Avatar } from '../../components/ui/Avatar';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDate, formatCurrency } from '../../lib/utils';

export const AppointmentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      const res = await appointmentApi.getById(id!);
      setAppointment(res.data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetch(); }, [fetch]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  if (!appointment) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Appointment not found</p>
    </div>
  );

  const prescription = appointment.prescription;
  const medicines = prescription?.medicines || [];
  const labTests = prescription?.labTests || [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-8">
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <ArrowLeft size={18} />
          </button>
          <h1 className="font-bold text-lg text-gray-900 dark:text-white">Appointment Details</h1>
          <StatusBadge status={appointment.status} className="ml-auto" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Doctor */}
        <div className="card p-4">
          <div className="flex items-center gap-3">
            <Avatar name={appointment.doctor.user.name} src={appointment.doctor.user.avatar || undefined} size="lg" />
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">{appointment.doctor.user.name}</h2>
              <p className="text-primary-500 text-sm">{appointment.doctor.specialty.name}</p>
              {appointment.doctor.hospital && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin size={10} />{appointment.doctor.hospital}</p>}
            </div>
          </div>
        </div>

        {/* Appointment Info */}
        <div className="card p-4 space-y-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Appointment Info</h3>
          {[
            { icon: Calendar, label: 'Date', value: formatDate(appointment.date) },
            { icon: Clock, label: 'Time', value: appointment.timeSlot },
            { icon: FileText, label: 'Type', value: appointment.type },
            { icon: FileText, label: 'Fee', value: formatCurrency(appointment.fee) },
            { icon: FileText, label: 'Payment', value: `${appointment.paymentStatus}${appointment.paymentMethod ? ` (${appointment.paymentMethod})` : ''}` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 dark:bg-primary-900/30 rounded-lg flex items-center justify-center">
                <Icon size={14} className="text-primary-500" />
              </div>
              <div className="flex-1 flex justify-between">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white">{value}</span>
              </div>
            </div>
          ))}
          {appointment.reason && (
            <div>
              <p className="text-sm text-gray-500 mb-1">Reason</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">{appointment.reason}</p>
            </div>
          )}
        </div>

        {/* Prescription */}
        {prescription && (
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <Pill size={16} className="text-secondary-500" /> Prescription
            </h3>
            {prescription.diagnosis && (
              <div className="mb-3">
                <p className="text-xs text-gray-400 mb-1">Diagnosis</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 bg-secondary-50 dark:bg-secondary-900/20 p-3 rounded-lg">{prescription.diagnosis}</p>
              </div>
            )}
            {medicines.length > 0 && (
              <div className="mb-3">
                <p className="text-xs text-gray-400 mb-2">Medicines</p>
                <div className="space-y-2">
                  {medicines.map((med, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{med.name}</p>
                      <p className="text-xs text-gray-500">{med.dosage} · {med.frequency} · {med.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {labTests.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-2">Lab Tests</p>
                <div className="flex flex-wrap gap-2">
                  {labTests.map((test, i) => (
                    <span key={i} className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs rounded-full">{test}</span>
                  ))}
                </div>
              </div>
            )}
            {prescription.notes && (
              <div className="mt-3">
                <p className="text-xs text-gray-400 mb-1">Notes</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{prescription.notes}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
