import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { StatusBadge, PriorityBadge, EmptyState, Timeline, Card } from '../components/Common';
import { 
  FileText, 
  Clock, 
  Play, 
  CheckCircle, 
  Search, 
  SlidersHorizontal, 
  Trash2, 
  Edit3, 
  Plus, 
  AlertCircle,
  Eye,
  MapPin,
  Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const StudentDashboard = () => {
  const { complaints, currentUser, categories, editComplaint, deleteComplaint } = useContext(AppContext);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Selected complaint for showing status timeline
  const [selectedId, setSelectedId] = useState(null);

  // Edit Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    id: '',
    title: '',
    category: '',
    location: '',
    roomNumber: '',
    description: '',
    priority: ''
  });

  // Filter complaints that belong to active student
  const studentComplaints = complaints.filter(
    (c) => c.createdBy.toLowerCase() === currentUser.email.toLowerCase()
  );

  // Get stats counters
  const totalCount = studentComplaints.length;
  const pendingCount = studentComplaints.filter((c) => c.status === 'Pending').length;
  const progressCount = studentComplaints.filter((c) => c.status === 'In Progress').length;
  const resolvedCount = studentComplaints.filter((c) => c.status === 'Resolved').length;

  // Filter list
  const filteredComplaints = studentComplaints.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Pick first complaint if none selected or if selected got removed
  const activeComplaint = filteredComplaints.find((c) => c.id === selectedId) || filteredComplaints[0];

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this complaint? This cannot be undone.')) {
      const res = deleteComplaint(id);
      if (res.success) {
        toast.success('Complaint deleted successfully.');
        if (selectedId === id) setSelectedId(null);
      } else {
        toast.error(res.message);
      }
    }
  };

  const handleEditClick = (c) => {
    setEditForm({
      id: c.id,
      title: c.title,
      category: c.category,
      location: c.location,
      roomNumber: c.roomNumber,
      description: c.description,
      priority: c.priority
    });
    setIsEditing(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const res = editComplaint(editForm.id, {
      title: editForm.title,
      category: editForm.category,
      location: editForm.location,
      roomNumber: editForm.roomNumber,
      description: editForm.description,
      priority: editForm.priority
    });

    if (res.success) {
      toast.success('Complaint updated successfully.');
      setIsEditing(false);
    } else {
      toast.error(res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50/30 p-6 sm:p-8 rounded-2xl border border-blue-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider block mb-1">Student Dashboard</span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Welcome back, {currentUser.name}.</h2>
          <p className="text-sm text-slate-500 mt-1">Here are your complaint details.</p>
        </div>
        <Link
          to="/raise"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Raise New Complaint
        </Link>
      </div>

      {/* Stats Counter Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Total Filed</span>
            <div className="p-2 bg-slate-50 text-slate-500 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{totalCount}</p>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">In your historical logs</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Pending Approval</span>
            <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{pendingCount}</p>
          <span className="text-[10px] text-amber-500 font-mono mt-1 block">Awaiting admin allocation</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">In Progress</span>
            <div className="p-2 bg-indigo-50 text-indigo-500 rounded-lg">
              <Play className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{progressCount}</p>
          <span className="text-[10px] text-indigo-500 font-mono mt-1 block">Currently being resolved</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Resolved</span>
            <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{resolvedCount}</p>
          <span className="text-[10px] text-emerald-600 font-mono mt-1 block">Completed & verified</span>
        </div>
      </div>

      {/* Two Columns Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Complaints Listing (Col-span 2) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-800">Your Complaints</h3>
                <p className="text-xs text-slate-500 mt-0.5">Filter, view timelines, and manage pending complaints.</p>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="All">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Complaints List */}
            {filteredComplaints.length === 0 ? (
              <EmptyState 
                title="No complaints match your criteria" 
                description={totalCount === 0 ? "You have not filed any complaints yet." : "No records found. Try clearing your filters."}
              />
            ) : (
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-1">
                {filteredComplaints.map((c) => {
                  const isSelected = activeComplaint && activeComplaint.id === c.id;
                  return (
                    <div 
                      key={c.id} 
                      onClick={() => setSelectedId(c.id)}
                      className={`py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 cursor-pointer group transition-all rounded-lg px-3 -mx-3 ${
                        isSelected ? 'bg-blue-50/40 border border-blue-100/50' : 'hover:bg-slate-50/70 border border-transparent'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                            {c.id}
                          </span>
                          <h4 className="text-sm font-bold text-slate-800 truncate group-hover:text-blue-700 transition-colors">
                            {c.title}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-lg">
                          {c.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 text-[10px] text-slate-400 font-mono">
                          <span className="bg-slate-50 px-2 py-0.5 rounded border border-slate-200/50">
                            {c.category}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {c.location}, Rm {c.roomNumber}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {new Date(c.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3.5 self-end sm:self-center">
                        <div className="flex flex-col items-end gap-1.5">
                          <StatusBadge status={c.status} />
                          <PriorityBadge priority={c.priority} />
                        </div>
                        
                        {/* Action buttons (only allowed before assignment) */}
                        {c.status === 'Pending' && (
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => handleEditClick(c)}
                              title="Edit complaint details"
                              className="p-1.5 hover:bg-slate-200/60 hover:text-slate-700 text-slate-400 rounded-md transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(c.id)}
                              title="Delete complaint"
                              className="p-1.5 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-md transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Status Timeline Right Panel */}
        <div className="lg:col-span-1">
          {activeComplaint ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 sticky top-20">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <span className="text-[10px] font-bold font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  Status Timeline Tracker
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-2 truncate">
                  {activeComplaint.title}
                </h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Complaint ID: {activeComplaint.id}</p>
              </div>

              {/* Status Graphic Visual List */}
              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 font-mono uppercase">Details</h4>
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100/50 leading-relaxed mt-1.5">
                    {activeComplaint.description}
                  </p>
                </div>

                {/* Assigned Technician if available */}
                {activeComplaint.assignedToName ? (
                  <div className="p-3 bg-blue-50/30 rounded-lg border border-blue-100/30 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center">
                      {activeComplaint.assignedToName.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Assigned Technician</p>
                      <p className="text-[10px] text-slate-500">{activeComplaint.assignedToName} (Staff)</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center gap-2 text-slate-500">
                    <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[11px]">Pending assignment by administrator</span>
                  </div>
                )}
              </div>

              {/* Timeline Tree Component */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 font-mono uppercase mb-3">Timeline Logs</h4>
                <Timeline events={activeComplaint.timeline} />
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400 sticky top-20">
              <Eye className="w-8 h-8 stroke-[1.2] mx-auto mb-2" />
              <p className="text-xs font-semibold">Select a complaint to track its full history & resolution notes.</p>
            </div>
          )}
        </div>

      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Edit Complaint: {editForm.id}</h3>
              <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold font-mono"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
                    <select
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Priority *</label>
                    <select
                      value={editForm.priority}
                      onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Building/Location *</label>
                    <input
                      type="text"
                      required
                      value={editForm.location}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Room/Floor Number *</label>
                    <input
                      type="text"
                      required
                      value={editForm.roomNumber}
                      onChange={(e) => setEditForm({ ...editForm, roomNumber: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Detailed Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                  />
                </div>
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
