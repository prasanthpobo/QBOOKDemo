import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { prescriptionApi, appointmentApi } from '../../api/client';
import type { Appointment } from '../../types';
import { formatDate } from '../../lib/utils';

interface Medicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface PrescriptionData {
  id: string;
  appointmentId: string;
  diagnosis?: string;
  medicines: Medicine[];
  labTests: string[];
  notes?: string;
  createdAt: string;
  doctor: { user: { name: string } };
  appointment: { patient: { user: { name: string } }; date: string };
}

export const AdminPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState<PrescriptionData[]>([]);
  const [completedAppointments, setCompletedAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    appointmentId: '',
    diagnosis: '',
    notes: '',
    medicines: [{ name: '', dosage: '', frequency: '', duration: '' }] as Medicine[],
    labTests: '',
  });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [presRes, apptRes] = await Promise.all([
        prescriptionApi.getAll(),
        appointmentApi.getAll({ status: 'COMPLETED' }),
      ]);
      setPrescriptions(presRes.data);
      setCompletedAppointments(apptRes.data.appointments.filter((a: Appointment) => !a.prescription));
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const addMedicine = () => setForm(f => ({ ...f, medicines: [...f.medicines, { name: '', dosage: '', frequency: '', duration: '' }] }));
  const removeMedicine = (i: number) => setForm(f => ({ ...f, medicines: f.medicines.filter((_, idx) => idx !== i) }));
  const updateMedicine = (i: number, field: keyof Medicine, val: string) =>
    setForm(f => ({ ...f, medicines: f.medicines.map((m, idx) => idx === i ? { ...m, [field]: val } : m) }));

  const handleCreate = async () => {
    setSaving(true);
    try {
      await prescriptionApi.create({
        appointmentId: form.appointmentId,
        diagnosis: form.diagnosis,
        notes: form.notes,
        medicines: form.medicines.filter(m => m.name),
        labTests: form.labTests.split(',').map(t => t.trim()).filter(Boolean),
      });
      toast.success('Prescription created!');
      setShowForm(false);
      setForm({ appointmentId: '', diagnosis: '', notes: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '' }], labTests: '' });
      fetch();
    } catch {
      toast.error('Failed to create prescription');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Prescriptions</h1>
          <p className="text-gray-500 text-sm mt-1">{prescriptions.length} prescriptions</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Prescription
        </button>
      </div>

      <div className="grid gap-4">
        {loading ? (
          Array(3).fill(null).map((_, i) => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-3" />
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded w-full mb-2" />
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded w-3/4" />
            </div>
          ))
        ) : prescriptions.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-4xl mb-3">💊</p>
            <p className="text-gray-500">No prescriptions yet</p>
          </div>
        ) : (
          prescriptions.map(pres => (
            <div key={pres.id} className="card p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{pres.appointment.patient.user.name}</p>
                  <p className="text-sm text-primary-500">Dr. {pres.doctor.user.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(pres.appointment.date)}</p>
                </div>
                <span className="text-xs text-gray-400">{new Date(pres.createdAt).toLocaleDateString()}</span>
              </div>
              {pres.diagnosis && <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg"><strong>Diagnosis:</strong> {pres.diagnosis}</p>}
              {pres.medicines.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Medicines</p>
                  <div className="space-y-1">
                    {pres.medicines.map((m, i) => (
                      <div key={i} className="text-sm text-gray-700 dark:text-gray-300 flex gap-2">
                        <span className="font-medium">{m.name}</span>
                        <span className="text-gray-400">· {m.dosage} · {m.frequency} · {m.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {pres.labTests.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {pres.labTests.map((t, i) => (
                    <span key={i} className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 text-xs rounded-full">{t}</span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Create Prescription Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-lg w-full my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-xl text-gray-900 dark:text-white">New Prescription</h3>
                <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
              </div>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Appointment</label>
                  <select value={form.appointmentId} onChange={e => setForm(f => ({ ...f, appointmentId: e.target.value }))} className="input-field">
                    <option value="">Select completed appointment</option>
                    {completedAppointments.map(a => (
                      <option key={a.id} value={a.id}>{a.patient.user.name} - {formatDate(a.date)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Diagnosis</label>
                  <textarea value={form.diagnosis} onChange={e => setForm(f => ({ ...f, diagnosis: e.target.value }))} rows={2} className="input-field resize-none" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-medium text-gray-500">Medicines</label>
                    <button onClick={addMedicine} className="text-xs text-primary-500 flex items-center gap-1"><Plus size={12} /> Add</button>
                  </div>
                  {form.medicines.map((med, i) => (
                    <div key={i} className="grid grid-cols-2 gap-2 mb-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <input value={med.name} onChange={e => updateMedicine(i, 'name', e.target.value)} placeholder="Medicine name" className="input-field text-sm" />
                      <input value={med.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} placeholder="Dosage" className="input-field text-sm" />
                      <input value={med.frequency} onChange={e => updateMedicine(i, 'frequency', e.target.value)} placeholder="Frequency" className="input-field text-sm" />
                      <div className="flex gap-1">
                        <input value={med.duration} onChange={e => updateMedicine(i, 'duration', e.target.value)} placeholder="Duration" className="input-field text-sm flex-1" />
                        {i > 0 && <button onClick={() => removeMedicine(i)} className="text-red-400 hover:text-red-600"><X size={16} /></button>}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Lab Tests (comma-separated)</label>
                  <input value={form.labTests} onChange={e => setForm(f => ({ ...f, labTests: e.target.value }))} placeholder="CBC, Blood Sugar, ECG" className="input-field" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} className="input-field resize-none" />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-700 dark:text-gray-300">Cancel</button>
                <button onClick={handleCreate} disabled={saving || !form.appointmentId} className="flex-1 btn-primary py-2.5 disabled:opacity-50">{saving ? 'Saving...' : 'Save Prescription'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
