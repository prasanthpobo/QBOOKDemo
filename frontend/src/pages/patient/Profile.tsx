import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Settings, Bell, Moon, Sun, ChevronRight, LogOut, User, Heart, Calendar } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { BottomNav } from '../../components/patient/BottomNav';
import { Avatar } from '../../components/ui/Avatar';

export const Profile = () => {
  const { user, profile, logout } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const patient = profile as { bloodGroup?: string; gender?: string; allergies?: string; chronicConditions?: string } | null;

  const handleLogout = async () => {
    setLoggingOut(true);
    logout();
    navigate('/login');
  };

  const menuItems = [
    { icon: User, label: 'Edit Profile', onClick: () => navigate('/profile/edit') },
    { icon: Heart, label: 'Medical History', onClick: () => navigate('/profile/medical') },
    { icon: Calendar, label: 'Saved Doctors', onClick: () => navigate('/doctors') },
    { icon: Bell, label: 'Notifications', onClick: () => navigate('/notifications') },
    { icon: Settings, label: 'Settings', onClick: () => {} },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 px-4 pt-12 pb-8">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name || 'User'} src={user?.avatar || undefined} size="xl" className="border-4 border-white" />
          <div className="text-white">
            <h1 className="font-bold text-xl">{user?.name}</h1>
            <p className="text-primary-100 text-sm">{user?.email}</p>
            {user?.phone && <p className="text-primary-100 text-xs">{user.phone}</p>}
          </div>
        </div>

        {patient && (
          <div className="flex gap-3 mt-5">
            {[
              { label: 'Blood Group', value: patient.bloodGroup || 'N/A' },
              { label: 'Gender', value: patient.gender || 'N/A' },
            ].map(stat => (
              <div key={stat.label} className="flex-1 bg-white/20 rounded-xl p-3 text-center text-white">
                <p className="font-bold">{stat.value}</p>
                <p className="text-xs text-primary-100">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Health Info */}
        {patient && (patient.allergies || patient.chronicConditions) && (
          <div className="card p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Health Info</h3>
            {patient.allergies && (
              <div className="mb-2">
                <p className="text-xs text-gray-400">Allergies</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{patient.allergies}</p>
              </div>
            )}
            {patient.chronicConditions && (
              <div>
                <p className="text-xs text-gray-400">Chronic Conditions</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">{patient.chronicConditions}</p>
              </div>
            )}
          </div>
        )}

        {/* Dark Mode Toggle */}
        <div className="card p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isDark ? <Moon size={18} className="text-primary-500" /> : <Sun size={18} className="text-yellow-500" />}
            <span className="font-medium text-gray-900 dark:text-white">Dark Mode</span>
          </div>
          <button
            onClick={toggle}
            className={`w-12 h-6 rounded-full transition-colors relative ${isDark ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${isDark ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>

        {/* Menu */}
        <div className="card divide-y divide-gray-100 dark:divide-gray-700">
          {menuItems.map(({ icon: Icon, label, onClick }) => (
            <motion.button
              key={label}
              whileTap={{ scale: 0.98 }}
              onClick={onClick}
              className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors first:rounded-t-2xl last:rounded-b-2xl"
            >
              <div className="w-9 h-9 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                <Icon size={16} className="text-primary-500" />
              </div>
              <span className="flex-1 text-left font-medium text-gray-900 dark:text-white">{label}</span>
              <ChevronRight size={16} className="text-gray-400" />
            </motion.button>
          ))}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full card p-4 flex items-center gap-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
        >
          <div className="w-9 h-9 bg-red-50 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
            <LogOut size={16} className="text-red-500" />
          </div>
          <span className="font-medium">Sign Out</span>
        </button>

        <p className="text-center text-xs text-gray-400 pb-4">MediBook v1.0.0</p>
      </div>

      <BottomNav />
    </div>
  );
};
