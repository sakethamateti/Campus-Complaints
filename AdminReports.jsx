import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  BarChart3, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  Users, 
  AlertTriangle, 
  Heart,
  Database
} from 'lucide-react';
import { Card } from '../components/Common';

export const AdminReports = () => {
  const { complaints, staff, students } = useContext(AppContext);

  const total = complaints.length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const closed = complaints.filter(c => c.status === 'Closed').length;
  const totalCompleted = resolved + closed;

  // Priority Breakdown Calculations
  const highCount = complaints.filter(c => c.priority === 'High').length;
  const mediumCount = complaints.filter(c => c.priority === 'Medium').length;
  const lowCount = complaints.filter(c => c.priority === 'Low').length;

  const getPercent = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  // Compute Active workloads per technician
  const technicianWorkloads = staff.map(st => {
    const activeTasks = complaints.filter(
      c => c.assignedTo === st.email && (c.status === 'Assigned' || c.status === 'In Progress')
    ).length;
    const completedTasks = complaints.filter(
      c => c.assignedTo === st.email && (c.status === 'Resolved' || c.status === 'Closed')
    ).length;
    return { name: st.name, specialty: st.specialty, active: activeTasks, completed: completedTasks };
  });

  // Recent complaint history timeline list (Derived dynamically by flattening complaint timeline histories)
  const historyLogs = complaints
    .flatMap(c => c.timeline.map(t => ({ 
      id: c.id, 
      title: c.title, 
      category: c.category,
      status: t.status, 
      timestamp: t.timestamp, 
      note: t.note 
    })))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div>
        <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider">Campus Reports</span>
        <h2 className="text-xl font-bold text-slate-800 leading-tight">Campus Complaint Reports</h2>
        <p className="text-xs text-slate-500 mt-1">Review complaint urgency breakdown, technician workload distribution, and history logs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Stats Column (Col-span 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Complaint urgency indicators */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-50 pb-3 mb-5">Urgency Classification Overview</h3>

            <div className="space-y-4">
              {/* High */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-red-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> High Priority (Hazardous/Critical)
                  </span>
                  <span className="font-mono text-slate-500">{highCount} complaints ({getPercent(highCount)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-full rounded-full" style={{ width: `${getPercent(highCount)}%` }} />
                </div>
              </div>

              {/* Medium */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-amber-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Medium Priority (Standard Service)
                  </span>
                  <span className="font-mono text-slate-500">{mediumCount} complaints ({getPercent(mediumCount)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: `${getPercent(mediumCount)}%` }} />
                </div>
              </div>

              {/* Low */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5" /> Low Priority (Cosmetic Repairs)
                  </span>
                  <span className="font-mono text-slate-500">{lowCount} complaints ({getPercent(lowCount)}%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className="bg-slate-400 h-full rounded-full" style={{ width: `${getPercent(lowCount)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Technician Workload Table */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-xs p-6">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-50 pb-3 mb-4 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-500" />
              Technician Workforce Overview
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold font-mono uppercase border-y border-slate-100">
                    <th className="py-2.5 px-4">Technician</th>
                    <th className="py-2.5 px-4 text-center">Active Complaints</th>
                    <th className="py-2.5 px-4 text-center">Completed Complaints</th>
                    <th className="py-2.5 px-4 text-right">Duty Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs text-slate-600">
                  {technicianWorkloads.map(tech => (
                    <tr key={tech.name} className="hover:bg-slate-50/20">
                      <td className="py-3 px-4 font-bold text-slate-800">
                        {tech.name}
                        <span className="block text-[9px] font-mono text-slate-400 uppercase font-bold">{tech.specialty}</span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-indigo-600">{tech.active} Active</td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-emerald-600">{tech.completed} Resolved</td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                        <span className="font-mono text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase border border-emerald-100">On Duty</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Complaint History logs list (Col-span 1) */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-100 shadow-xs p-6">
          <div className="border-b border-slate-100 pb-3 mb-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-blue-500" />
              Complaint History Logs
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Real-time dynamic tracking of complaint transitions.</p>
          </div>

          <div className="space-y-6 max-h-[500px] overflow-y-auto pr-1">
            {historyLogs.map((log, idx) => (
              <div key={idx} className="relative pl-5 border-l-2 border-slate-100">
                <div className="absolute top-1.5 -left-1.5 w-3 h-3 rounded-full bg-blue-500 border-2 border-white" />
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
                  <span className="font-mono font-bold text-[10px] text-slate-400 bg-slate-50 border border-slate-150 px-1 rounded">
                    {log.id}
                  </span>
                  {log.status}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {new Date(log.timestamp).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
                {log.note && (
                  <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-2 rounded-md border border-slate-100/60 mt-1 font-sans">
                    {log.note}
                  </p>
                )}
              </div>
            ))}

            {historyLogs.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6">No historical records in complaint logs.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
