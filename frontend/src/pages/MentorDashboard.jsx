import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from '../components/portal/RoleSidebar';
import { StatWidget } from '../components/portal/StatWidget';
import { TaskTable } from '../components/portal/TaskTable';
import { MeetingCard } from '../components/portal/MeetingCard';
import { IssueModal } from '../components/portal/IssueModal';
import { PillBadge } from '../components/common/PillBadge';
import { Button } from '../components/common/Button';
import { GDG_DOMAINS, GDG_MENTORS, GDG_MENTEES, GDG_TASKS, GDG_MEETINGS } from '../data/gdgData';
import {
  Users,
  GitPullRequest,
  CheckCircle2,
  Clock,
  Video,
  ShieldAlert,
  Plus,
  Star,
  FileCode2,
  ExternalLink
} from 'lucide-react';

export const MentorDashboard = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedTaskForReview, setSelectedTaskForReview] = useState(null);
  const [reviewScore, setReviewScore] = useState(5);
  const [reviewFeedback, setReviewFeedback] = useState('');

  // Mentor's domain resolution
  const mentorDomain = currentUser?.domain || 'Web Development';
  const domainInfo = GDG_DOMAINS.find(
    (d) => d.name.toLowerCase() === mentorDomain.toLowerCase()
  ) || GDG_DOMAINS[0];

  // Roster of assigned mentees for this domain
  const assignedMentees = GDG_MENTEES.filter(
    (m) => m.domainId === domainInfo.id || domainInfo.menteeNames?.includes(m.name)
  );

  // Local state for tasks
  const [tasks, setTasks] = useState(() => {
    const domainTasks = GDG_TASKS.filter(
      (t) => t.domain?.toLowerCase() === mentorDomain.toLowerCase()
    );
    return domainTasks.length > 0
      ? domainTasks
      : [
          {
            id: 'task-201',
            title: 'Implement Dark / Light Theme Switching Context',
            description: 'Apply strict zinc/slate semantic tokens to document root.',
            domain: mentorDomain,
            assignee: assignedMentees[0]?.name || 'Vanshika',
            sprint: 'Sprint 2',
            dueDate: 'Oct 20, 2026',
            prUrl: 'https://github.com/gdgocmmdu/frontend/pull/42',
            prNumber: '42',
            status: 'REVIEW',
          },
          {
            id: 'task-202',
            title: 'Design Google Meet Pill Card and Copy Action',
            description: 'Provide single-click meeting entrance for campus sprint sessions.',
            domain: mentorDomain,
            assignee: assignedMentees[1]?.name || 'Suraj',
            sprint: 'Sprint 2',
            dueDate: 'Oct 21, 2026',
            prUrl: 'https://github.com/gdgocmmdu/frontend/pull/45',
            prNumber: '45',
            status: 'REVIEW',
          },
          {
            id: 'task-203',
            title: 'API Schema Normalization for Django REST Backend',
            description: 'Standardize payload responses for member directory.',
            domain: mentorDomain,
            assignee: assignedMentees[2]?.name || 'Dhruv',
            sprint: 'Sprint 2',
            dueDate: 'Oct 23, 2026',
            prUrl: '',
            prNumber: '',
            status: 'IN_PROGRESS',
          },
        ];
  });

  // Local state for meetings
  const [meetings, setMeetings] = useState(() => {
    const domainMeetings = GDG_MEETINGS.filter(
      (m) => m.domain?.toLowerCase() === mentorDomain.toLowerCase()
    );
    return domainMeetings.length > 0
      ? domainMeetings
      : [
          {
            id: 'mentor-meet-1',
            title: `${mentorDomain} Sprint 2 Code Review & Architecture Sync`,
            domain: mentorDomain,
            date: 'Today, Oct 17, 2026',
            time: '6:30 PM - 7:30 PM IST',
            host: currentUser?.name || 'Harsh',
            meetUrl: 'https://meet.google.com/gdg-web-sync',
            status: 'Confirmed',
            attendees: [currentUser?.name || 'Harsh', ...domainInfo.menteeNames],
          },
        ];
  });

  const handleOpenReview = (task) => {
    setSelectedTaskForReview(task);
    setReviewScore(5);
    setReviewFeedback('Great attention to design tokens. Code is clean and meets all sprint benchmarks.');
    setReviewModalOpen(true);
  };

  const handleApprovePr = () => {
    if (!selectedTaskForReview) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTaskForReview.id
          ? { ...t, status: 'COMPLETED' }
          : t
      )
    );
    setReviewModalOpen(false);
  };

  const handleRequestChanges = () => {
    if (!selectedTaskForReview) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === selectedTaskForReview.id
          ? { ...t, status: 'CHANGES_REQUESTED' }
          : t
      )
    );
    setReviewModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0D0E] text-slate-900 dark:text-zinc-100 flex transition-colors selection:bg-[#1A73E8]/20 selection:text-[#1A73E8]">
      {/* Role Navigation Sidebar */}
      <RoleSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenIssueModal={() => setComplaintModalOpen(true)}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto text-left">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PillBadge variant="green" size="xs" dot uppercase>
                Technical Mentor Portal
              </PillBadge>
              <span className="text-xs text-slate-400 dark:text-zinc-500">•</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                {mentorDomain}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
              Welcome, {currentUser?.name || 'Mentor'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              pill
              icon={ShieldAlert}
              onClick={() => setComplaintModalOpen(true)}
              className="text-amber-600 dark:text-[#F4B400] border-amber-300 dark:border-amber-800"
            >
              Raise Confidential Complaint
            </Button>
          </div>
        </div>

        {/* 1. Key Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatWidget
            label="Assigned Mentees"
            value={domainInfo.menteeNames?.length || 3}
            subtitle={`${domainInfo.name} cohort`}
            accent="green"
            icon={Users}
          />
          <StatWidget
            label="PRs Awaiting Review"
            value={tasks.filter((t) => t.status === 'REVIEW').length}
            subtitle="Needs mentor sign-off"
            accent="yellow"
            icon={GitPullRequest}
          />
          <StatWidget
            label="Scheduled Meetings"
            value={meetings.length}
            subtitle="Active sprint syncs"
            accent="blue"
            icon={Video}
          />
          <StatWidget
            label="Domain Progress"
            value={`${domainInfo.progress || 82}%`}
            subtitle="Sprint 2 on schedule"
            accent="green"
            icon={CheckCircle2}
          />
        </div>

        {/* 2. Roster of Assigned Mentees */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Assigned Mentees Roster ({domainInfo.menteeNames?.length || 0})
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Direct oversight and individual sprint health for {domainInfo.name}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {domainInfo.menteeNames?.map((menteeName, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-4 shadow-xs flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center font-bold text-xs text-[#0F9D58]">
                      {menteeName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                        {menteeName}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {domainInfo.name}
                      </p>
                    </div>
                  </div>

                  <PillBadge variant="green" size="xs" dot>
                    On Track
                  </PillBadge>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400 mb-3 pt-2 border-t border-slate-100 dark:border-zinc-800/60">
                  <div className="flex justify-between">
                    <span>Active Sprint Tasks:</span>
                    <strong className="text-slate-800 dark:text-zinc-200">1 In Progress</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Meeting Attendance:</span>
                    <strong className="text-slate-800 dark:text-zinc-200">100%</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/60">
                  <Button
                    variant="outline"
                    size="xs"
                    pill
                    className="w-full justify-center"
                    onClick={() => {
                      setSelectedTaskForReview(tasks[0]);
                      setReviewModalOpen(true);
                    }}
                  >
                    View Submissions
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Task Assignment & PR Code Review Scorecard */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                PR Code Review Scorecard & Task Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Review submitted code, verify git deliverables, and approve milestones.
              </p>
            </div>
          </div>

          <TaskTable
            tasks={tasks}
            role="mentor"
            onReviewPR={handleOpenReview}
          />
        </section>

        {/* 4. Scheduled Meeting Management */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Domain Sprint Meetings
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Scheduled technical mentoring sessions with direct Google Meet entrance.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>
        </section>
      </main>

      {/* Raise Confidential Complaint Modal (Mentors, Lead, Admin only) */}
      <IssueModal
        isOpen={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        type="confidential_complaint"
        onSubmit={(complaint) => {
          console.log('Confidential complaint logged:', complaint);
        }}
      />

      {/* PR Code Review Modal */}
      {reviewModalOpen && selectedTaskForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121517] p-6 max-w-lg w-full text-left shadow-xl">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <PillBadge variant="yellow" size="xs" dot>
                  PR Code Review Scorecard
                </PillBadge>
                <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 mt-1">
                  {selectedTaskForReview.title}
                </h3>
              </div>
              <span className="font-mono text-xs text-slate-500 dark:text-zinc-400">
                Assignee: {selectedTaskForReview.assignee}
              </span>
            </div>

            {selectedTaskForReview.prUrl && (
              <div className="mb-4 p-2.5 rounded-lg bg-slate-50 dark:bg-[#181C1F] border border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-600 dark:text-zinc-400 truncate max-w-xs">
                  {selectedTaskForReview.prUrl}
                </span>
                <a
                  href={selectedTaskForReview.prUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#1A73E8] font-semibold hover:underline"
                >
                  <span>Open PR</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Quality Score (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewScore(star)}
                      className="p-1 text-amber-500 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewScore ? 'fill-amber-500' : 'text-slate-300 dark:text-zinc-700'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 ml-2">
                    {reviewScore} / 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  Mentor Feedback & Architecture Notes
                </label>
                <textarea
                  rows={3}
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                pill
                onClick={() => setReviewModalOpen(false)}
              >
                Close
              </Button>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  pill
                  onClick={handleRequestChanges}
                  className="text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-900"
                >
                  Request Changes
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  pill
                  onClick={handleApprovePr}
                  className="bg-[#0F9D58] hover:bg-[#0c7c45]"
                >
                  Approve Deliverable
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorDashboard;
