import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { LogOut, User, UserRound, Shield, ChevronDown } from 'lucide-react';
import { Avatar } from './Common';
import toast from 'react-hot-toast';

export const Navbar = () => {
  const { currentUser, logout } = useContext(AppContext);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-600 text-white shadow-xs">
              <Shield className="w-5 h-5 fill-blue-100/10 stroke-[2]" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Campus Complaint Portal
              </h1>
              <p className="text-[10px] font-medium text-blue-600/80 tracking-wide uppercase font-mono">
                Maintenance & Issues Tracker
              </p>
            </div>
          </div>

          {/* User Section */}
          <div className="flex items-center gap-4">
            {currentUser ? (
              <div className="relative">
                {/* Active User Card Trigger */}
                <button
                  type="button"
                  onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                >
                  <Avatar name={currentUser.name} src={currentUser.avatar} size="sm" />
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-semibold text-slate-800 leading-3">
                      {currentUser.name}
                    </p>
                    <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded-full mt-1 ${
                      currentUser.role === 'Admin' 
                        ? 'bg-red-50 text-red-700 font-mono font-bold' 
                        : currentUser.role === 'Maintenance Staff' 
                        ? 'bg-purple-50 text-purple-700' 
                        : 'bg-blue-50 text-blue-700'
                    }`}>
                      {currentUser.role}
                    </span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${showRoleSwitcher ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Options */}
                {showRoleSwitcher && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowRoleSwitcher(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 z-20 py-2 animate-in fade-in slide-in-from-top-2 duration-100">
                      <div className="px-4 py-3 border-b border-slate-50 flex flex-col items-center text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono self-start mb-2">
                          My Account
                        </p>
                        <UserRound size={48} strokeWidth={1.5} className="text-[#9CA3AF] mb-2" />
                        <p className="text-xs font-semibold text-slate-800 truncate max-w-full">
                          {currentUser.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-full mt-0.5">
                          {currentUser.email}
                        </p>
                      </div>

                      {/* Profile link */}
                      <div className="p-1">
                        <Link
                          to="/profile"
                          onClick={() => setShowRoleSwitcher(false)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          View Profile
                        </Link>
                      </div>

                      {/* Log Out Action */}
                      <div className="border-t border-slate-150 p-1">
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setShowRoleSwitcher(false);
                            toast.success('Logged out successfully');
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Log Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <span className="text-xs font-medium text-slate-400 font-mono hidden sm:inline-block">
                  College Internship Project
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
