import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { GoogleMeet } from '../common/Icons';
import {
  Calendar,
  User,
  Users,
  ExternalLink,
  Edit2,
  XCircle,
  Video,
} from 'lucide-react';
import { formatMeetingDateTime, isMeetingInPast } from '../../utils/meetUtils';

/**
 * Reusable MeetingCard Component
 * Displays Google Meet entry, date/time, agenda, and 1-click Join action.
 */
export const MeetingCard = ({
  meeting,
  canManage = false,
  onEdit,
  onCancel,
}) => {
  const isPast = isMeetingInPast(meeting.date) || meeting.status === 'Completed';
  const isCancelled = meeting.status === 'Cancelled';

  const statusVariant = isCancelled
    ? 'danger'
    : isPast
    ? 'neutral'
    : 'success';

  const formattedDateTime = formatMeetingDateTime(meeting.date, meeting.time);

  return (
    <Card className="p-5 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a] flex flex-col justify-between hover:border-blue-400/50 dark:hover:border-blue-500/30 transition-all">
      <div>
        {/* Header Badges */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="blue" size="xs">
              {meeting.domain || 'All Tracks'}
            </Badge>
            <Badge variant={statusVariant} size="xs" dot>
              {isCancelled ? 'Cancelled' : isPast ? 'Past Sync' : 'Upcoming Sync'}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <GoogleMeet className="w-4 h-4" />
            <span className="font-semibold text-slate-700 dark:text-slate-300 hidden sm:inline text-[11px]">
              Google Meet
            </span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
          {meeting.title}
        </h3>

        {/* Date, Time & Organizer */}
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-3.5">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {formattedDateTime}
            </span>
            {meeting.duration && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                ({meeting.duration})
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>
              Host:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {meeting.organizer}
              </strong>{' '}
              <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                ({meeting.organizerRole || 'Organizer'})
              </span>
            </span>
          </div>

          {meeting.attendeeMenteeNames && meeting.attendeeMenteeNames.length > 0 && (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">
                Audience: {meeting.attendeeMenteeNames.join(', ')}
              </span>
            </div>
          )}
        </div>

        {/* Description / Agenda */}
        {meeting.description && (
          <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800 mb-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {meeting.description}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 max-w-[200px]">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate font-mono">
            {meeting.meetUrl}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {canManage && !isCancelled && (
            <>
              <button
                type="button"
                onClick={() => onEdit(meeting)}
                aria-label={`Edit ${meeting.title}`}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Edit Meeting Details"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onCancel(meeting.id)}
                aria-label={`Cancel ${meeting.title}`}
                className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Cancel Meeting"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {isCancelled ? (
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 italic py-1 px-2">
              Session Cancelled
            </span>
          ) : (
            <a
              href={meeting.meetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#00832d] hover:bg-[#006e26] active:scale-[0.98] text-white text-xs font-semibold shadow-xs transition-all"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join Google Meet</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          )}
        </div>
      </div>
    </Card>
  );
};
