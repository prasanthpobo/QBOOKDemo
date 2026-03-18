import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { patientApi } from '../../api/client';
import { Avatar } from '../../components/ui/Avatar';
import type { Patient } from '../../types';

export const AdminPatients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await patientApi.getAll({ search, limit: 50 });
      setPatients(res.data.patients);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetch, 400);
    return () => clearTimeout(timer);
  }, [fetch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Patients</h1>
        <p className="text-gray-500 text-sm mt-1">{patients.length} registered patients</p>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <tr>
              {['Patient', 'Contact', 'Blood Group', 'Gender', 'Joined'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {loading ? (
              Array(5).fill(null).map((_, i) => (
                <tr key={i}>{Array(5).fill(null).map((_, j) => <td key={j} className="px-4 py-3"><div className="h-4 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" /></td>)}</tr>
              ))
            ) : patients.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No patients found</td></tr>
            ) : (
              patients.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={p.user.name} src={p.user.avatar || undefined} size="md" />
                      <div>
                        <p className="font-medium text-sm text-gray-900 dark:text-white">{p.user.name}</p>
                        <p className="text-xs text-gray-400">{p.user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{p.user.phone || '—'}</td>
                  <td className="px-4 py-3">
                    {p.bloodGroup ? (
                      <span className="px-2 py-0.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs rounded-full font-medium">{p.bloodGroup}</span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{p.gender || '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">—</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
