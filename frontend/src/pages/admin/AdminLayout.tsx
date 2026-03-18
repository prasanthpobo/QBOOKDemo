import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, Bell } from 'lucide-react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { useAuthStore } from '../../store/authStore';

export const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuthStore();

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <AdminSidebar collapsed={collapsed} />

      <div className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-16' : 'ml-64'}`}>
        {/* Top bar */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center gap-4 sticky top-0 z-30">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
          >
            <Menu size={18} className="text-gray-700 dark:text-gray-300" />
          </button>
          <div className="flex-1">
            <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back,</p>
            <p className="font-bold text-gray-900 dark:text-white">{user?.name}</p>
          </div>
          <button className="w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center relative">
            <Bell size={18} className="text-gray-700 dark:text-gray-300" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </header>

        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
