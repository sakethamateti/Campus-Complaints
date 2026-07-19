import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { Shield, User, Mail, Phone, BookOpen, MapPin, Briefcase, Award } from 'lucide-react';
import toast from 'react-hot-toast';

export const Register = () => {
  const navigate = useNavigate();
  const { registerStudent, addStaff, INITIAL_ADMIN, students, staff } = useContext(AppContext);

  // Selected Role: 'Student' or 'Staff'
  const [selectedRole, setSelectedRole] = useState('Student');

  // Common Form States
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student specific
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [hostel, setHostel] = useState('Hostel A');
  const [room, setRoom] = useState('');

  // Staff specific
  const [employeeId, setEmployeeId] = useState('');
  const [staffDept, setStaffDept] = useState('Electrical');
  const [designation, setDesignation] = useState('Junior Technician');

  const handleRegisterSubmit = (e) => {
    e.preventDefault();

    // Validations
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    if (selectedRole === 'Student') {
      if (!rollNumber.trim() || !room.trim()) {
        toast.error('Please fill in roll number and room details.');
        return;
      }

      const res = registerStudent({
        name: fullName.trim(),
        email: email.trim(),
        rollNumber: rollNumber.trim(),
        phone: phone.trim(),
        department,
        hostel,
        room: room.trim(),
        password: password
      });

      if (res.success) {
        toast.success('Student account registered successfully! You can now log in.');
        navigate('/login');
      } else {
        toast.error(res.message);
      }
    } else {
      // Staff registration
      if (!employeeId.trim()) {
        toast.error('Please fill in Employee ID.');
        return;
      }

      // Check if already exists in either students or staff
      const existsInStaff = staff.some((s) => s.email.toLowerCase() === email.trim().toLowerCase());
      const existsInStudent = students.some((s) => s.email.toLowerCase() === email.trim().toLowerCase());
      if (existsInStaff || existsInStudent || email.trim().toLowerCase() === INITIAL_ADMIN.email) {
        toast.error('Email address already registered.');
        return;
      }

      const res = addStaff({
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        employeeId: employeeId.trim(),
        department: staffDept,
        designation: designation,
        specialty: `${designation} (${staffDept})`,
        password: password
      });

      if (res.success) {
        toast.success('Technician registered successfully! You can now log in.');
        navigate('/login');
      } else {
        toast.error(res.message || 'Registration failed.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Banner header */}
        <div className="bg-slate-50 border-b border-slate-200 p-6 flex flex-col items-center text-center">
          <h2 className="text-xl font-bold text-slate-800">Create Your Account</h2>
          <p className="text-xs text-slate-500 mt-1.5">Register as a Student or Maintenance Staff to access the Campus Complaint Portal.</p>
        </div>

        {/* ROLE SELECTION */}
        <div className="p-6 border-b border-slate-150 bg-slate-50/50">
          <span className="block text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider text-center mb-4">
            Select Your Role
          </span>
          <div className="grid grid-cols-2 gap-4">
            
            {/* Student Card */}
            <button
              type="button"
              onClick={() => setSelectedRole('Student')}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-center cursor-pointer ${
                selectedRole === 'Student'
                  ? 'border-blue-500 bg-blue-50/40 text-blue-700 shadow-3xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <User className={`w-6 h-6 mb-2 ${selectedRole === 'Student' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="text-xs font-bold">Student</span>
              <span className="text-[10px] text-slate-400 mt-1">Report hostels & campus issues</span>
            </button>

            {/* Maintenance Staff Card */}
            <button
              type="button"
              onClick={() => setSelectedRole('Staff')}
              className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all text-center cursor-pointer ${
                selectedRole === 'Staff'
                  ? 'border-blue-500 bg-blue-50/40 text-blue-700 shadow-3xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Briefcase className={`w-6 h-6 mb-2 ${selectedRole === 'Staff' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="text-xs font-bold">Maintenance Staff</span>
              <span className="text-[10px] text-slate-400 mt-1">On-duty repair technician</span>
            </button>

          </div>
        </div>

        {/* REGISTRATION FORM */}
        <form onSubmit={handleRegisterSubmit} className="p-6 space-y-4">
          
          <h3 className="text-xs font-bold font-mono text-blue-600 uppercase tracking-wider border-b border-slate-100 pb-2">
            {selectedRole === 'Student' ? 'Student Personal & Hostel Details' : 'Maintenance Technician Details'}
          </h3>

          {/* Common Fields: Name, Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Rahul Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="rahulkumar@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Phone Number & Role-Specific ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>

            {selectedRole === 'Student' ? (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Roll Number *
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="2026CS101"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Employee ID *
                </label>
                <div className="relative">
                  <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="MNT-2026-08"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Role-Specific Secondary Fields */}
          {selectedRole === 'Student' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics & Comm">Electronics & Comm</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Information Technology">Information Technology</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                    Hostel Block *
                  </label>
                  <select
                    value={hostel}
                    onChange={(e) => setHostel(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="Hostel A">Hostel A (Boys)</option>
                    <option value="Hostel B">Hostel B (Girls)</option>
                    <option value="Day Scholar">Day Scholar (None)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Room Number *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="Room 204 or 'N/A' (Day Scholar)"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Department / Trade Sector *
                </label>
                <select
                  value={staffDept}
                  onChange={(e) => setStaffDept(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                >
                  <option value="Electrical">Electrical</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Carpentry/Furniture">Carpentry/Furniture</option>
                  <option value="IT/Wi-Fi">IT / Wi-Fi</option>
                  <option value="Cleanliness/Sanitation">Cleanliness/Sanitation</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                  Designation Trade Rank *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g. Senior Electrician, Lead Plumber"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                />
              </div>
            </div>
          )}

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 pt-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1.5 uppercase tracking-wide">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-900 hover:bg-slate-900 text-white font-bold text-xs py-3 rounded-lg transition-colors cursor-pointer shadow-3xs uppercase tracking-wider"
          >
            Submit Account Request
          </button>

          <p className="text-center text-xs text-slate-500 pt-2">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-bold">
              Login here
            </Link>
          </p>

        </form>

      </div>
    </div>
  );
};
