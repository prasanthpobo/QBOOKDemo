import { useState } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminSettings = () => {
  const [clinic, setClinic] = useState({
    name: 'MediBook Clinic',
    address: '123 Health Street, Medical City, CA 90210',
    phone: '+1 (555) 123-4567',
    email: 'info@medibook.com',
    workStart: '09:00',
    workEnd: '18:00',
  });

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));
    toast.success('Settings saved!');
    setSaving(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage clinic configuration</p>
      </div>

      {/* Clinic Profile */}
      <div className="card p-6">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Clinic Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Clinic Name</label>
            <input value={clinic.name} onChange={e => setClinic(c => ({ ...c, name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Address</label>
            <textarea value={clinic.address} onChange={e => setClinic(c => ({ ...c, address: e.target.value }))} rows={2} className="input-field resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Phone</label>
              <input value={clinic.phone} onChange={e => setClinic(c => ({ ...c, phone: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Email</label>
              <input value={clinic.email} onChange={e => setClinic(c => ({ ...c, email: e.target.value }))} className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Work Start</label>
              <input type="time" value={clinic.workStart} onChange={e => setClinic(c => ({ ...c, workStart: e.target.value }))} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Work End</label>
              <input type="time" value={clinic.workEnd} onChange={e => setClinic(c => ({ ...c, workEnd: e.target.value }))} className="input-field" />
            </div>
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-50">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
};
