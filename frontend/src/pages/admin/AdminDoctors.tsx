import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Doctor, Specialty } from '../../types';
import { doctorApi, specialtyApi, authApi } from '../../api/client';
import { Avatar } from '../../components/ui/Avatar';
import { StarRating } from '../../components/ui/StarRating';
import { formatCurrency } from '../../lib/utils';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export const AdminDoctors = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: 'doctor123',
    specialtyId: '', experience: '', consultationFee: '', bio: '', hospital: '',
    qualifications: '',
    days: [] as string[],
    startTime: '09:00', endTime: '17:00',
  });

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const [doctorsRes, specialtiesRes] = await Promise.all([
        doctorApi.getAll({ limit: 50, isActive: 'true' }),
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

  useEffect(() => { fetch(); }, [fetch]);

  const filtered = doctors.filter(d =>
    !search || d.user.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async () => {
    setSaving(true);
    try {
      // Register user first
      const userRes = await authApi.register({
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, role: 'DOCTOR',
      });
      const userId = userRes.data.user.id;

      // Create doctor profile
      await doctorApi.create({
        userId,
        specialtyId: form.specialtyId,
        experience: parseInt(form.experience) || 0,
        consultationFee: parseFloat(form.consultationFee) || 0,
        bio: form.bio, hospital: form.hospital,
        qualifications: form.qualifications.split(',').map(q => q.trim()).filter(Boolean),
        availability: form.days.map(day => ({
          dayOfWeek: day, startTime: form.startTime, endTime: form.endTime,
        })),
      });

      toast.success('Doctor created successfully!');
      setShowForm(false);
      fetch();
      setForm({ name: '', email: '', phone: '', password: 'doctor123', specialtyId: '', experience: '', consultationFee: '', bio: '', hospital: '', qualifications: '', days: [], startTime: '09:00', endTime: '17:00' });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || 'Failed to create doctor');
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (day: string) => {
    setForm(f => ({ ...f, days: f.days.includes(day) ? f.days.filter(d => d !== day) : [...f.days, day] }));
  };

  const toggleActive = async (doctor: Doctor) => {
    try {
      await doctorApi.update(doctor.id, { isActive: !doctor.isActive });
      toast.success(`Doctor ${doctor.isActive ? 'deactivated' : 'activated'}`);
      fetch();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Doctors</h1>
          <p className="text-gray-500 text-sm mt-1">{doctors.length} registered doctors</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              {['Doctor', 'Specialty', 'Experience', 'Fee', 'Rating', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {loading ? (
              Array(5).fill(null).map((_, i) => (
                <tr key={i}>{Array(7).fill(null).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" /></td>)}</tr>
              ))
            ) : filtered.map(doc => (
              <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={doc.user.name} src={doc.user.avatar || undefined} size="md" />
                    <div>
                      <p className="font-medium text-sm text-gray-900 dark:text-white">{doc.user.name}</p>
                      <p className="text-xs text-gray-400">{doc.hospital || doc.user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="text-sm text-primary-500 font-medium">{doc.specialty.name}</span></td>
                <td className="px-4 py-3"><span className="text-sm text-gray-700 dark:text-gray-300">{doc.experience}yr</span></td>
                <td className="px-4 py-3"><span className="text-sm font-medium text-gray-900 dark:text-white">{formatCurrency(doc.consultationFee)}</span></td>
                <td className="px-4 py-3"><StarRating rating={doc.rating} size={13} /></td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${doc.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {doc.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive(doc)} className="text-gray-400 hover:text-primary-500 transition-colors">
                    {doc.isActive ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Doctor Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-lg w-full my-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-xl text-gray-900 dark:text-white">Add New Doctor</h3>
                <button onClick={() => setShowForm(false)}><X size={20} className="text-gray-400" /></button>
              </div>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Full Name</label>
                    <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dr. John Doe" className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="doctor@clinic.com" className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Phone</label>
                    <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1234567890" className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Specialty</label>
                    <select value={form.specialtyId} onChange={e => setForm(f => ({ ...f, specialtyId: e.target.value }))} className="input-field">
                      <option value="">Select specialty</option>
                      {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Experience (years)</label>
                    <input type="number" value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} placeholder="5" className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Fee ($)</label>
                    <input type="number" value={form.consultationFee} onChange={e => setForm(f => ({ ...f, consultationFee: e.target.value }))} placeholder="100" className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Hospital/Clinic</label>
                    <input value={form.hospital} onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))} placeholder="City Hospital" className="input-field" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Qualifications (comma-separated)</label>
                    <input value={form.qualifications} onChange={e => setForm(f => ({ ...f, qualifications: e.target.value }))} placeholder="MBBS, MD Cardiology" className="input-field" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Bio</label>
                    <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} rows={3} placeholder="Brief bio..." className="input-field resize-none" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-medium text-gray-500 mb-2 block">Available Days</label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS.map(day => (
                        <button key={day} type="button" onClick={() => toggleDay(day)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${form.days.includes(day) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400'}`}>
                          {day.slice(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">Start Time</label>
                    <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} className="input-field" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1 block">End Time</label>
                    <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} className="input-field" />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-gray-700 dark:text-gray-300">Cancel</button>
                <button onClick={handleCreate} disabled={saving} className="flex-1 btn-primary py-2.5 disabled:opacity-50">{saving ? 'Creating...' : 'Create Doctor'}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
