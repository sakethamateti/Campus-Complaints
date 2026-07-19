import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  User, 
  Users, 
  Tag, 
  BarChart3, 
  LogOut,
  Wrench,
  GraduationCap
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Sidebar = () => {
  const { currentUser, logout } = useContext(AppContext);
  const navigate = useNavigate();

  if (!currentUser) return null;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const menuItems = {
    Student: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/raise', label: 'Raise Complaint', icon: PlusCircle },
      { path: '/profile', label: 'My Profile', icon: User },
    ],
    'Maintenance Staff': [
      { path: '/', label: 'My Tasks', icon: Wrench },
      { path: '/profile', label: 'My Profile', icon: User },
    ],
    Admin: [
      { path: '/', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/users', label: 'Manage Users', icon: Users },
      { path: '/categories', label: 'Categories', icon: Tag },
      { path: '/reports', label: 'View Reports', icon: BarChart3 },
      { path: '/profile', label: 'My Profile', icon: User },
    ],
  };

  const currentMenu = menuItems[currentUser.role] || [];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-slate-100 flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5">
        {currentMenu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-2xs border-l-4 border-blue-600 rounded-l-none'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4 stroke-[2]" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Quick Stats info */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 mt-auto">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Log Out Session
        </button>
      </div>
    </aside>
  );
};

// Help helper icon for layout
const ShieldAlertIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
