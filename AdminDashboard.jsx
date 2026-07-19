import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { StatusBadge, PriorityBadge, EmptyState, Timeline, Avatar } from '../components/Common';
import { 
  Users, 
  Wrench, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Play, 
  CheckCircle,
  Search, 
  UserPlus, 
  Settings, 
  TrendingUp, 
  Eye, 
  Tag, 
  FolderSync,
  X,
  FileText
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const { 
    complaints, 
    staff, 
    students, 
    categories, 
    locations, 
    assignComplaint, 
    updateComplaintPriority, 
    updateComplaintStatus 
  } = useContext(AppContext);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Allocation Modal State
  const [isAssigning, setIsAssigning] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedStaffEmail, setSelectedStaffEmail] = useState('');
  const [assignPriority, setAssignPriority] = useState('Medium');

  // Detail Drawer State
  const [detailId, setDetailId] = useState(null);

  // Stats
  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const progressCount = complaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const closedCount = complaints.filter((c) => c.status === 'Closed').length;

  // Filter lists
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.createdByName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || c.priority === priorityFilter;
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const recentComplaints = filteredComplaints.slice(0, 5);

  const recentActivities = complaints
    .flatMap(c => c.timeline.map(t => ({
      id: c.id,
      status: t.status,
      timestamp: t.timestamp
    })))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5);

  const getActivityText = (log) => {
    switch (log.status) {
      case 'Pending':
        return `Complaint #${log.id} submitted`;
      case 'Assigned':
        return `Complaint #${log.id} assigned`;
      case 'In Progress':
        return `Complaint #${log.id} marked in progress`;
      case 'Resolved':
        return `Complaint #${log.id} resolved`;
      case 'Closed':
        return `Complaint #${log.id} closed`;
      default:
        return `Complaint #${log.id} updated`;
    }
  };

  const activeDetail = filteredComplaints.find((c) => c.id === detailId) || filteredComplaints[0];

  // Allocation handler
  const handleAssignClick = (complaint) => {
    setSelectedComplaint(complaint);
    setSelectedStaffEmail(staff[0]?.email || '');
    setAssignPriority(complaint.priority || 'Medium');
    setIsAssigning(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStaffEmail) {
      toast.error('Please configure and select a staff member first.');
      return;
    }

    const res = await assignComplaint(selectedComplaint.id, selectedStaffEmail, assignPriority);
    if (res.success) {
      toast.success(`Complaint assigned successfully.`);
      setIsAssigning(false);
      setSelectedComplaint(null);
    } else {
      toast.error(res.message);
    }
  };

  const handleCloseComplaint = (id) => {
    if (window.confirm('Are you sure you want to officially Close this resolved complaint?')) {
      updateComplaintStatus(id, 'Closed', 'Complaint closed by administrator.');
      toast.success('Complaint officially closed.');
    }
  };

  // Compute Categories Distribution for Stats Panel (Indian college scope)
  const categoryStats = categories.map((cat) => {
    const count = complaints.filter((c) => c.category === cat).length;
    const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return { name: cat, count, percentage };
  }).sort((a, b) => b.count - a.count);

  // Compute building metrics
  const buildingStats = locations.map((loc) => {
    const count = complaints.filter((c) => c.location === loc).length;
    return { name: loc, count };
  }).sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="space-y-6">
      
      {/* Page header */}
      <div className="bg-gradient-to-r from-red-50 to-amber-50/20 p-6 rounded-2xl border border-red-100/50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold font-mono text-red-600 uppercase tracking-wider block mb-1">Admin Dashboard</span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Admin Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">
            Manage campus complaints and maintenance activities.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-100 shadow-2xs text-center">
            <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Reg Students</span>
            <span className="text-sm font-extrabold text-slate-700">{students.length}</span>
          </div>
          <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-100 shadow-2xs text-center">
            <span className="block text-[9px] font-bold text-slate-400 uppercase font-mono">Duty Staff</span>
            <span className="text-sm font-extrabold text-slate-700">{staff.length}</span>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Total Complaints</span>
            <div className="p-1.5 bg-slate-50 text-slate-500 rounded-lg">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Across all categories</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Pending Complaints</span>
            <div className="p-1.5 bg-amber-50 text-amber-500 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{pendingCount}</p>
          <span className="text-[10px] text-amber-500 font-mono block mt-1">Awaiting assignment</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">In Progress</span>
            <div className="p-1.5 bg-indigo-50 text-indigo-500 rounded-lg">
              <Play className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{progressCount}</p>
          <span className="text-[10px] text-indigo-500 font-mono block mt-1">Active complaints</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Resolved Complaints</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-500 rounded-lg">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{resolvedCount}</p>
          <span className="text-[10px] text-emerald-600 font-mono block mt-1">Complaints resolved</span>
        </div>
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Table/List Panel (Col span 3) */}
        <div className="lg:col-span-3 space-y-6">
          
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Recent Complaints</h3>
                <p className="text-xs text-slate-500 mt-0.5">Track and manage campus complaints.</p>
              </div>
            </div>

            {/* Comprehensive Multi-Filter Bar */}
            <div className="bg-slate-50 border border-slate-100 rounded-lg p-3.5 mb-6 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                {/* Search */}
                <div className="relative md:col-span-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search ID, title, student..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>

                {/* Status filter */}
                <div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending Assignment</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>

                {/* Priority filter */}
                <div>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                  >
                    <option value="All">All Priorities</option>
                    <option value="High">High Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="Low">Low Priority</option>
                  </select>
                </div>

                {/* Category filter */}
                <div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Complaints Register Table */}
            {recentComplaints.length === 0 ? (
              <EmptyState 
                title="No complaints match your search filters" 
                description="Try resetting status dropdowns or search parameters."
              />
            ) : (
              <div className="overflow-x-auto -mx-6">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold font-mono uppercase border-y border-slate-100">
                      <th className="py-3 px-6">Complaint ID</th>
                      <th className="py-3 px-4">Title</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-6 text-right">Assigned To</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                    {recentComplaints.map((c) => (
                      <tr 
                        key={c.id} 
                        onClick={() => setDetailId(c.id)}
                        className={`hover:bg-slate-50/50 cursor-pointer transition-colors ${
                          activeDetail && activeDetail.id === c.id ? 'bg-blue-50/20' : ''
                        }`}
                      >
                        <td className="py-4 px-6 font-mono font-bold text-slate-400">{c.id}</td>
                        <td className="py-4 px-4 font-sans">
                          <p className="font-bold text-slate-800 text-[13px] truncate max-w-[150px]">{c.title}</p>
                          <p className="text-[10px] text-slate-400 truncate max-w-[150px]">By {c.createdByName}</p>
                        </td>
                        <td className="py-4 px-4 font-semibold text-slate-700">{c.category}</td>
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-700">{c.location}</p>
                          <p className="text-[10px] text-slate-400 truncate max-w-[130px]">Room {c.roomNumber}</p>
                        </td>
                        <td className="py-4 px-4">
                          <StatusBadge status={c.status} />
                        </td>
                        <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                          {c.status === 'Pending' ? (
                            <button
                              type="button"
                              onClick={() => handleAssignClick(c)}
                              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg uppercase tracking-wide transition-all shadow-3xs cursor-pointer"
                            >
                              Assign
                            </button>
                          ) : c.status === 'Resolved' ? (
                            <button
                              type="button"
                              onClick={() => handleCloseComplaint(c.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-2.5 py-1.5 rounded-lg uppercase tracking-wide transition-all shadow-3xs cursor-pointer"
                            >
                              Verify & Close
                            </button>
                          ) : (
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-slate-700 font-semibold">{c.assignedToName}</span>
                              <button
                                type="button"
                                onClick={() => handleAssignClick(c)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[10px] px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
                              >
                                Reassign
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Admin stats widgets panel (Col span 1) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Dynamic details drawer */}
          {activeDetail ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-bold font-mono text-red-600 bg-red-50 px-2 py-0.5 rounded">
                  Complaint Details
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-2 truncate">{activeDetail.title}</h3>
                <p className="text-[10px] text-slate-400 font-mono">ID: {activeDetail.id}</p>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase">Description</h4>
                  <p className="text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-1 leading-relaxed">
                    {activeDetail.description}
                  </p>
                </div>

                <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-150/60 font-mono text-[10px] text-slate-500">
                  <p><strong>Filer Name:</strong> <span className="text-slate-700 font-sans font-semibold">{activeDetail.createdByName}</span></p>
                  <p><strong>Filer Contact:</strong> <span className="text-slate-700">{activeDetail.createdBy}</span></p>
                  <p><strong>Building Loc:</strong> <span className="text-slate-700">{activeDetail.location} ({activeDetail.roomNumber})</span></p>
                  {activeDetail.resolutionNotes && (
                    <p className="text-emerald-700 font-sans bg-emerald-50 p-2 rounded border border-emerald-100 mt-2">
                      <strong>Res Notes:</strong> {activeDetail.resolutionNotes}
                    </p>
                  )}
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase mb-3.5">Complaint History Logs</h4>
                  <Timeline events={activeDetail.timeline} />
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-8 text-center text-slate-400">
              <p className="text-xs font-semibold">Select a complaint row to view details.</p>
            </div>
          )}

          {/* Category distribution counter (Bento widget style) */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-blue-500" />
                Category Summary
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Complaints loaded per category.</p>
            </div>

            <div className="space-y-3">
              {categoryStats.slice(0, 5).map((stat) => (
                <div key={stat.name} className="space-y-1">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="font-semibold text-slate-700">{stat.name}</span>
                    <span className="font-mono font-bold text-slate-500">{stat.count}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-500 h-full rounded-full transition-all duration-300" 
                      style={{ width: `${stat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-500" />
                Recent Activity
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Latest updates across campus complaints.</p>
            </div>

            <div className="space-y-3">
              {recentActivities.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs py-1 border-b border-slate-50 last:border-0 pb-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5" />
                  <div className="flex-1">
                    <p className="text-slate-600 font-medium">{getActivityText(log)}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {recentActivities.length === 0 && (
                <p className="text-xs text-slate-400 italic">No recent activity found.</p>
              )}
            </div>
          </div>

          {/* Location Hot Zones */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <div className="border-b border-slate-100 pb-3 mb-4">
              <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                Building Hot-Spots
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Location blocks reporting most issues.</p>
            </div>

            <div className="space-y-2.5">
              {buildingStats.map((loc, idx) => (
                <div key={loc.name} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50/50 hover:bg-slate-50 border border-slate-100 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="font-semibold text-slate-700 truncate max-w-[130px]">{loc.name}</span>
                  </div>
                  <span className="font-mono font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded text-[10px]">
                    {loc.count} complaints
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Allocation / Assignment Modal */}
      {isAssigning && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <FolderSync className="w-4 h-4 text-blue-500" />
                Assign Complaint: {selectedComplaint.id}
              </h3>
              <button 
                type="button" 
                onClick={() => setIsAssigning(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold font-mono"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAssignSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">COMPLAINT TITLE</span>
                  <p className="text-sm font-bold text-slate-800 truncate mt-0.5">{selectedComplaint.title}</p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block font-mono">COMPLAINT SECTOR & BUILDING</span>
                  <p className="text-xs text-slate-600 font-semibold mt-0.5">
                    {selectedComplaint.category} &bull; {selectedComplaint.location} (Room {selectedComplaint.roomNumber})
                  </p>
                </div>

                {/* Duty technician selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Select On-Duty Technician *
                  </label>
                  <div className="space-y-2">
                    {staff.map((st) => {
                      const isChosen = selectedStaffEmail === st.email;
                      return (
                        <div
                          key={st.email}
                          onClick={() => setSelectedStaffEmail(st.email)}
                          className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition-all ${
                            isChosen 
                              ? 'border-blue-500 bg-blue-50/40' 
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Avatar name={st.name} src={st.avatar} size="sm" />
                            <div>
                              <p className="text-xs font-bold text-slate-800">{st.name}</p>
                              <p className="text-[10px] text-slate-400">Specialty: {st.specialty}</p>
                            </div>
                          </div>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isChosen ? 'border-blue-500 bg-blue-500 text-white' : 'border-slate-300'
                          }`}>
                            {isChosen && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Urgency Overrides */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Adjust Complaint Urgency / Priority
                  </label>
                  <select
                    value={assignPriority}
                    onChange={(e) => setAssignPriority(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white cursor-pointer"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAssigning(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Assign Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
