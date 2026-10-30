import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getMenteeOverview,
  getMentorOverview,
  getLeadAdminOverview,
} from '../../../data';
import { LogoSlot } from '../../portal-preview/LogoSlot';

const STARBURST_ANGLES = [0, 14, 31, 52, 68, 90, 108, 124, 141, 160, 180, 197, 214, 233, 251, 270, 288, 306, 322, 341];

export const OverviewSection = ({ role, currentUser }) => {
  const normalizedRole = (role || 'MENTEE').toUpperCase();

  if (normalizedRole === 'ADMIN' || normalizedRole === 'LEAD') {
    return <LeadAdminOverview role={normalizedRole} user={currentUser} />;
  }

  if (normalizedRole === 'MENTOR') {
    return <MentorOverview user={currentUser} />;
  }

  return <MenteeOverview user={currentUser} />;
};

/**
 * Mentee Overview View
 */
const MenteeOverview = ({ user }) => {
  const data = getMenteeOverview(user);
  const [openTasks, setOpenTasks] = useState({});
  const [submittedTasks, setSubmittedTasks] = useState({});

  const toggleTask = (taskId) => {
    setOpenTasks((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const handleTaskSubmit = (taskId, e) => {
    e.stopPropagation();
    setSubmittedTasks((prev) => ({ ...prev, [taskId]: true }));
    setTimeout(() => {
      setSubmittedTasks((prev) => ({ ...prev, [taskId]: false }));
    }, 1400);
  };

  const doneCount = data.checklist?.filter((c) => c.done).length || 0;
  const firstNotDoneIdx = data.checklist?.findIndex((c) => !c.done) ?? -1;

  return (
    <div className="space-y-6 w-full max-w-4xl">
      {/* HERO */}
      <header className="gdgp-hero gdgp-rise" style={{ '--i': 0 }}>
        <h2>
          Welcome back, {data.user.name}. Here’s
          <br className="gdgp-hero-br" />
          where you stand this week.
        </h2>
        {data.nextMeeting ? (
          <>
            <p className="gdgp-hero-sync">
              Next sync with your mentor {data.mentor.name}: {data.nextMeeting.when}.
            </p>
            <div>
              <a
                href={data.nextMeeting.joinUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="gdgp-btn-join"
                onClick={(e) => {
                  if (!data.nextMeeting.joinUrl || data.nextMeeting.joinUrl === '#') e.preventDefault();
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 8-6 4 6 4V8Z" />
                  <rect width="14" height="12" x="2" y="6" rx="2" />
                </svg>
                <span>Join meeting</span>
              </a>
            </div>
          </>
        ) : (
          <p className="gdgp-hero-sync">No upcoming meetings scheduled.</p>
        )}
      </header>

      {/* ONBOARDING CHECKLIST (Data-Driven, Empty State in Production) */}
      {data.checklist && data.checklist.length > 0 ? (
        <section className="gdgp-onboarding-card gdgp-rise" style={{ '--i': 2 }}>
          <div className="gdgp-onboarding-inner">
            <div className="gdgp-starburst-wrap" aria-hidden="true">
              <div className="gdgp-starburst-grid" />
              <svg className="gdgp-starburst-rays" viewBox="-300 -300 600 600">
                <defs>
                  <radialGradient id="gdgp-rayGrad" cx="0" cy="0" r="290" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#fff" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {STARBURST_ANGLES.map((deg, i) => {
                  const rad = (deg * Math.PI) / 180;
                  const len = 190 + ((i * 53) % 100);
                  const x1 = Math.round(Math.cos(rad) * 22);
                  const y1 = Math.round(Math.sin(rad) * 22);
                  const x2 = Math.round(Math.cos(rad) * len);
                  const y2 = Math.round(Math.sin(rad) * len);
                  const delay = (i * 0.2).toFixed(1);

                  return (
                    <line
                      key={deg}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="url(#gdgp-rayGrad)"
                      strokeWidth="1"
                      style={{
                        animation: 'gdgp-rayPulse 4s ease-in-out infinite',
                        animationDelay: `-${delay}s`,
                      }}
                    />
                  );
                })}
              </svg>
              <div className="gdgp-star-center-box">
                <LogoSlot style={{ width: '28px', height: '28px' }} />
              </div>
            </div>

            <div className="gdgp-onboard-head">
              <span className="gdgp-onboard-tag">Getting started</span>
              <span className="gdgp-onboard-stat">
                <span>{doneCount}/{data.checklist.length} Completed</span>
                <span className="gdgp-ring-spinner" />
              </span>
            </div>

            <ul className="gdgp-checklist-list">
              {data.checklist.map((item, idx) => {
                const isActionable = idx === firstNotDoneIdx;

                return (
                  <li
                    key={idx}
                    className={`gdgp-checklist-item ${isActionable ? 'active-action' : ''}`}
                    onClick={() => {
                      if (item.opensTask) {
                        setOpenTasks((prev) => ({ ...prev, [item.opensTask]: true }));
                        const el = document.getElementById(`gdgp-task-${item.opensTask}`);
                        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }}
                  >
                    {item.done ? (
                      <div className="gdgp-check-circle">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                    ) : (
                      <div className="gdgp-check-circle todo">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12" />
                          <polyline points="12 5 19 12 12 19" />
                        </svg>
                      </div>
                    )}
                    <span>{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* TASKS LIST (Data-Driven, Empty State in Production) */}
      <section className="space-y-3 gdgp-rise" style={{ '--i': 4 }}>
        <div className="flex items-center justify-between">
          <h3 className="gdgp-h2">Tasks</h3>
          <span className="gdgp-mono-count">{data.tasks?.length || 0} active</span>
        </div>

        {data.tasks && data.tasks.length > 0 ? (
          <div className="space-y-3">
            {data.tasks.map((task, idx) => {
              const isOpen = openTasks[task.id];
              const isSubmitted = submittedTasks[task.id];

              return (
                <article
                  key={task.id}
                  id={`gdgp-task-${task.id}`}
                  className={`gdgp-task-card ${isOpen ? 'open' : ''}`}
                  onClick={() => toggleTask(task.id)}
                >
                  <div className="gdgp-task-top">
                    <div className="gdgp-task-title-group">
                      <div className="gdgp-task-title-row">
                        <span className="gdgp-dot" style={{ backgroundColor: task.dot }} />
                        <h4 className="gdgp-task-title">{task.title}</h4>
                      </div>
                      <p className="gdgp-task-desc">{task.description}</p>
                    </div>
                    <div className="gdgp-task-meta">
                      <div className="gdgp-tags">
                        {task.tags?.map((t) => (
                          <span key={t} className="gdgp-tag">{t}</span>
                        ))}
                      </div>
                      <span className="gdgp-due">Due {task.due}</span>
                      <span className="gdgp-status">{task.status}</span>
                      <svg className={`gdgp-chevron ${isOpen ? 'rotated' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="gdgp-task-body" onClick={(e) => e.stopPropagation()}>
                      <div className="gdgp-task-brief">
                        <h5>Task Brief</h5>
                        <ol>
                          {task.brief?.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="gdgp-submission-area">
                        <label htmlFor={`submission-input-${task.id}`}>Submission Link</label>
                        <div className="gdgp-submission-row">
                          <input
                            id={`submission-input-${task.id}`}
                            type="text"
                            placeholder="https://github.com/..."
                            defaultValue=""
                          />
                          <button
                            type="button"
                            className={`gdgp-btn-submit ${isSubmitted ? 'submitted' : ''}`}
                            onClick={(e) => handleTaskSubmit(task.id, e)}
                            disabled={isSubmitted}
                          >
                            {isSubmitted ? 'Submitted!' : 'Submit'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[#141517] border border-white/10 text-center text-white/50 text-sm">
            Nothing here yet.
          </div>
        )}
      </section>
    </div>
  );
};

/**
 * Mentor Overview View
 */
const MentorOverview = ({ user }) => {
  const data = getMentorOverview(user);

  return (
    <div className="space-y-6 w-full max-w-4xl">
      <header className="gdgp-hero gdgp-rise" style={{ '--i': 0 }}>
        <h2>
          Welcome back, {data.user.name}. Here’s
          <br className="gdgp-hero-br" />
          your track status this week.
        </h2>
        {data.nextMeeting ? (
          <>
            <p className="gdgp-hero-sync">
              Next mentoring sync: {data.nextMeeting.when}.
            </p>
            <div>
              <a
                href={data.nextMeeting.joinUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="gdgp-btn-join"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 8-6 4 6 4V8Z" />
                  <rect width="14" height="12" x="2" y="6" rx="2" />
                </svg>
                <span>Join meeting</span>
              </a>
            </div>
          </>
        ) : (
          <p className="gdgp-hero-sync">No upcoming meetings scheduled.</p>
        )}
      </header>

      {/* Assigned Mentees */}
      <section className="space-y-3 gdgp-rise" style={{ '--i': 2 }}>
        <div className="flex items-center justify-between">
          <h3 className="gdgp-h2">Assigned Mentees</h3>
          <span className="gdgp-mono-count">{data.mentees.length} assigned</span>
        </div>

        {data.mentees.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {data.mentees.map((menteeName) => (
              <div
                key={menteeName}
                className="p-4 rounded-xl bg-[#141517] border border-white/10 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center text-xs">
                  {menteeName[0]}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">{menteeName}</h4>
                  <p className="text-[11px] text-white/50">Active track mentee</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[#141517] border border-white/10 text-center text-white/50 text-sm">
            Nothing here yet.
          </div>
        )}
      </section>

      {/* Tasks Awaiting Review */}
      <section className="space-y-3 gdgp-rise" style={{ '--i': 4 }}>
        <div className="flex items-center justify-between">
          <h3 className="gdgp-h2">Tasks Awaiting Review</h3>
          <span className="gdgp-mono-count">{data.tasksAwaitingReview.length} pending</span>
        </div>

        {data.tasksAwaitingReview.length > 0 ? (
          <div className="space-y-2.5">
            {data.tasksAwaitingReview.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-xl bg-[#141517] border border-white/10 flex items-center justify-between"
              >
                <div>
                  <h4 className="text-sm font-medium text-white">{task.title}</h4>
                  <p className="text-xs text-white/50">{task.description}</p>
                </div>
                <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  Review Pending
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[#141517] border border-white/10 text-center text-white/50 text-sm">
            Nothing here yet.
          </div>
        )}
      </section>
    </div>
  );
};

/**
 * Lead / Admin Overview View
 */
const LeadAdminOverview = ({ role, user }) => {
  const { facts, domains } = getLeadAdminOverview();
  const displayName = user?.name || (role === 'ADMIN' ? 'Admin' : 'Lead');

  return (
    <div className="space-y-6 w-full max-w-4xl">
      <header className="gdgp-hero gdgp-rise" style={{ '--i': 0 }}>
        <h2>
          Welcome back, {displayName}.
          <br className="gdgp-hero-br" />
          GDGoC chapter operations overview.
        </h2>
        <p className="gdgp-hero-sync">
          Tracking mentor coordination and student progress across technical tracks.
        </p>
      </header>

      {/* Verified Chapter Facts Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 gdgp-rise" style={{ '--i': 1 }}>
        <div className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-1">
          <span className="text-[11px] font-mono uppercase text-white/50">Technical Tracks</span>
          <div className="text-3xl font-bold text-white tracking-tight">{facts.domainCount}</div>
          <p className="text-[11px] text-white/40">Active campus domains</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-1">
          <span className="text-[11px] font-mono uppercase text-white/50">Chapter Mentors</span>
          <div className="text-3xl font-bold text-white tracking-tight">{facts.mentorCount}</div>
          <p className="text-[11px] text-white/40">Verified mentors across tracks</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-1">
          <span className="text-[11px] font-mono uppercase text-white/50">Enrolled Mentees</span>
          <div className="text-3xl font-bold text-white tracking-tight">{facts.menteeCount}</div>
          <p className="text-[11px] text-white/40">Active student participants</p>
        </div>
      </section>

      {/* Domain Breakdown */}
      <section className="space-y-3 gdgp-rise" style={{ '--i': 2 }}>
        <div className="flex items-center justify-between">
          <h3 className="gdgp-h2">Tracks Distribution</h3>
          <span className="gdgp-mono-count">{domains.length} tracks</span>
        </div>

        <div className="space-y-3">
          {domains.map((grp) => (
            <div
              key={grp.domain}
              className="p-4 sm:p-5 rounded-2xl bg-[#141517] border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h4 className="text-sm font-bold text-white">{grp.domain}</h4>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-white/70">
                  {grp.mentees.length} mentees
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-white/40 font-mono text-[10px] uppercase block mb-1">
                    Mentors ({grp.mentors.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.mentors.map((m) => (
                      <span key={m} className="px-2 py-1 rounded-md bg-white/5 text-white border border-white/10">
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-white/40 font-mono text-[10px] uppercase block mb-1">
                    Mentees ({grp.mentees.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.mentees.map((me) => (
                      <span key={me} className="px-2 py-1 rounded-md bg-white/5 text-white/80 border border-white/10">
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
      </section>

      {/* Pointer to Members Section */}
      <section className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/30 to-purple-950/30 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 gdgp-rise" style={{ '--i': 3 }}>
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-white">Access Full Member Directory</h4>
          <p className="text-xs text-white/60">
            Query the backend authentication service for user credentials, roles, and status records.
          </p>
        </div>
        <Link
          to="/dashboard/members"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black font-semibold text-xs hover:bg-white/90 transition-all shadow-xs shrink-0"
        >
          <span>Members Directory</span>
          <span>→</span>
        </Link>
      </section>
    </div>
  );
};
