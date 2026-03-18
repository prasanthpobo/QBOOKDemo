import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, Calendar, User } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/home', icon: Home, label: 'Home' },
  { path: '/doctors', icon: Search, label: 'Search' },
  { path: '/appointments', icon: Calendar, label: 'Bookings' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-4 pb-safe">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map(({ path, icon: Icon, label }) => {
          const active = location.pathname.startsWith(path);
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                'flex flex-col items-center py-3 px-4 gap-1 transition-colors duration-200',
                active ? 'text-primary-500' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              )}
            >
              <Icon size={22} className={active ? 'stroke-[2.5]' : 'stroke-[1.5]'} />
              <span className={cn('text-[10px] font-medium', active && 'font-semibold')}>{label}</span>
              {active && <div className="absolute bottom-0 w-8 h-0.5 bg-primary-500 rounded-full" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
