import { useState, useEffect } from 'react';
import { DashboardHeader } from '../dashboard/DashboardHeader';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { GoogleMeet } from '../common/Icons';
import { MeetingCard } from './MeetingCard';
import { MeetingModal } from './MeetingModal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { meetingService } from '../../services/api';
import { GDG_DOMAINS, GDG_MENTEES } from '../../data/gdgData';
import { isMeetingInPast } from '../../utils/meetUtils';
import {
  Plus,
  Search,
  CalendarCheck2,
  CalendarX2,
} from 'lucide-react';

export const MeetingsView = () => {
  const { currentUser, role } = useAuth();
  const { toast } = useToast();

  const isMentee = role === 'MENTEE';
  const isMentor = role === 'MENTOR';
  const isAdminOrLead = role === 'ADMIN' || role === 'LEAD';
  const canCreate = !isMentee;

  // Active mentee details
  const activeMentee = isMentee
    ? GDG_MENTEES.find(
        (m) =>
          m.id === currentUser?.id ||
          m.name.toLowerCase() === currentUser?.name?.toLowerCase()
      ) || GDG_MENTEES.find((m) => m.name === 'Mohit') || GDG_MENTEES[0]
    : null;

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'past'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [meetingToEdit, setMeetingToEdit] = useState(null);

  useEffect(() => {
    let active = true;
    const fetchMeetings = async () => {
      try {
        const filters = {
          role,
          domain: isMentee ? activeMentee?.domain : isMentor ? currentUser?.domain : selectedDomain,
          menteeId: activeMentee?.id,
          menteeName: activeMentee?.name,
          mentorId: currentUser?.id,
          mentorName: currentUser?.name,
        };
        const data = await meetingService.getMeetings(filters);
        if (active) {
          setMeetings(data);
          setLoading(false);
        }
      } catch {
        if (active) {
          toast.error('Could not load meetings.');
          setLoading(false);
        }
      }
    };

    fetchMeetings();
    return () => {
      active = false;
    };
  }, [role, currentUser, selectedDomain, activeMentee?.id, activeMentee?.domain, activeMentee?.name, isMentee, isMentor, toast]);

  const handleEdit = (meeting) => {
    setMeetingToEdit(meeting);
    setIsModalOpen(true);
  };

  const handleCancelMeeting = async (meetingId) => {
    if (!window.confirm('Are you sure you want to cancel this scheduled Google Meet session?')) {
      return;
    }
    const res = await meetingService.cancelMeeting(meetingId);
    if (res.success) {
      toast.success('Meeting marked as cancelled.');
      setMeetings((prev) =>
        prev.map((m) => (m.id === meetingId ? { ...m, status: 'Cancelled' } : m))
      );
    } else {
      toast.error(res.error || 'Failed to cancel meeting.');
    }
  };

  const handleSaved = (savedMeeting) => {
    setMeetings((prev) => {
      const exists = prev.some((m) => m.id === savedMeeting.id);
      if (exists) {
        return prev.map((m) => (m.id === savedMeeting.id ? savedMeeting : m));
      }
      return [savedMeeting, ...prev];
    });
  };

  // Filter meetings by search query and tab
  const filteredMeetings = meetings.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.description && m.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const inPast = isMeetingInPast(m.date) || m.status === 'Completed';

    if (activeTab === 'upcoming') {
      return matchesSearch && !inPast;
    } else {
      return matchesSearch && inPast;
    }
  });

  const upcomingCount = meetings.filter(
    (m) => !isMeetingInPast(m.date) && m.status !== 'Completed'
  ).length;

  const pastCount = meetings.filter(
    (m) => isMeetingInPast(m.date) || m.status === 'Completed'
  ).length;

  // Authorization check for editing/cancelling individual cards
  const canManageMeeting = (m) => {
    if (isMentee) return false;
    if (isAdminOrLead) return true;
    if (isMentor) {
      return (
        m.organizerId === currentUser?.id ||
        m.organizer?.toLowerCase() === currentUser?.name?.toLowerCase()
      );
    }
    return false;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <DashboardHeader
        title={
          isMentee
            ? `Google Meet Track Sessions • ${activeMentee?.name}`
            : 'Google Meet Sessions & Track Syncs'
        }
        subtitle={
          isMentee
            ? `Direct video syncs with your mentor ${activeMentee?.mentorName || ''} and campus track leads.`
            : 'Create, manage, and distribute Google Meet video links for chapter mentoring sessions.'
        }
        actions={
          canCreate ? (
            <Button
              size="sm"
              icon={Plus}
              onClick={() => {
                setMeetingToEdit(null);
                setIsModalOpen(true);
              }}
            >
              Schedule Meet Sync
            </Button>
          ) : null
        }
      />

      {/* Integration Reality Notice */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#131b2a] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center shrink-0">
            <GoogleMeet className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white">
              Direct Google Meet Joining
            </h4>
            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
              Clicking <strong>Join Google Meet</strong> launches the validated video session directly in a new tab without hunting for WhatsApp links.
            </p>
          </div>
        </div>

        {canCreate && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 bg-slate-50 dark:bg-slate-800/40 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
            Link Sharing Mode (Paste meet.google.com URLs)
          </div>
        )}
      </div>

      {/* Filter and Tab Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Tabs */}
        <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-white dark:bg-[#131b2a] text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Upcoming Sessions ({upcomingCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'past'
                ? 'bg-white dark:bg-[#131b2a] text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            Past Sessions ({pastCount})
          </button>
        </div>

        {/* Search & Track Filter */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search meetings..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600 w-44 sm:w-56"
            />
          </div>

          {isAdminOrLead && (
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a] text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              <option value="All">All Tracks</option>
              {GDG_DOMAINS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Grid of Meetings */}
      {loading ? (
        <Card className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
          Loading Google Meet sessions...
        </Card>
      ) : filteredMeetings.length === 0 ? (
        <Card className="p-12 text-center border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a]">
          <div className="flex flex-col items-center justify-center gap-2.5 max-w-sm mx-auto">
            {activeTab === 'upcoming' ? (
              <CalendarCheck2 className="w-10 h-10 text-slate-300 dark:text-slate-600" />
            ) : (
              <CalendarX2 className="w-10 h-10 text-slate-300 dark:text-slate-600" />
            )}
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {activeTab === 'upcoming'
                ? 'No Upcoming Google Meet Sessions'
                : 'No Past Google Meet Sessions'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeTab === 'upcoming'
                ? isMentee
                  ? 'Your mentor or leads have not scheduled any upcoming Google Meet calls. You will see links here as soon as they are posted.'
                  : 'No upcoming mentoring calls scheduled. Click "Schedule Meet Sync" above to paste a Google Meet link and invite your mentees.'
                : 'Past meeting records and discussion archives will be stored here.'}
            </p>
            {canCreate && activeTab === 'upcoming' && (
              <Button
                size="sm"
                icon={Plus}
                onClick={() => {
                  setMeetingToEdit(null);
                  setIsModalOpen(true);
                }}
                className="mt-2"
              >
                Schedule Session
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMeetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              canManage={canManageMeeting(meeting)}
              onEdit={handleEdit}
              onCancel={handleCancelMeeting}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {canCreate && (
        <MeetingModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setMeetingToEdit(null);
          }}
          meetingToEdit={meetingToEdit}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
};
