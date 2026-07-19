import React from 'react';
import { 
  Clock, 
  UserCheck, 
  Play, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  AlertTriangle,
  UserRound
} from 'lucide-react';

/**
 * Status Badge with different styles for Pending, Assigned, In Progress, Resolved, Closed
 */
export const StatusBadge = ({ status }) => {
  let styles = '';
  let Icon = Clock;

  switch (status) {
    case 'Pending':
      styles = 'bg-amber-50 text-amber-700 border border-amber-200';
      Icon = Clock;
      break;
    case 'Assigned':
      styles = 'bg-blue-50 text-blue-700 border border-blue-200';
      Icon = UserCheck;
      break;
    case 'In Progress':
      styles = 'bg-indigo-50 text-indigo-700 border border-indigo-200';
      Icon = Play;
      break;
    case 'Resolved':
      styles = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      Icon = CheckCircle;
      break;
    case 'Closed':
      styles = 'bg-slate-100 text-slate-600 border border-slate-300';
      Icon = XCircle;
      break;
    default:
      styles = 'bg-slate-50 text-slate-600 border border-slate-200';
      Icon = Clock;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium tracking-wide shadow-xs ${styles}`}>
      <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
      {status}
    </span>
  );
};

/**
 * Priority Badge
 */
export const PriorityBadge = ({ priority }) => {
  let styles = '';
  switch (priority) {
    case 'High':
      styles = 'bg-red-50 text-red-700 border border-red-100';
      break;
    case 'Medium':
      styles = 'bg-amber-50 text-amber-700 border border-amber-100';
      break;
    case 'Low':
      styles = 'bg-slate-100 text-slate-700 border border-slate-200';
      break;
    default:
      styles = 'bg-slate-50 text-slate-600 border border-slate-200';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles}`}>
      {priority} Priority
    </span>
  );
};

/**
 * Custom Avatar component that displays a simple person icon (no backgrounds, initials, or images)
 */
export const Avatar = ({ size = 'md' }) => {
  const sizeMap = {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 60,
  };
  const pixelSize = sizeMap[size] || 40;

  return (
    <UserRound 
      size={pixelSize} 
      strokeWidth={1.5} 
      className="text-[#9CA3AF] flex-shrink-0" 
    />
  );
};

/**
 * Empty State for lists and tables
 */
export const EmptyState = ({ title = 'No data found', description = 'Try adjusting your filters or search terms.', icon: Icon = AlertCircle }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white rounded-xl border border-slate-100 shadow-sm max-w-md mx-auto my-6">
      <div className="p-3 bg-slate-50 text-slate-400 rounded-full mb-4">
        <Icon className="w-8 h-8 stroke-[1.5]" />
      </div>
      <h3 className="text-base font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  );
};

/**
 * Loading Spinner
 */
export const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };
  return (
    <div className="flex justify-center items-center p-8">
      <div className={`animate-spin rounded-full border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent ${sizes[size] || sizes.md}`}></div>
    </div>
  );
};

/**
 * Styled Rounded Card
 */
export const Card = ({ children, className = '', title, action }) => {
  return (
    <div className={`bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          {title && <h3 className="text-base font-semibold text-slate-800">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};

/**
 * Timeline component for complaint status tracking
 */
export const Timeline = ({ events = [] }) => {
  if (!events || events.length === 0) return null;

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {events.map((event, idx) => {
          let badgeBg = 'bg-slate-100 text-slate-500 border border-slate-200';
          if (event.status === 'Pending') badgeBg = 'bg-amber-100 text-amber-600 border border-amber-200';
          if (event.status === 'Assigned') badgeBg = 'bg-blue-100 text-blue-600 border border-blue-200';
          if (event.status === 'In Progress') badgeBg = 'bg-indigo-100 text-indigo-600 border border-indigo-200';
          if (event.status === 'Resolved') badgeBg = 'bg-emerald-100 text-emerald-600 border border-emerald-200';
          if (event.status === 'Closed') badgeBg = 'bg-slate-200 text-slate-600 border border-slate-300';

          return (
            <li key={idx}>
              <div className="relative pb-8">
                {idx !== events.length - 1 ? (
                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-150" aria-hidden="true" />
                ) : null}
                <div className="relative flex space-x-3">
                  <div>
                    <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-4 ring-white ${badgeBg}`}>
                      <Clock className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 pt-1.5">
                    <p className="text-sm font-semibold text-slate-800">
                      {event.status}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(event.timestamp).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    {event.note && (
                      <p className="text-sm text-slate-600 mt-1 bg-slate-50 p-2 rounded-md border border-slate-100/60 font-sans">
                        {event.note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/**
 * Confirmation Dialog Overlay
 */
export const ConfirmationDialog = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Confirm', cancelText = 'Cancel', isDanger = false }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-lg border border-slate-100 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-6">
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-full ${isDanger ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{message}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 focus:outline-none transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg focus:outline-none transition-colors ${
              isDanger 
                ? 'bg-red-600 hover:bg-red-700 active:bg-red-800' 
                : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
