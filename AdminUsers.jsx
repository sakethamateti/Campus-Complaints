import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Avatar, EmptyState } from '../components/Common';
import { 
  Users, 
  UserPlus, 
  Wrench, 
  Trash2, 
  Mail, 
  Phone, 
  GraduationCap, 
  BookOpen, 
  MapPin, 
  Building,
  Plus,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminUsers = () => {
  const { students, staff, addStudent, deleteStudent, addStaff, deleteStaff } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('students'); // 'students' or 'staff'

  // Modal Triggers
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showAddStaff, setShowAddStaff] = useState(false);

  // Form states - Student
  const [studName, setStudName] = useState('');
  const [studEmail, setStudEmail] = useState('');
  const [studRoll, setStudRoll] = useState('');
  const [studPhone, setStudPhone] = useState('');
  const [studDept, setStudDept] = useState('Computer Science');
  const [studHostel, setStudHostel] = useState('Hostel A');
  const [studRoom, setStudRoom] = useState('');

  // Form states - Staff
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffSpec, setStaffSpec] = useState('Electrical');

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!studName.trim() || !studEmail.trim() || !studRoll.trim() || !studPhone.trim() || !studRoom.trim()) {
      toast.error('Please enter all student fields.');
      return;
    }

    const res = addStudent({
      name: studName.trim(),
      email: studEmail.trim(),
      rollNumber: studRoll.trim(),
      phone: studPhone.trim(),
      department: studDept,
      hostel: studHostel,
      room: studRoom.trim()
    });

    if (res.success) {
      toast.success('Student added successfully.');
      setShowAddStudent(false);
      // Clear
      setStudName('');
      setStudEmail('');
      setStudRoll('');
      setStudPhone('');
      setStudRoom('');
    } else {
      toast.error(res.message);
    }
  };

  const handleStaffSubmit = (e) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim() || !staffPhone.trim() || !staffSpec.trim()) {
      toast.error('Please enter all staff fields.');
      return;
    }

    const res = addStaff({
      name: staffName.trim(),
      email: staffEmail.trim(),
      phone: staffPhone.trim(),
      specialty: staffSpec.trim()
    });

    if (res.success) {
      toast.success('Technician added successfully.');
      setShowAddStaff(false);
      // Clear
      setStaffName('');
      setStaffEmail('');
      setStaffPhone('');
      setStaffSpec('Electrical');
    } else {
      toast.error(res.message);
    }
  };

  const handleStudentDelete = (email, name) => {
    if (window.confirm(`Are you sure you want to delete student: ${name}?`)) {
      deleteStudent(email);
      toast.success('Student record deleted successfully.');
    }
  };

  const handleStaffDelete = (email, name) => {
    if (window.confirm(`Are you sure you want to delete staff technician: ${name}?`)) {
      deleteStaff(email);
      toast.success('Technician record deleted successfully.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider">User Directory Registry</span>
          <h2 className="text-xl font-bold text-slate-800 leading-tight">Campus User Allocation</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            if (activeTab === 'students') setShowAddStudent(true);
            else setShowAddStaff(true);
          }}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-3xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {activeTab === 'students' ? 'Add New Student' : 'Add New Technician'}
        </button>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-100">
        <button
          type="button"
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'students' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Students Register ({students.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('staff')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === 'staff' 
              ? 'border-blue-500 text-blue-600' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Wrench className="w-4 h-4" />
          Maintenance Technicians ({staff.length})
        </button>
      </div>

      {/* Students Tab Panel */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
          {students.length === 0 ? (
            <EmptyState title="No registered students" description="Add students using the 'Add New Student' button." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold font-mono uppercase border-b border-slate-100">
                    <th className="py-3 px-6">Avatar</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Hostel Allocation</th>
                    <th className="py-3 px-4">Contact info</th>
                    <th className="py-3 px-6 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {students.map((st) => (
                    <tr key={st.email} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-6">
                        <Avatar name={st.name} src={st.avatar} size="sm" />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">{st.name}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-500">{st.rollNumber}</td>
                      <td className="py-3 px-4 font-semibold text-slate-600">{st.department}</td>
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {st.hostel}, Room {st.room}
                        </span>
                      </td>
                      <td className="py-3 px-4 space-y-0.5">
                        <p className="flex items-center gap-1.5"><Mail className="w-3 h-3 text-slate-400" /> {st.email}</p>
                        <p className="flex items-center gap-1.5"><Phone className="w-3 h-3 text-slate-400" /> {st.phone}</p>
                      </td>
                      <td className="py-3 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => handleStudentDelete(st.email, st.name)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Delete Student Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Technicians Tab Panel */}
      {activeTab === 'staff' && (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
          {staff.length === 0 ? (
            <EmptyState title="No technicians on duty" description="Add technicians using the 'Add New Technician' button." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold font-mono uppercase border-b border-slate-100">
                    <th className="py-3 px-6">Avatar</th>
                    <th className="py-3 px-4">Technician Name</th>
                    <th className="py-3 px-4">Specialty Category</th>
                    <th className="py-3 px-4">Corporate Email</th>
                    <th className="py-3 px-4">Phone Number</th>
                    <th className="py-3 px-6 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {staff.map((st) => (
                    <tr key={st.email} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-6">
                        <Avatar name={st.name} src={st.avatar} size="sm" />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-800">{st.name}</td>
                      <td className="py-3 px-4">
                        <span className="bg-purple-50 text-purple-700 font-semibold border border-purple-150 px-2.5 py-0.5 rounded text-[11px]">
                          {st.specialty}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">{st.email}</td>
                      <td className="py-3 px-4">{st.phone}</td>
                      <td className="py-3 px-6 text-center">
                        <button
                          type="button"
                          onClick={() => handleStaffDelete(st.email, st.name)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Delete Technician Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal - Add Student */}
      {showAddStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Add New Student Account</h3>
              <button 
                type="button" 
                onClick={() => setShowAddStudent(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold font-mono"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleStudentSubmit}>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Rahul Kumar"
                      value={studName}
                      onChange={(e) => setStudName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="rahul@campus.edu"
                      value={studEmail}
                      onChange={(e) => setStudEmail(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Roll Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="2026CS101"
                      value={studRoll}
                      onChange={(e) => setStudRoll(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={studPhone}
                      onChange={(e) => setStudPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Department *</label>
                    <select
                      value={studDept}
                      onChange={(e) => setStudDept(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Electronics & Comm">Electronics & Comm</option>
                      <option value="Electrical Engineering">Electrical Engineering</option>
                      <option value="Mechanical Engineering">Mechanical Engineering</option>
                      <option value="Information Technology">Information Technology</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Hostel Block *</label>
                    <select
                      value={studHostel}
                      onChange={(e) => setStudHostel(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="Hostel A">Hostel A (Boys)</option>
                      <option value="Hostel B">Hostel B (Girls)</option>
                      <option value="Day Scholar">Day Scholar (None)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Room Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 204"
                    value={studRoom}
                    onChange={(e) => setStudRoom(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Create Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal - Add Staff */}
      {showAddStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Add New Technician</h3>
              <button 
                type="button" 
                onClick={() => setShowAddStaff(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold font-mono"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleStaffSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Technician Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Suresh Yadav"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Corporate Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="suresh@campus.edu"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Contact *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 99999 22222"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Specialty Sector Category *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electrical & Plumbing, Furniture Repairs"
                    value={staffSpec}
                    onChange={(e) => setStaffSpec(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddStaff(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
