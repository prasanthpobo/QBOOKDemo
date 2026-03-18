import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, DollarSign, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { DashboardStats } from '../../types';
import { dashboardApi } from '../../api/client';
import { StatCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatCurrency } from '../../lib/utils';

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: '#0ea5e9',
  PENDING: '#f59e0b',
  COMPLETED: '#10b981',
  CANCELLED: '#ef4444',
  IN_PROGRESS: '#8b5cf6',
  NO_SHOW: '#6b7280',
};

interface Activity {
  id: string;
  type: string;
  description: string;
  status: string;
  createdAt: string;
}

export const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getRecentActivity(),
      ]);
      setStats(statsRes.data);
      setActivity(activityRes.data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const kpiCards = stats ? [
    { label: "Today's Appointments", value: stats.totalAppointmentsToday, icon: Calendar, color: 'bg-blue-500', trend: '+12%' },
    { label: 'New Patients Today', value: stats.newPatientsToday, icon: Users, color: 'bg-emerald-500', trend: '+5%' },
    { label: "Revenue Today", value: formatCurrency(stats.revenueToday), icon: DollarSign, color: 'bg-primary-500', trend: '+8%' },
    { label: 'Pending Confirmations', value: stats.pendingConfirmations, icon: Clock, color: 'bg-orange-500', trend: '-2%' },
  ] : [];

  const statusPieData = stats ? Object.entries(stats.appointmentsByStatus).map(([name, value]) => ({ name, value })) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading
          ? Array(4).fill(null).map((_, i) => <StatCardSkeleton key={i} />)
          : kpiCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card p-5"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{card.value}</p>
                </div>
                <div className={`w-11 h-11 ${card.color} rounded-xl flex items-center justify-center`}>
                  <card.icon size={20} className="text-white" />
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <TrendingUp size={14} className="text-secondary-500" />
                <span className="text-secondary-500 font-medium">{card.trend}</span>
                <span className="text-gray-400">vs yesterday</span>
              </div>
            </motion.div>
          ))
        }
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Bar */}
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Weekly Appointments</h2>
          {loading ? (
            <div className="h-48 bg-gray-100 dark:bg-gray-700 rounded-xl animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats?.weeklyAppointments} barSize={24}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={d => d.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status Pie */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Appointment Status</h2>
          {loading ? (
            <div className="h-48 bg-gray-100 dark:bg-gray-700 rounded-xl animate-pulse" />
          ) : statusPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {statusPieData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data yet</div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-5">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
        {loading ? (
          <div className="space-y-3">
            {Array(5).fill(null).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="w-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700 mt-2" />
                <div className="flex-1 h-4 bg-gray-100 dark:bg-gray-700 rounded" />
              </div>
            ))}
          </div>
        ) : activity.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {activity.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0" />
                <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">{item.description}</p>
                <span className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
