import React from 'react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { AlertCircle, Calendar, CheckCircle2, Clock, User } from 'lucide-react';

const STATUS_CONFIG = {
  Pending: { variant: 'yellow', text: 'Pending Investigation', icon: Clock },
  'Under Investigation': { variant: 'blue', text: 'In Review', icon: Clock },
  Resolved: { variant: 'green', text: 'Resolved', icon: CheckCircle2 },
};

const PRIORITY_CONFIG = {
  High: 'red',
  Medium: 'yellow',
  Low: 'gray',
};

export const ComplaintCard = ({ complaint }) => {
  const statusInfo = STATUS_CONFIG[complaint.status] || {
    variant: 'gray',
    text: complaint.status,
  };
  const StatusIcon = statusInfo.icon || AlertCircle;

  return (
    <Card className="p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-150 border-slate-200 dark:border-slate-800">
      <div className="flex items-start justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2">
          <Badge variant={statusInfo.variant} size="sm" dot>
            {statusInfo.text}
          </Badge>
          <Badge
            variant={PRIORITY_CONFIG[complaint.priority] || 'gray'}
            size="sm"
          >
            {complaint.priority} Priority
          </Badge>
          <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
            {complaint.category}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>{complaint.date}</span>
        </div>
      </div>

      <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug">
        {complaint.subject}
      </h3>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
        {complaint.description}
      </p>

      {/* Resolution Notes if available */}
      {complaint.resolutionNotes && (
        <div className="mb-4 p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 rounded-lg">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider block mb-1">
            Official Resolution / Action Note
          </span>
          <p className="text-xs text-slate-700 dark:text-slate-300 italic">
            "{complaint.resolutionNotes}"
          </p>
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-slate-400" />
          <span>
            Submitted by <strong className="text-slate-800 dark:text-slate-200 font-semibold">{complaint.submittedBy}</strong> ({complaint.submittedByRole})
          </span>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Target: <strong className="text-slate-700 dark:text-slate-300">{complaint.targetRole}</strong>
        </span>
      </div>
    </Card>
  );
};
