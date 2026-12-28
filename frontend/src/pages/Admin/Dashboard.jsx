import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { EventCard } from '../../components/events/EventCard';
import { AnnouncementCard } from '../../components/announcements/AnnouncementCard';
import { DashboardMeetingsSection } from '../../components/meetings/DashboardMeetingsSection';
import { NewComplaintModal } from '../../components/complaints/NewComplaintModal';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { useToast } from '../../context/ToastContext';
import {
  Users,
  GraduationCap,
  Sparkles,
  FolderGit2,
  Calendar,
  AlertCircle,
  Megaphone,
  ArrowRight,
  Layers,
  CheckCircle2,
  Clock,
  Check,
  X,
  Send,
  UserCheck,
  Shield,
  MessageSquare,
} from 'lucide-react';
import {
  dashboardService,
  projectService,
  eventService,
  announcementService,
  complaintService,
} from '../../services/api';

export const AdminDashboard = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [activeMembers, setActiveMembers] = useState([]);

  // Modals & Action State
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [meetingModalTarget, setMeetingModalTarget] = useState(null);
  const [announcementModalTarget, setAnnouncementModalTarget] = useState(null);
  const [complaintFilter, setComplaintFilter] = useState('all'); // 'all' | 'MENTOR' | 'MENTEE' | 'resolved'

  // Meeting modal form state
  const [meetingForm, setMeetingForm] = useState({
    date: '2026-10-09',
    time: '11:00 AM',
    mode: 'Google Meet (Online)',
    agenda: '',
  });

  // Announcement modal form state
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    message: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      const [s, p, e, a, mentorCmps, menteeIssues, m] = await Promise.all([
        dashboardService.getOverviewStats('ADMIN'),
        projectService.getProjects(),
        eventService.getEvents(),
        announcementService.getAnnouncements(),
        complaintService.getComplaints(),
        complaintService.getMenteeIssues(),
        dashboardService.getActivePortalMembers(),
      ]);
      setStats(s);
      setProjects(p);
      setEvents(e);
      setAnnouncements(a);
      const taggedComplaints = mentorCmps.map((item) => ({
        ...item,
        submittedByRole: 'MENTOR',
        roleLabel: 'Mentor',
        issueType: 'complaint',
      }));
      const taggedIssues = menteeIssues.map((item) => ({
        ...item,
        submittedByRole: 'MENTEE',
        roleLabel: 'Mentee',
        issueType: 'mentee_issue',
      }));
      setComplaints([...taggedComplaints, ...taggedIssues]);
      setActiveMembers(m);
    };
    fetchData();
  }, []);

  // Filter complaints based on active filter
  const filteredComplaints = useMemo(() => {
    if (complaintFilter === 'all') {
      return complaints.filter((c) => c.status !== 'Resolved');
    }
    if (complaintFilter === 'MENTOR') {
      return complaints.filter((c) => c.status !== 'Resolved' && (c.submittedByRole === 'MENTOR' || c.roleLabel === 'Mentor'));
    }
    if (complaintFilter === 'MENTEE') {
      return complaints.filter((c) => c.status !== 'Resolved' && (c.submittedByRole === 'MENTEE' || c.roleLabel === 'Mentee'));
    }
    if (complaintFilter === 'resolved') {
      return complaints.filter((c) => c.status === 'Resolved');
    }
    return complaints;
  }, [complaints, complaintFilter]);

  // Counts for filter pills
  const openCount = complaints.filter((c) => c.status !== 'Resolved').length;
  const mentorIssuesCount = complaints.filter((c) => c.status !== 'Resolved' && (c.submittedByRole === 'MENTOR' || c.roleLabel === 'Mentor')).length;
  const menteeIssuesCount = complaints.filter((c) => c.status !== 'Resolved' && (c.submittedByRole === 'MENTEE' || c.roleLabel === 'Mentee')).length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  // ACTION 1: Mark complaint or mentee issue as resolved
  const handleResolveComplaint = async (item) => {
    const res =
      item.issueType === 'mentee_issue'
        ? await complaintService.resolveMenteeIssue(item.id, 'Resolved by Admin')
        : await complaintService.resolveComplaint(item.id, 'Resolved by Admin');
    if (res.success) {
      setComplaints((prev) =>
        prev.map((c) =>
          c.id === item.id && c.issueType === item.issueType
            ? { ...c, status: 'Resolved', resolutionNotes: 'Resolved by Admin' }
            : c
        )
      );
      toast.success(`Item from ${item.submittedBy} marked as resolved.`);
    } else {
      toast.error(res.error || 'Could not resolve item.');
    }
  };

  // ACTION 2: Arrange Meeting
  const handleOpenArrangeMeeting = (complaint) => {
    setMeetingModalTarget(complaint);
    setMeetingForm({
      date: '2026-10-09',
      time: '11:00 AM',
      mode: 'Google Meet (Online)',
      agenda: `Resolution review for: ${complaint.subject || complaint.title}`,
    });
  };

  const handleConfirmMeeting = () => {
    if (!meetingModalTarget) return;
    toast.success(
      `Intervention sync scheduled with ${meetingModalTarget.submittedBy} on ${meetingForm.date} at ${meetingForm.time}. Calendar invitation queued.`
    );
    setMeetingModalTarget(null);
  };

  // ACTION 3: Create / Broadcast Announcement
  const handleOpenAnnouncement = (complaint) => {
    setAnnouncementModalTarget(complaint);
    setBroadcastForm({
      title: `Track Notice: ${complaint.domain || 'Chapter Directive'}`,
      message: `Directive addressing ${complaint.subject || complaint.title}. All members please review milestones and coordinate with ${complaint.submittedBy}.`,
    });
  };

  const handleConfirmAnnouncement = () => {
    if (!announcementModalTarget) return;
    toast.success(
      `Broadcast notice published for ${announcementModalTarget.domain || 'the chapter'}.`
    );
    setAnnouncementModalTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <DashboardHeader
        title="Admin Governance Dashboard"
        subtitle="Maharishi Markandeshwar (Deemed to be University) • Google Developer Groups System Overview"
        badge="Faculty Advisor / Admin"
        actions={
          <>
            <Link to="/admin/assignments">
              <Button variant="outline" size="sm">
                Manage Allocations
              </Button>
            </Link>
            <Button
              variant="danger"
              size="sm"
              icon={AlertCircle}
              onClick={() => setIsComplaintModalOpen(true)}
            >
              Log Issue / Grievance
            </Button>
          </>
        }
      />

      {/* Role Quick Actions */}
      <QuickActions role="ADMIN" />

      {/* 4 Primary System Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Faculty & Mentors"
          value={stats?.counts?.mentors ?? 0}
          subtitle="Active mentors in directory"
          icon={GraduationCap}
          accent="blue"
        />
        <StatCard
          title="Total Student Mentees"
          value={stats?.counts?.mentees ?? 0}
          subtitle="Active student mentees"
          icon={Sparkles}
          accent="green"
        />
        <StatCard
          title="Mentoring Domains"
          value={stats?.counts?.domains ?? 0}
          subtitle="Active chapter tracks"
          icon={Layers}
          accent="yellow"
        />
        <StatCard
          title="Active Projects"
          value={stats?.counts?.projects ?? projects.length}
          subtitle="Campus engineering solutions"
          icon={FolderGit2}
          accent="purple"
        />
      </div>

      {/* Primary Operations: Complaints & Issues (Left) + Active Portal Members (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COMPLAINTS & ISSUES (8 Cols on large screens) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Complaints &amp; Issues
                </h2>
                {openCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    {openCount} Open
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Unresolved issues submitted by mentors and mentees requiring administrative action.
              </p>
            </div>
            <Link
              to="/admin/complaints"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 self-start sm:self-auto shrink-0"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setComplaintFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 ${
                complaintFilter === 'all'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              All Open ({openCount})
            </button>
            <button
              onClick={() => setComplaintFilter('MENTOR')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 ${
                complaintFilter === 'MENTOR'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Mentor Issues ({mentorIssuesCount})
            </button>
            <button
              onClick={() => setComplaintFilter('MENTEE')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 ${
                complaintFilter === 'MENTEE'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Mentee Issues ({menteeIssuesCount})
            </button>
            <button
              onClick={() => setComplaintFilter('resolved')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 ${
                complaintFilter === 'resolved'
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Resolved ({resolvedCount})
            </button>
          </div>

          {/* Complaints List */}
          <div className="space-y-3">
            {filteredComplaints.length === 0 ? (
              <Card className="p-8 text-center border-slate-200 dark:border-slate-800">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No issues in this category
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  All mentoring tracks and escalations are running smoothly.
                </p>
              </Card>
            ) : (
              filteredComplaints.map((item) => {
                const isMentor = item.submittedByRole === 'MENTOR' || item.roleLabel === 'Mentor';
                const isResolved = item.status === 'Resolved';

                return (
                  <Card
                    key={item.id}
                    className={`p-4 border transition-all duration-150 ${
                      isResolved
                        ? 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-80'
                        : item.priority === 'High'
                        ? 'border-rose-200/80 dark:border-rose-900/40 bg-white dark:bg-[#131b2a]'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131b2a]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      {/* Person Details */}
                      <div className="flex items-start gap-3">
                        <ProfileAvatar
                          src={item.profileImage || item.avatar}
                          name={item.submittedBy}
                          size="md"
                          className="shrink-0 rounded-full ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {item.submittedBy}
                            </span>
                            <span className="text-[11px] text-slate-400">•</span>
                            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                              {item.roleLabel || (isMentor ? 'Mentor' : 'Mentee')} · {item.domain || 'Track'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {/* Role Label distinction */}
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                                isMentor
                                  ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                                  : 'bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                              }`}
                            >
                              {isMentor ? 'Mentor Issue' : 'Mentee Issue'}
                            </span>

                            {/* Priority Badge */}
                            <span
                              className={`px-1.5 py-0.5 text-[10px] font-medium rounded ${
                                item.priority === 'High'
                                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                                  : item.priority === 'Medium'
                                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {item.priority} Priority
                            </span>

                            {/* Status Indicator */}
                            <span className="flex items-center gap-1 text-[11px] font-medium">
                              {isResolved ? (
                                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  Resolved
                                </span>
                              ) : (
                                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                  Open
                                </span>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Date / Time */}
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 self-start shrink-0">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.date} {item.time && `• ${item.time}`}</span>
                      </div>
                    </div>

                    {/* Complaint Details */}
                    <div className="mt-3 pl-0 sm:pl-11">
                      <h3 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {item.subject || item.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Resolution Note if resolved */}
                      {isResolved && item.resolutionNotes && (
                        <div className="mt-2.5 p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60">
                          <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
                            <strong>Official Resolution:</strong> {item.resolutionNotes}
                          </p>
                        </div>
                      )}

                      {/* Administrative Action Buttons */}
                      {!isResolved && (
                        <div className="mt-3 flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80">
                          <Button
                            variant="outline"
                            size="xs"
                            icon={Calendar}
                            onClick={() => handleOpenArrangeMeeting(item)}
                          >
                            Arrange Meeting
                          </Button>
                          <Button
                            variant="outline"
                            size="xs"
                            icon={Megaphone}
                            onClick={() => handleOpenAnnouncement(item)}
                          >
                            Announcement
                          </Button>
                          <Button
                            variant="secondary"
                            size="xs"
                            icon={Check}
                            onClick={() => handleResolveComplaint(item)}
                          >
                            Mark as Resolved
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>

        {/* ACTIVE PORTAL MEMBERS (4-5 Cols on large screens) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Chapter Leadership & Roster
                </h2>
                <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {activeMembers.length} Enrolled
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Registered student leads, faculty mentors, and mentees.
              </p>
            </div>
            <Link
              to="/admin/assignments"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 shrink-0"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Compact Member Cards List */}
          <Card className="p-2 border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[520px] overflow-y-auto">
            {activeMembers.map((member) => {
              const roleBadgeColor = {
                Admin: 'blue',
                Lead: 'yellow',
                Mentor: 'green',
                Mentee: 'purple',
              }[member.role] || 'gray';

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="shrink-0">
                      <ProfileAvatar
                        src={member.profileImage || member.avatar}
                        name={member.name}
                        size="sm"
                        className="rounded-full ring-1 ring-slate-200 dark:ring-slate-700"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                        {member.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {member.domain || member.role}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    <Badge variant={roleBadgeColor} size="xs">
                      {member.role}
                    </Badge>
                    <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-slate-500">
                      {member.department ? member.department.split(' - ')[0] : 'MM(DU)'}
                    </span>
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      </div>

      {/* SYSTEM OVERVIEW: Track Allocation Matrix */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Domain Mentoring Allocation Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Supervisory overview of mentor and student distribution across the 4 chapter tracks.
            </p>
          </div>
          <Link
            to="/admin/assignments"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Assignment Roster <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GDG_DOMAINS.map((domain) => (
            <Card key={domain.id} className="p-4 border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {domain.name}
                </span>
                <Badge variant={domain.color === 'blue' ? 'blue' : domain.color === 'green' ? 'green' : domain.color === 'yellow' ? 'yellow' : 'purple'}>
                  {domain.progress}%
                </Badge>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Mentor:</span>{' '}
                  {domain.mentorNames.join(', ')}
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Mentees ({domain.menteeNames.length}):</span>{' '}
                  {domain.menteeNames.join(', ')}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Mentoring & Google Meet Syncs */}
      <DashboardMeetingsSection />

      {/* Projects, Events & Announcements Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Campus Projects (1.5 / 2 cols equivalent) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Campus Projects
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Initiatives currently under development across the 4 chapter domains.
              </p>
            </div>
            <Link
              to="/admin/projects"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              All Projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.slice(0, 2).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </div>

        {/* Chapter Announcements Bulletin */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Announcements
            </h2>
            <Link
              to="/admin/announcements"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {announcements.slice(0, 2).map((ann) => (
              <AnnouncementCard key={ann.id} announcement={ann} />
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Events Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Chapter Events
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Workshops, study jams, and technical hackathons scheduled at MMDU.
            </p>
          </div>
          <Link
            to="/admin/events"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            All Events <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {events.slice(0, 2).map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>

      {/* MODAL 1: Log Issue / Grievance */}
      <NewComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        onCreated={(newC) => {
          setComplaints((prev) => [newC, ...prev]);
          toast.success('Grievance logged successfully.');
        }}
      />

      {/* MODAL 2: Arrange Meeting Intervention Modal */}
      {meetingModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#131b2a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Arrange Intervention Meeting
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Direct sync with {meetingModalTarget.submittedBy}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setMeetingModalTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Regarding Issue
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {meetingModalTarget.subject || meetingModalTarget.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Participant: {meetingModalTarget.submittedBy} ({meetingModalTarget.roleLabel || 'Member'} • {meetingModalTarget.domain || 'Track'})
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proposed Date
                </label>
                <input
                  type="date"
                  value={meetingForm.date}
                  onChange={(e) => setMeetingForm({ ...meetingForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Proposed Time Slot
                </label>
                <input
                  type="text"
                  value={meetingForm.time}
                  onChange={(e) => setMeetingForm({ ...meetingForm, time: e.target.value })}
                  placeholder="e.g. 11:00 AM - 11:30 AM"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Venue / Meeting Medium
                </label>
                <select
                  value={meetingForm.mode}
                  onChange={(e) => setMeetingForm({ ...meetingForm, mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Google Meet (Online)">Google Meet (Online)</option>
                  <option value="Lab 4 Workstation Hub">Lab 4 Workstation Hub</option>
                  <option value="Faculty Cabin (Room 214)">Faculty Cabin (Room 214)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMeetingModalTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={Send}
                onClick={handleConfirmMeeting}
              >
                Schedule &amp; Notify
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Announcement / Directive Broadcast Modal */}
      {announcementModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#131b2a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Publish Track Directive
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Broadcast notice to {announcementModalTarget.domain || 'track members'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setAnnouncementModalTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bulletin Title
                </label>
                <input
                  type="text"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Directive Content
                </label>
                <textarea
                  rows={4}
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <Link
                to="/admin/announcements"
                onClick={() => setAnnouncementModalTarget(null)}
                className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
              >
                Open Announcements Manager →
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAnnouncementModalTarget(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Send}
                  onClick={handleConfirmAnnouncement}
                >
                  Broadcast Notice
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
