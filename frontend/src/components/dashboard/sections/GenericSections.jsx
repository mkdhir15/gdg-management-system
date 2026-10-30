import React, { useState } from 'react';
import { SectionPage } from '../SectionPage';
import {
  getSectionData,
  getDomainBreakdown,
  getPublicEvents,
} from '../../../data';

/**
 * Tasks Section
 */
export const TasksSection = ({ role, user }) => {
  const tasks = getSectionData('tasks', role, user);

  return (
    <SectionPage
      title="Tasks"
      description="Track milestones, technical deliverables, and submission deadlines."
      isEmpty={tasks.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="p-4 sm:p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: task.dot }} />
                <h4 className="text-sm sm:text-base font-semibold text-white">{task.title}</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-white/50 font-mono">Due {task.due}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-white/80">
                  {task.status}
                </span>
              </div>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">{task.description}</p>
            {task.tags && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {task.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/5 text-white/50 border border-white/10"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * Projects Section
 */
export const ProjectsSection = ({ role, user }) => {
  const projects = getSectionData('projects', role, user);

  return (
    <SectionPage
      title="Projects"
      description="Google Solution Challenge submissions and chapter open-source initiatives."
      isEmpty={projects.length === 0}
      emptyMessage="Nothing here yet."
    />
  );
};

/**
 * Meetings Section (Join meeting opens stored URL only)
 */
export const MeetingsSection = ({ role, user }) => {
  const meetings = getSectionData('meetings', role, user);

  return (
    <SectionPage
      title="Meetings"
      description="Scheduled track syncs and 1:1 mentorship sessions."
      isEmpty={meetings.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="space-y-3">
        {meetings.map((meeting, i) => (
          <div
            key={i}
            className="p-4 sm:p-5 rounded-2xl bg-[#141517] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h4 className="text-sm sm:text-base font-semibold text-white">{meeting.title}</h4>
              <p className="text-xs text-white/60 font-mono">{meeting.when}</p>
            </div>
            {meeting.joinUrl && (
              <a
                href={meeting.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white text-black font-semibold text-xs hover:bg-white/90 transition-all shrink-0 active:scale-95 shadow-xs"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 8-6 4 6 4V8Z" />
                  <rect width="14" height="12" x="2" y="6" rx="2" />
                </svg>
                <span>Join meeting</span>
              </a>
            )}
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * Events Section
 */
export const EventsSection = () => {
  const events = getPublicEvents();

  return (
    <SectionPage
      title="Events"
      description="Official GDGoC MMDU technical symposiums, workshops, and study jams."
      isEmpty={events.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events.map((evt) => (
          <div
            key={evt.id}
            className="p-5 rounded-2xl bg-[#141517] border border-white/10 flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-blue-950/40 text-blue-300 border border-blue-800/40 font-semibold">
                  {evt.type}
                </span>
                <span className="text-[11px] font-mono text-white/50">{evt.date}</span>
              </div>
              <h4 className="text-sm font-bold text-white leading-snug">{evt.title}</h4>
              <p className="text-xs text-white/50">{evt.location}</p>
            </div>
            <div className="pt-2 border-t border-white/5 text-[11px] text-white/40 font-mono">
              Speaker: {evt.speaker}
            </div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * Announcements Section
 */
export const AnnouncementsSection = ({ role, user }) => {
  const announcements = getSectionData('announcements', role, user);

  return (
    <SectionPage
      title="Announcements"
      description="Important chapter notices, submission deadlines, and campus updates."
      isEmpty={announcements.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="space-y-3">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="p-4 sm:p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-2"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">{ann.title}</h4>
              <span className="text-[11px] font-mono text-white/40">{ann.date}</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">{ann.content}</p>
            <div className="pt-1 text-[11px] font-mono text-white/40">From: {ann.author}</div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * My Mentor Section (Mentee Only)
 */
export const MyMentorSection = ({ user }) => {
  const mentors = getSectionData('my-mentor', 'MENTEE', user);

  return (
    <SectionPage
      title="My Mentor"
      description="Assigned chapter mentor for technical code reviews and 1:1 guidance."
      isEmpty={mentors.length === 0}
      emptyMessage="No mentor assigned yet."
    >
      <div className="space-y-3 max-w-lg">
        {mentors.map((mentor, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-[#141517] border border-white/10 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center text-lg">
              {mentor.name ? mentor.name[0] : 'M'}
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">{mentor.name}</h4>
              <p className="text-xs text-white/60">Domain: {mentor.domain || 'Technical Track'}</p>
              {mentor.email && (
                <p className="text-[11px] font-mono text-white/40">{mentor.email}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * My Mentees Section (Mentor Only)
 */
export const MyMenteesSection = ({ user }) => {
  const mentees = getSectionData('my-mentees', 'MENTOR', user);

  return (
    <SectionPage
      title="My Mentees"
      description="Students assigned to your guidance track for milestone review."
      isEmpty={mentees.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {mentees.map((m, i) => (
          <div
            key={m.id || i}
            className="p-4 rounded-xl bg-[#141517] border border-white/10 flex items-center gap-3"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-400 font-bold flex items-center justify-center text-xs">
              {m.name[0]}
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">{m.name}</h4>
              <p className="text-[11px] text-white/50">{m.domain || 'Track Participant'}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * Mentoring Section (Lead & Admin Only)
 */
export const MentoringSection = () => {
  const domains = getDomainBreakdown();

  return (
    <SectionPage
      title="Mentoring"
      description="Track-by-track breakdown of verified mentors and assigned mentees."
      badge="Lead & Admin Only"
      isEmpty={domains.length === 0}
      emptyMessage="Nothing here yet."
    >
      <div className="space-y-4">
        {domains.map((grp) => (
          <div
            key={grp.domain}
            className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <h4 className="text-sm font-bold text-white">{grp.domain}</h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-white/80">
                {grp.mentees.length} mentees
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-white/40 font-mono text-[10px] uppercase block mb-1.5">
                  Mentors ({grp.mentors.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {grp.mentors.map((m) => (
                    <span
                      key={m}
                      className="px-2.5 py-1 rounded-md bg-white/5 text-white border border-white/10"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-white/40 font-mono text-[10px] uppercase block mb-1.5">
                  Mentees ({grp.mentees.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {grp.mentees.map((me) => (
                    <span
                      key={me}
                      className="px-2.5 py-1 rounded-md bg-white/5 text-white/80 border border-white/10"
                    >
                      {me}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {grp.note && (
              <p className="text-[11px] text-white/40 italic pt-1 border-t border-white/5">
                {grp.note}
              </p>
            )}
          </div>
        ))}
      </div>
    </SectionPage>
  );
};

/**
 * Raise an Issue Section (Mentee Only)
 */
export const RaiseIssueSection = () => {
  const [submitted, setSubmitted] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSubmitted(true);
    setSubject('');
    setDescription('');
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <SectionPage
      title="Raise an Issue"
      description="Submit a question or request milestone unblocking directly to chapter mentors."
    >
      <div className="max-w-xl space-y-4">
        {submitted ? (
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 text-xs font-medium">
            Your issue has been logged for mentor review.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="issue-subject" className="text-xs text-white/70 block font-medium">
              Subject
            </label>
            <input
              id="issue-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Need clarification on milestone submission format"
              required
              className="w-full h-10 px-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="issue-description" className="text-xs text-white/70 block font-medium">
              Description
            </label>
            <textarea
              id="issue-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide specific details about where you are stuck..."
              className="w-full p-3 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 resize-none"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-white text-black font-semibold text-xs hover:bg-white/90 transition-all active:scale-95 shadow-xs"
          >
            Submit Issue
          </button>
        </form>
      </div>
    </SectionPage>
  );
};

/**
 * Mentee Issues Section (Mentor, Lead, Admin Only)
 */
export const MenteeIssuesSection = ({ role, user }) => {
  const issues = getSectionData('mentee-issues', role, user);

  return (
    <SectionPage
      title="Mentee Issues"
      description="Track queries, blocker escalations, and technical assistance requests submitted by mentees."
      isEmpty={issues.length === 0}
      emptyMessage="Nothing here yet."
    />
  );
};

/**
 * Complaints Section (Mentor, Lead, Admin Only - NEVER in Mentee UI)
 */
export const ComplaintsSection = ({ role, user }) => {
  const complaints = getSectionData('complaints', role, user);

  return (
    <SectionPage
      title="Complaints"
      description="Confidential operational escalations and chapter feedback."
      badge="Leadership Only"
      isEmpty={complaints.length === 0}
      emptyMessage="Nothing here yet."
    />
  );
};

/**
 * Progress Reports Section (Mentor, Lead, Admin Only)
 */
export const ProgressReportsSection = ({ role, user }) => {
  const reports = getSectionData('progress-reports', role, user);

  return (
    <SectionPage
      title="Progress Reports"
      description="Chapter track milestones and weekly student advancement reports."
      isEmpty={reports.length === 0}
      emptyMessage="Nothing here yet."
    />
  );
};

/**
 * Evaluations Section (Mentor, Lead, Admin Only)
 */
export const EvaluationsSection = ({ role, user }) => {
  const evaluations = getSectionData('evaluations', role, user);

  return (
    <SectionPage
      title="Evaluations"
      description="Milestone scorecards, project rubrics, and formal progress assessments."
      isEmpty={evaluations.length === 0}
      emptyMessage="Nothing here yet."
    />
  );
};

/**
 * Roles and Access Section (Admin Only)
 */
export const RolesAndAccessSection = () => {
  const rolesInfo = [
    {
      role: 'ADMIN',
      badge: 'Tier 1 · Full Operational Oversight',
      scope: 'Complete governance of chapter records, authentication directories, leadership assignments, and platform configuration.',
      sections: 'Overview, Members, Mentoring, Events, Progress Reports, Evaluations, Mentee Issues, Complaints, Announcements, Roles and Access.',
    },
    {
      role: 'LEAD',
      badge: 'Tier 2 · Chapter Leadership',
      scope: 'Active oversight of technical tracks, campus events, mentor assignments, evaluations, and directory queries.',
      sections: 'Overview, Members, Mentoring, Events, Progress Reports, Evaluations, Mentee Issues, Complaints, Announcements.',
    },
    {
      role: 'MENTOR',
      badge: 'Tier 3 · Technical Guidance',
      scope: 'Direct technical coaching, task evaluation, code reviews, track meetings, and mentee issue resolution.',
      sections: 'Overview, My Mentees, Tasks, Projects, Meetings, Progress Reports, Evaluations, Mentee Issues, Complaints, Events, Announcements, Personal Space.',
    },
    {
      role: 'MENTEE',
      badge: 'Tier 4 · Student Learning',
      scope: 'Focused workspace for milestone submissions, meeting schedules, private learning notes, and direct mentor consultation.',
      sections: 'Overview, My Mentor, Tasks, Projects, Meetings, Events, Announcements, Raise an Issue, Personal Space.',
    },
  ];

  return (
    <SectionPage
      title="Roles and Access"
      description="Static reference of system permission tiers and access boundaries."
      badge="Admin Only"
    >
      <div className="space-y-3">
        {rolesInfo.map((item) => (
          <div
            key={item.role}
            className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2.5">
                <h4 className="text-base font-bold text-white">{item.role}</h4>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-white/80">
                  {item.badge}
                </span>
              </div>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">{item.scope}</p>
            <div className="pt-1 text-[11px] font-mono text-white/50">
              <strong className="text-white/60">Accessible Sections: </strong>
              {item.sections}
            </div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
};
