import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { Shield, Mail, Lock, LogIn, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export const Login = () => {
  const { login, INITIAL_ADMIN, students, staff } = useContext(AppContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('Student'); // Default to Student

  const handleLoginSubmit = async (e) => {  
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error('Please enter both your email and password.');
      return;
    }

    // Role-specific matching checks for helpful user feedback
    const trimmedEmail = email.trim().toLowerCase();
    
    if (selectedRole === 'Admin') {
      if (trimmedEmail !== INITIAL_ADMIN.email.toLowerCase()) {
        toast.error('The entered email does not match any Administrator record.');
        return;
      }
    } else if (selectedRole === 'Student') {
      const isStud = students.some((s) => s.email.toLowerCase() === trimmedEmail);
      if (!isStud) {
        toast.error('No Student registered with this email address. Please register first.');
        return;
      }
    } else if (selectedRole === 'Maintenance Staff') {
      const isStaff = staff.some((s) => s.email.toLowerCase() === trimmedEmail);
      if (!isStaff) {
        toast.error('No Maintenance Staff registered with this email address.');
        return;
      }
    }

    // Run core AppContext login
    const res = await login(trimmedEmail, password, selectedRole);
    if (res.success) {
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate('/');
    } else {
      toast.error(res.message || 'Invalid credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Header branding block */}
        <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col items-center text-center">
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 mb-3 cursor-pointer hover:opacity-85"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
              C
            </div>
            <h1 className="text-xs font-extrabold text-slate-900 leading-none uppercase">
              Campus Complaint Portal
            </h1>
          </div>
          <h2 className="text-base font-bold text-slate-800">Account Sign-In</h2>
          <p className="text-xs text-slate-500 mt-1">Please enter your credentials to access your dashboard.</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="p-6 space-y-4">
          
          {/* Role Selection Dropdown */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
              Log In As
            </label>
            <div className="relative">
              <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              >
                <option value="Student">Student</option>
                <option value="Maintenance Staff">Maintenance Staff</option>
                <option value="Admin">System Administrator</option>
              </select>
            </div>
          </div>

          {/* Email field */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
              Campus Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="e.g. example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Password field */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[11px] font-semibold text-slate-600 uppercase tracking-wide">
                Account Password
              </label>
              <span className="text-[10px] text-slate-400 italic">NIT Portal Password</span>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs py-3 rounded-lg transition-colors cursor-pointer shadow-3xs uppercase tracking-wider flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In to Portal
          </button>

          {/* Registration Link */}
          <p className="text-center text-xs text-slate-500 pt-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:underline font-bold">
              Register here
            </Link>
          </p>

        </form>

      </div>
    </div>
  );
};
