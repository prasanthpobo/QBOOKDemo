import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, Building2, Video, Home, Check } from 'lucide-react';
import { format, addDays, startOfDay } from 'date-fns';
import toast from 'react-hot-toast';
import type { Doctor, TimeSlot } from '../../types';
import { doctorApi, appointmentApi } from '../../api/client';
import { useBookingStore } from '../../store/bookingStore';
import { Avatar } from '../../components/ui/Avatar';
import { formatCurrency } from '../../lib/utils';

const STEPS = ['Type', 'Date', 'Time', 'Reason', 'Review', 'Payment', 'Confirm'];

const appointmentTypes = [
  { type: 'CLINIC', label: 'In-Clinic', desc: 'Visit the clinic in person', icon: Building2, color: 'text-blue-500 bg-blue-50 border-blue-200' },
  { type: 'VIDEO', label: 'Video Call', desc: 'Consult via video call', icon: Video, color: 'text-green-500 bg-green-50 border-green-200' },
  { type: 'HOME', label: 'Home Visit', desc: 'Doctor visits your home', icon: Home, color: 'text-purple-500 bg-purple-50 border-purple-200' },
] as const;

const paymentMethods = ['Cash', 'Credit Card', 'UPI', 'Insurance'];

export const BookAppointment = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const navigate = useNavigate();
  const store = useBookingStore();

  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [bookedAppointmentId, setBookedAppointmentId] = useState<string | null>(null);

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => addDays(startOfDay(new Date()), i));

  useEffect(() => {
    if (doctorId) {
      doctorApi.getById(doctorId).then(r => {
        setDoctor(r.data);
        store.setDoctor(r.data);
      });
    }
    return () => store.reset();
  }, [doctorId]); // eslint-disable-line

  const fetchSlots = useCallback(async (date: string) => {
    setSlotsLoading(true);
    try {
      const res = await doctorApi.getSlots(doctorId!, date);
      setSlots(res.data.slots);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (store.selectedDate) fetchSlots(store.selectedDate);
  }, [store.selectedDate, fetchSlots]);

  const handleBook = async () => {
    setBooking(true);
    try {
      const res = await appointmentApi.book({
        doctorId,
        date: store.selectedDate,
        timeSlot: store.selectedSlot,
        type: store.appointmentType,
        reason: store.reason,
        paymentMethod: store.paymentMethod,
      });
      setBookedAppointmentId(res.data.id);
      store.setStep(7);
      toast.success('Appointment booked successfully!');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const morningSlots = slots.filter(s => s.period === 'morning' && s.available);
  const afternoonSlots = slots.filter(s => s.period === 'afternoon' && s.available);
  const eveningSlots = slots.filter(s => s.period === 'evening' && s.available);

  const canProceed = () => {
    switch (store.step) {
      case 1: return !!store.appointmentType;
      case 2: return !!store.selectedDate;
      case 3: return !!store.selectedSlot;
      case 4: return true;
      case 5: return true;
      case 6: return !!store.paymentMethod;
      default: return true;
    }
  };

  if (!doctor) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 pt-12 pb-4 sticky top-0 z-30">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => store.step > 1 ? store.prevStep() : navigate(-1)} className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <ArrowLeft size={18} className="text-gray-700 dark:text-gray-300" />
          </button>
          <div className="flex-1">
            <h1 className="font-bold text-gray-900 dark:text-white">Book Appointment</h1>
            <p className="text-xs text-gray-400">Step {Math.min(store.step, 7)} of 7 — {STEPS[Math.min(store.step, 7) - 1]}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="flex gap-1">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < store.step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
          ))}
        </div>
      </div>

      {/* Doctor mini card */}
      {store.step < 7 && (
        <div className="mx-4 mt-4 card p-3 flex items-center gap-3">
          <Avatar name={doctor.user.name} src={doctor.user.avatar || undefined} size="md" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-gray-900 dark:text-white">{doctor.user.name}</p>
            <p className="text-xs text-primary-500">{doctor.specialty.name}</p>
          </div>
          <p className="font-bold text-gray-900 dark:text-white">{formatCurrency(doctor.consultationFee)}</p>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={store.step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="px-4 py-4"
        >
          {/* Step 1: Type */}
          {store.step === 1 && (
            <div className="space-y-3">
              <h2 className="font-bold text-gray-900 dark:text-white">Choose appointment type</h2>
              {appointmentTypes.map(({ type, label, desc, icon: Icon, color }) => (
                <button
                  key={type}
                  onClick={() => store.setType(type)}
                  className={`w-full card p-4 flex items-center gap-4 border-2 transition-all ${store.appointmentType === type ? 'border-primary-500' : 'border-transparent'}`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${color}`}>
                    <Icon size={22} />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 dark:text-white">{label}</p>
                    <p className="text-sm text-gray-500">{desc}</p>
                  </div>
                  {store.appointmentType === type && <Check size={20} className="ml-auto text-primary-500" />}
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Date */}
          {store.step === 2 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Select date</h2>
              <div className="grid grid-cols-4 gap-2">
                {dates.map(date => {
                  const iso = format(date, 'yyyy-MM-dd');
                  const selected = store.selectedDate === iso;
                  const isToday = format(new Date(), 'yyyy-MM-dd') === iso;
                  return (
                    <button
                      key={iso}
                      onClick={() => { store.setDate(iso); store.setSlot(''); }}
                      className={`p-3 rounded-xl flex flex-col items-center transition-all ${selected ? 'bg-primary-500 text-white' : 'card hover:border-primary-300'}`}
                    >
                      <span className={`text-[10px] font-medium ${selected ? 'text-primary-100' : 'text-gray-400'}`}>
                        {format(date, 'EEE')}
                      </span>
                      <span className={`text-lg font-bold ${selected ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                        {format(date, 'd')}
                      </span>
                      <span className={`text-[10px] ${selected ? 'text-primary-100' : 'text-gray-400'}`}>
                        {isToday ? 'Today' : format(date, 'MMM')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Time */}
          {store.step === 3 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Select time slot</h2>
              {slotsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full" />
                </div>
              ) : slots.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-4xl mb-3">📅</p>
                  <p className="text-gray-500">No slots available for this day</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[
                    { label: '🌅 Morning', slots: morningSlots },
                    { label: '☀️ Afternoon', slots: afternoonSlots },
                    { label: '🌙 Evening', slots: eveningSlots },
                  ].filter(g => g.slots.length > 0).map(group => (
                    <div key={group.label}>
                      <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{group.label}</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {group.slots.map(slot => (
                          <button
                            key={slot.time}
                            onClick={() => store.setSlot(slot.time)}
                            className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${store.selectedSlot === slot.time ? 'bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}
                          >
                            {slot.time.split('-')[0]}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Reason */}
          {store.step === 4 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Reason for visit</h2>
              <textarea
                value={store.reason}
                onChange={(e) => store.setReason(e.target.value)}
                placeholder="Describe your symptoms or reason for the appointment..."
                rows={5}
                className="input-field resize-none"
              />
              <p className="text-xs text-gray-400 mt-2">This helps the doctor prepare for your visit (optional)</p>
            </div>
          )}

          {/* Step 5: Review */}
          {store.step === 5 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Review appointment</h2>
              <div className="card p-4 space-y-4">
                {[
                  { label: 'Doctor', value: doctor.user.name },
                  { label: 'Specialty', value: doctor.specialty.name },
                  { label: 'Type', value: store.appointmentType },
                  { label: 'Date', value: format(new Date(store.selectedDate), 'EEEE, MMM d, yyyy') },
                  { label: 'Time', value: store.selectedSlot },
                  { label: 'Fee', value: formatCurrency(doctor.consultationFee) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900 dark:text-white text-sm">{value}</span>
                  </div>
                ))}
                {store.reason && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Reason</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">{store.reason}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 6: Payment */}
          {store.step === 6 && (
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">Select payment method</h2>
              <div className="space-y-3 mb-4">
                {paymentMethods.map(method => (
                  <button
                    key={method}
                    onClick={() => store.setPaymentMethod(method)}
                    className={`w-full card p-4 flex items-center justify-between border-2 transition-all ${store.paymentMethod === method ? 'border-primary-500' : 'border-transparent'}`}
                  >
                    <span className="font-medium text-gray-900 dark:text-white">{method}</span>
                    {store.paymentMethod === method && <Check size={18} className="text-primary-500" />}
                  </button>
                ))}
              </div>
              <div className="card p-4 bg-primary-50 dark:bg-primary-900/30 border border-primary-100">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-gray-900 dark:text-white">Total Amount</span>
                  <span className="text-primary-600 text-xl">{formatCurrency(doctor.consultationFee)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 7: Confirmation */}
          {store.step === 7 && (
            <div className="text-center py-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="w-24 h-24 bg-secondary-100 dark:bg-secondary-900/30 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <Check size={48} className="text-secondary-500" />
              </motion.div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Appointment Booked!</h2>
              <p className="text-gray-500 mb-6">Your appointment has been successfully confirmed</p>

              {bookedAppointmentId && (
                <div className="card p-4 text-left space-y-3 mb-6">
                  <div className="text-center">
                    <p className="text-xs text-gray-400 mb-1">Appointment ID</p>
                    <p className="font-mono text-sm font-bold text-primary-500">{bookedAppointmentId.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Doctor</span>
                    <span className="font-medium text-gray-900 dark:text-white">{doctor.user.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Date</span>
                    <span className="font-medium text-gray-900 dark:text-white">{format(new Date(store.selectedDate), 'MMM d, yyyy')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Time</span>
                    <span className="font-medium text-gray-900 dark:text-white">{store.selectedSlot}</span>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button onClick={() => navigate('/appointments')} className="flex-1 btn-outline py-3">
                  View Appointments
                </button>
                <button onClick={() => navigate('/home')} className="flex-1 btn-primary py-3">
                  Go Home
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Action */}
      {store.step < 7 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
          {store.step < 6 ? (
            <button
              onClick={store.nextStep}
              disabled={!canProceed()}
              className="w-full btn-primary py-3.5 text-base flex items-center justify-center gap-2 disabled:opacity-50"
            >
              Continue <ChevronRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleBook}
              disabled={booking || !canProceed()}
              className="w-full btn-primary py-3.5 text-base disabled:opacity-50"
            >
              {booking ? 'Booking...' : `Confirm & Pay ${formatCurrency(doctor.consultationFee)}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
