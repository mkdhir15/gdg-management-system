import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { GoogleMeet } from '../common/Icons';
import { MeetingModal } from './MeetingModal';
import { useAuth } from '../../context/AuthContext';
import { meetingService } from '../../services/api';
import { GDG_MENTEES } from '../../data/gdgData';
import { formatMeetingDateTime, isMeetingInPast } from '../../utils/meetUtils';
import {
  Video,
  Plus,
  Calendar,
  ArrowRight,
  ExternalLink,
  Users,
  CalendarCheck2,
} from 'lucide-react';

export const DashboardMeetingsSection = () => {
  const { currentUser, role } = useAuth();

  const isMentee = role === 'MENTEE';
  const isMentor = role === 'MENTOR';
  const canCreate = !isMentee;

  const activeMentee = isMentee
    ? GDG_MENTEES.find(
        (m) =>
          m.id === currentUser?.id ||
          m.name.toLowerCase() === currentUser?.name?.toLowerCase()
      ) || GDG_MENTEES.find((m) => m.name === 'Mohit') || GDG_MENTEES[0]
    : null;

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchUpcoming = async () => {
      try {
        const filters = {
          role,
          domain: isMentee ? activeMentee?.domain : isMentor ? currentUser?.domain : undefined,
          menteeId: activeMentee?.id,
          menteeName: activeMentee?.name,
          mentorId: currentUser?.id,
          mentorName: currentUser?.name,
          status: 'Scheduled',
        };
        const data = await meetingService.getMeetings(filters);
        if (active) {
          const upcoming = data.filter((m) => !isMeetingInPast(m.date));
          setMeetings(upcoming.slice(0, 3));
          setLoading(false);
        }
      } catch {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUpcoming();
    return () => {
      active = false;
    };
  }, [role, currentUser, activeMentee?.id, activeMentee?.domain, activeMentee?.name, isMentee, isMentor]);

  const handleSaved = (newMeeting) => {
    setMeetings((prev) => [newMeeting, ...prev]);
  };

  const meetingsUrl = `/${role.toLowerCase()}/meetings`;

  return (
    <div className="space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <GoogleMeet className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Google Meet Mentoring Syncs
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {canCreate && (
            <Button
              size="xs"
              variant="outline"
              icon={Plus}
              onClick={() => setIsModalOpen(true)}
            >
              Share Meet Link
            </Button>
          )}
          <Link
            to={meetingsUrl}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            All Meetings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
          Loading upcoming Google Meet sessions...
        </Card>
      ) : meetings.length === 0 ? (
        <Card className="p-6 text-center border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a]">
          <div className="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto">
            <CalendarCheck2 className="w-8 h-8 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-xs text-slate-800 dark:text-slate-200">
              No Upcoming Google Meet Sessions
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {isMentee
                ? 'Your assigned mentor has not scheduled any live calls right now. You can review past sprint recordings or check back later.'
                : 'Share an existing Google Meet link with your mentees to host 1-on-1 code reviews or track check-ins.'}
            </p>
            {canCreate && (
              <Button
                size="xs"
                icon={Plus}
                onClick={() => setIsModalOpen(true)}
                className="mt-1"
              >
                Schedule First Sync
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {meetings.map((m) => (
            <Card
              key={m.id}
              className="p-4 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a] flex flex-col justify-between hover:border-emerald-500/40 transition-all shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Badge variant="blue" size="xs">
                    {m.domain}
                  </Badge>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Scheduled
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 mb-1.5">
                  {m.title}
                </h3>

                <div className="space-y-1 text-xs text-slate-600 dark:text-slate-300 mb-3">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{formatMeetingDateTime(m.date, m.time)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Host: {m.organizer}</span>
                  </div>
                </div>

                {m.description && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                    {m.description}
                  </p>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[120px] font-mono">
                  {m.meetUrl}
                </span>

                <a
                  href={m.meetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00832d] hover:bg-[#006e26] text-white text-xs font-semibold shadow-xs transition-colors shrink-0"
                >
                  <Video className="w-3 h-3" />
                  <span>Join Meet</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {canCreate && (
        <MeetingModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};
