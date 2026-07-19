import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { StatusBadge, PriorityBadge, EmptyState, Timeline } from '../components/Common';
import { 
  Wrench, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Calendar, 
  Edit3, 
  CheckSquare, 
  MessageSquare,
  Eye,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export const MaintenanceDashboard = () => {
  const { complaints, currentUser, updateComplaintStatus } = useContext(AppContext);

  // Active status modal state
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('In Progress');
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Selected complaint for details drawer
  const [selectedDetailId, setSelectedDetailId] = useState(null);

  // Filter complaints assigned to active staff member
  const staffTasks = complaints.filter(
    (c) => c.assignedTo && c.assignedTo.toLowerCase() === currentUser.email.toLowerCase()
  );

  // Counters
  const assignedCount = staffTasks.length;
  const pendingCount = staffTasks.filter((c) => c.status === 'Assigned' || c.status === 'Pending').length;
  const inProgressCount = staffTasks.filter((c) => c.status === 'In Progress').length;
  const completedCount = staffTasks.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length;

  const handleUpdateClick = (complaint) => {
    setActiveComplaint(complaint);
    setSelectedStatus(complaint.status === 'Assigned' ? 'In Progress' : 'Resolved');
    setResolutionNotes(complaint.resolutionNotes || '');
    setIsUpdating(true);
  };

  const handleUpdateSubmit = (e) => {
    e.preventDefault();
    if (selectedStatus === 'Resolved' && !resolutionNotes.trim()) {
      toast.error('Resolution notes are mandatory when marking a complaint as resolved.');
      return;
    }

    updateComplaintStatus(activeComplaint.id, selectedStatus, resolutionNotes.trim());
    toast.success(`Complaint status successfully updated to "${selectedStatus}".`);
    setIsUpdating(false);
    setActiveComplaint(null);
  };

  // Find currently selected detail complaint
  const detailComplaint = staffTasks.find((c) => c.id === selectedDetailId) || staffTasks[0];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50/20 p-6 rounded-2xl border border-purple-100/60">
        <span className="text-[10px] font-bold font-mono text-purple-600 uppercase tracking-wider block mb-1">Maintenance Dashboard</span>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">{currentUser.name}</h2>
        <p className="text-sm text-slate-500 mt-1">
          Assigned Complaints
        </p>
      </div>

      {/* Metrics Card Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Total Allocated</span>
            <div className="p-2 bg-slate-50 text-slate-500 rounded-lg">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{assignedCount}</p>
          <span className="text-[10px] text-slate-400 font-mono mt-1 block">Lifetime complaints</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Awaiting Start</span>
            <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{pendingCount}</p>
          <span className="text-[10px] text-amber-500 font-mono mt-1 block">Assigned but not started</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">In Progress</span>
            <div className="p-2 bg-indigo-50 text-indigo-500 rounded-lg">
              <CheckSquare className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{inProgressCount}</p>
          <span className="text-[10px] text-indigo-500 font-mono mt-1 block">Undergoing active repairs</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider">Completed</span>
            <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-800 mt-2">{completedCount}</p>
          <span className="text-[10px] text-emerald-600 font-mono mt-1 block">Successfully resolved</span>
        </div>
      </div>

      {/* Two Column Layout: Task list & details panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Table of Tasks (Col-span 2) */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 shadow-xs p-6">
          <div className="mb-6">
            <h3 className="text-base font-bold text-slate-800">Your Assigned Work Orders</h3>
            <p className="text-xs text-slate-500 mt-0.5">Please update complaints to In-Progress once you arrive at the site, and Resolved when finished.</p>
          </div>

          {staffTasks.length === 0 ? (
            <EmptyState 
              title="No complaints assigned to you yet" 
              description="Administrator has not allocated any tasks to your account. Enjoy your downtime!" 
              icon={Wrench}
            />
          ) : (
            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold font-mono uppercase border-y border-slate-100">
                    <th className="py-3 px-6">ID</th>
                    <th className="py-3 px-4">Complaint Title</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {staffTasks.map((task) => (
                    <tr 
                      key={task.id} 
                      onClick={() => setSelectedDetailId(task.id)}
                      className={`hover:bg-slate-50/50 cursor-pointer transition-colors ${
                        detailComplaint && detailComplaint.id === task.id ? 'bg-blue-50/20' : ''
                      }`}
                    >
                      <td className="py-4 px-6 font-mono font-bold text-slate-400">{task.id}</td>
                      <td className="py-4 px-4 font-semibold text-slate-800">
                        <div className="truncate max-w-[150px]" title={task.title}>{task.title}</div>
                        <span className="text-[10px] font-mono text-slate-400">{task.category}</span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="truncate max-w-[120px]">{task.location}</div>
                        <span className="text-[10px] text-slate-400">Room {task.roomNumber}</span>
                      </td>
                      <td className="py-4 px-4">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        {task.status !== 'Resolved' && task.status !== 'Closed' ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateClick(task)}
                            className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-2.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-colors cursor-pointer border border-blue-200/50"
                          >
                            <Edit3 className="w-3 h-3" />
                            Update
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                            Closed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Complaint Detail Panel */}
        <div className="lg:col-span-1">
          {detailComplaint ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6 space-y-5 sticky top-20">
              <div className="border-b border-slate-100 pb-3">
                <span className="text-[10px] font-bold font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded">
                  Active Work Details
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-2">{detailComplaint.title}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Complaint ID: {detailComplaint.id}</p>
              </div>

              {/* Description and Image Preview */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase">Lodge Description</h4>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100/60 mt-1">
                    {detailComplaint.description}
                  </p>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase">Lodge Metadata</h4>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-500">
                    <div className="bg-slate-50/50 p-2 rounded border border-slate-100">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Raised By</span>
                      <span className="text-slate-700 truncate block font-sans font-semibold">{detailComplaint.createdByName}</span>
                    </div>
                    <div className="bg-slate-50/50 p-2 rounded border border-slate-100">
                      <span className="text-slate-400 block text-[9px] uppercase font-bold">Category</span>
                      <span className="text-slate-700 truncate block">{detailComplaint.category}</span>
                    </div>
                  </div>
                </div>

                {/* Optional attached support image */}
                {detailComplaint.image && (
                  <div>
                    <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase mb-1.5">Attached Evidence</h4>
                    <div className="relative rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-100">
                      <img src={detailComplaint.image} alt="Evidence photo" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>

              {/* Timeline status logs */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-[10px] font-bold font-mono text-slate-400 uppercase mb-3">Status Logs</h4>
                <Timeline events={detailComplaint.timeline} />
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl border border-dashed border-slate-200 p-8 text-center text-slate-400 sticky top-20">
              <Eye className="w-8 h-8 stroke-[1.2] mx-auto mb-2 animate-pulse" />
              <p className="text-xs font-semibold">Select a row in your task list to load full work details.</p>
            </div>
          )}
        </div>

      </div>

      {/* Update Status Modal */}
      {isUpdating && activeComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-6 py-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-blue-500" />
                Update Complaint: {activeComplaint.id}
              </h3>
              <button 
                type="button" 
                onClick={() => setIsUpdating(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer font-bold font-mono"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <span className="text-xs text-slate-400 block font-mono">COMPLAINT TITLE</span>
                  <p className="text-sm font-bold text-slate-800 truncate mt-0.5">{activeComplaint.title}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                    Select New Status *
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white cursor-pointer"
                  >
                    {activeComplaint.status === 'Assigned' && (
                      <option value="In Progress">In Progress (Work Initiated)</option>
                    )}
                    <option value="Resolved">Resolved (Repair Finished)</option>
                  </select>
                </div>

                {selectedStatus === 'Resolved' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 uppercase tracking-wider">
                      Technician Resolution Notes *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Explain what steps you took to resolve this problem (e.g. Cleared clogged drain line; Installed new wiring harness). This is visible to students and admin."
                      value={resolutionNotes}
                      onChange={(e) => setResolutionNotes(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white"
                    />
                    <p className="text-[10px] text-amber-600 flex items-start gap-1 mt-1 font-sans">
                      <AlertCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                      Resolution notes are mandatory and will be saved in the complaint record.
                    </p>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-150 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsUpdating(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
