import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  UserRound,
  Mail, 
  Phone, 
  ShieldCheck, 
  Lock
} from 'lucide-react';

export const Profile = () => {
  const { currentUser } = useContext(AppContext);

  if (!currentUser) return null;

  return (
    <div className="max-w-md mx-auto space-y-6">
      
      {/* Simple Profile Card */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 flex flex-col items-center text-center justify-center select-none">
        <UserRound size={60} strokeWidth={1.5} className="text-[#9CA3AF] mb-4" />
        <h3 className="text-base font-bold text-slate-800 truncate max-w-full mb-1">
          {currentUser.name}
        </h3>
        <p className="text-sm text-slate-500 mb-4 truncate max-w-full font-normal">
          {currentUser.email}
        </p>
        <span className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full border ${
          currentUser.role === 'Admin' ? 'bg-red-50 text-red-700 border-red-200' :
          currentUser.role === 'Maintenance Staff' ? 'bg-purple-50 text-purple-700 border-purple-200' :
          'bg-blue-50 text-blue-700 border-blue-200'
        }`}>
          {currentUser.role}
        </span>
      </div>

      {/* Simple Profile Information Section */}
      <div className="space-y-3">
        {/* Full Name Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
              <UserRound className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Full Name</span>
              <span className="text-xs font-semibold text-slate-800">{currentUser.name}</span>
            </div>
          </div>
        </div>

        {/* Email Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Email</span>
              <span className="text-xs font-semibold text-slate-800">{currentUser.email}</span>
            </div>
          </div>
        </div>

        {/* Phone Number Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Phone Number</span>
              <span className="text-xs font-semibold text-slate-800">{currentUser.phone || '+91 99999 00000'}</span>
            </div>
          </div>
        </div>

        {/* Role Card */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-2xs flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2 bg-slate-50 text-slate-400 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase">Role</span>
              <span className="text-xs font-semibold text-slate-800">{currentUser.role}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons at the Bottom */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          Edit Profile
        </button>
        <button
          type="button"
          className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs py-2.5 px-4 rounded-xl border border-slate-200 transition-all shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5" />
          Change Password
        </button>
      </div>

    </div>
  );
};
