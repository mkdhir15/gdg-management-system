import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from '../components/portal/RoleSidebar';
import { StatWidget } from '../components/portal/StatWidget';
import { TaskTable } from '../components/portal/TaskTable';
import { MeetingCard } from '../components/portal/MeetingCard';
import { IssueModal } from '../components/portal/IssueModal';
import { PillBadge } from '../components/common/PillBadge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { GDG_DOMAINS, GDG_MENTORS, GDG_TASKS, GDG_MEETINGS } from '../data/gdgData';
import {
  GitPullRequest,
  CheckCircle2,
  Clock,
  Video,
  User,
  Mail,
  ExternalLink,
  BookOpen,
  Calendar,
  AlertCircle,
  FileCode2,
  Sparkles
} from 'lucide-react';

export const MenteeDashboard = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [prModalOpen, setPrModalOpen] = useState(false);
  const [activeTaskForPr, setActiveTaskForPr] = useState(null);
  const [prUrlInput, setPrUrlInput] = useState('');

  // Mentee's domain and mentor resolution
  const userDomainName = currentUser?.domain || 'Web Development';
  const domainInfo = GDG_DOMAINS.find(
    (d) => d.name.toLowerCase() === userDomainName.toLowerCase()
  ) || GDG_DOMAINS[0];

  const assignedMentor = GDG_MENTORS.find(
    (m) => m.domainId === domainInfo.id
  ) || GDG_MENTORS[0];

  // Local state for tasks
  const [tasks, setTasks] = useState(() => {
    const domainTasks = GDG_TASKS.filter(
      (t) => t.domain?.toLowerCase() === userDomainName.toLowerCase()
    );
    return domainTasks.length > 0
      ? domainTasks
      : [
          {
            id: 'task-101',
            title: 'Build Responsive Navigation & Dark Mode Hook',
            description: 'Implement semantic dark tokens and mobile drawer using Tailwind CSS.',
            domain: userDomainName,
            assignee: currentUser?.name || 'Mohit',
            sprint: 'Sprint 2',
            dueDate: 'Oct 20, 2026',
            prUrl: 'https://github.com/gdgocmmdu/frontend/pull/42',
            prNumber: '42',
            status: 'REVIEW',
          },
          {
            id: 'task-102',
            title: 'Integrate Google Meet 1-Click Launch Component',
            description: 'Add auto-join and clipboard copy handlers for upcoming mentoring syncs.',
            domain: userDomainName,
            assignee: currentUser?.name || 'Mohit',
            sprint: 'Sprint 2',
            dueDate: 'Oct 22, 2026',
            prUrl: '',
            prNumber: '',
            status: 'IN_PROGRESS',
          },
          {
            id: 'task-103',
            title: 'Unit Test Auth State & Role Gate Redirection',
            description: 'Validate role siloing and prevent unauthorized tab leakage.',
            domain: userDomainName,
            assignee: currentUser?.name || 'Mohit',
            sprint: 'Sprint 1',
            dueDate: 'Oct 14, 2026',
            prUrl: 'https://github.com/gdgocmmdu/frontend/pull/38',
            prNumber: '38',
            status: 'COMPLETED',
          },
        ];
  });

  // Local state for meetings
  const [meetings, setMeetings] = useState(() => {
    const domainMeetings = GDG_MEETINGS.filter(
      (m) => m.domain?.toLowerCase() === userDomainName.toLowerCase()
    );
    return domainMeetings.length > 0
      ? domainMeetings
      : [
          {
            id: 'meet-1',
            title: `${userDomainName} Sprint 2 Code Review & Architecture Sync`,
            domain: userDomainName,
            date: 'Today, Oct 17, 2026',
            time: '6:30 PM - 7:30 PM IST',
            host: assignedMentor.name,
            meetUrl: 'https://meet.google.com/gdg-web-sync',
            status: 'Confirmed',
            attendees: [currentUser?.name || 'Mohit', assignedMentor.name, 'Vanshika', 'Suraj'],
          },
          {
            id: 'meet-2',
            title: '1-on-1 Milestone Check-in & Blocker Resolution',
            domain: userDomainName,
            date: 'Tomorrow, Oct 18, 2026',
            time: '5:00 PM - 5:30 PM IST',
            host: assignedMentor.name,
            meetUrl: 'https://meet.google.com/gdg-mentor-1on1',
            status: 'Scheduled',
            attendees: [currentUser?.name || 'Mohit', assignedMentor.name],
          },
        ];
  });

  const handleOpenPrModal = (task) => {
    setActiveTaskForPr(task);
    setPrUrlInput(task.prUrl || '');
    setPrModalOpen(true);
  };

  const handleSavePr = (e) => {
    e.preventDefault();
    if (!activeTaskForPr) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === activeTaskForPr.id
          ? {
              ...t,
              prUrl: prUrlInput,
              prNumber: prUrlInput.match(/\d+$/)?.[0] || '55',
              status: 'REVIEW',
            }
          : t
      )
    );
    setPrModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0D0E] text-slate-900 dark:text-zinc-100 flex transition-colors selection:bg-[#1A73E8]/20 selection:text-[#1A73E8]">
      {/* Role Navigation Sidebar */}
      <RoleSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenIssueModal={() => setIssueModalOpen(true)}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto text-left">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PillBadge variant="blue" size="xs" dot uppercase>
                Mentee Workspace
              </PillBadge>
              <span className="text-xs text-slate-400 dark:text-zinc-500">•</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                {userDomainName}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
              Welcome back, {currentUser?.name || 'Mentee'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              pill
              icon={AlertCircle}
              onClick={() => setIssueModalOpen(true)}
            >
              Raise Meeting Issue
            </Button>
          </div>
        </div>

        {/* 1. Assigned Domain & Mentor Spotlight Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Domain Track Card (7 cols) */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-wider uppercase text-[#1A73E8]">
                  Enrolled Domain Track
                </span>
                <PillBadge variant="green" size="xs" dot>
                  Active Sprint 2
                </PillBadge>
              </div>

              <h3 className="text-xl font-bold text-slate-900 dark:text-zinc-100 mb-2">
                {domainInfo.name}
              </h3>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mb-4">
                {domainInfo.description}
              </p>

              {/* Progress bar */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-zinc-300">
                  <span>Sprint Completion Rate</span>
                  <span className="font-bold text-[#1A73E8]">{domainInfo.progress || 82}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1A73E8] transition-all duration-500"
                    style={{ width: `${domainInfo.progress || 82}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
              <span>Current Milestone:</span>
              <strong className="text-slate-800 dark:text-zinc-200">{domainInfo.milestone || 'Component Library Integration'}</strong>
            </div>
          </div>

          {/* Assigned Mentor Card (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold tracking-wider uppercase text-slate-400 dark:text-zinc-500 mb-3">
                Assigned Technical Mentor
              </div>

              <div className="flex items-center gap-3.5 mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center font-bold text-base text-[#1A73E8] shrink-0">
                  {assignedMentor.name ? assignedMentor.name.charAt(0) : 'M'}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-zinc-100">
                    {assignedMentor.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Lead Mentor • {assignedMentor.domain}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
                  <span className="truncate">{assignedMentor.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
                  <span>Office Hours: Tue & Thu (5 PM - 7 PM IST)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/60">
              <a
                href={meetings[0]?.meetUrl || 'https://meet.google.com'}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="outline"
                  size="sm"
                  pill
                  icon={Video}
                  className="w-full justify-center"
                >
                  Join Mentor's Room
                </Button>
              </a>
            </div>
          </div>
        </div>

        {/* 2. Key Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatWidget
            label="Assigned Tasks"
            value={tasks.length}
            subtitle="Sprint 2 active workload"
            accent="blue"
            icon={FileCode2}
          />
          <StatWidget
            label="PRs Under Review"
            value={tasks.filter((t) => t.status === 'REVIEW').length}
            subtitle="Awaiting mentor sign-off"
            accent="yellow"
            icon={GitPullRequest}
          />
          <StatWidget
            label="Sprint Meetings"
            value={meetings.length}
            subtitle="Direct Google Meet links"
            accent="green"
            icon={Video}
          />
          <StatWidget
            label="Code Acceptance"
            value="100%"
            subtitle="Zero rejected submissions"
            accent="blue"
            icon={CheckCircle2}
          />
        </div>

        {/* 3. Upcoming Sprint Meetings (Direct 1-Click Google Meet Links) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Scheduled Sprint Syncs
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                One-click direct Google Meet access for your domain.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {meetings.map((meeting) => (
              <MeetingCard key={meeting.id} meeting={meeting} />
            ))}
          </div>
        </section>

        {/* 4. Assigned Sprint Tasks & PR Submission Tracking */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Sprint Deliverables & PR Submissions
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Track code reviews and submit GitHub pull requests directly.
              </p>
            </div>
          </div>

          <TaskTable
            tasks={tasks}
            role="mentee"
            onSubmitPR={handleOpenPrModal}
          />
        </section>
      </main>

      {/* Raise Meeting Issue Modal */}
      <IssueModal
        isOpen={issueModalOpen}
        onClose={() => setIssueModalOpen(false)}
        type="meeting_issue"
        onSubmit={(issue) => {
          console.log('Meeting issue logged:', issue);
        }}
      />

      {/* PR Submission Modal */}
      {prModalOpen && activeTaskForPr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121517] p-6 max-w-md w-full text-left shadow-xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 mb-1">
              Submit GitHub Pull Request
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mb-4">
              Attach your repository PR URL for {activeTaskForPr.title}.
            </p>

            <form onSubmit={handleSavePr} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1">
                  GitHub Pull Request URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://github.com/gdgocmmdu/project/pull/42"
                  value={prUrlInput}
                  onChange={(e) => setPrUrlInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  pill
                  onClick={() => setPrModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  pill
                >
                  Submit for Review
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenteeDashboard;
