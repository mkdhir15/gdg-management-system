import { useState, useRef, useEffect } from 'react';
import { DATA, MEDIA } from '../../data/menteeDashboard';
import { LogoSlot } from './LogoSlot';
import { AsciiCanvas } from './AsciiCanvas';
import { PersonalSpace } from './PersonalSpace';

const NAV_ICONS = {
  Overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  'My Mentor': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Tasks: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  Projects: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  ),
  'Personal Space': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M6 6h10" />
      <path d="M6 10h10" />
    </svg>
  ),
  Meetings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" />
    </svg>
  ),
  Events: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
};

const STARBURST_ANGLES = [0, 14, 31, 52, 68, 90, 108, 124, 141, 160, 180, 197, 214, 233, 251, 270, 288, 306, 322, 341];

export const MenteeDashboardScene = ({
  isOn = false,
  skyVideoRef,
  active = false,
}) => {
  const [activeView, setActiveView] = useState('overview'); // 'overview' | 'personal-space'
  const [isMini, setIsMini] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth <= 760;
  });
  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [openTasks, setOpenTasks] = useState({});
  const [submittedTasks, setSubmittedTasks] = useState({});
  const scrollContainerRef = useRef(null);

  // Keyboard shortcut: "/" to scroll to top
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTask = (taskId) => {
    setOpenTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const handleTaskSubmit = (taskId, e) => {
    e.stopPropagation();
    setSubmittedTasks((prev) => ({ ...prev, [taskId]: true }));
    setTimeout(() => {
      setSubmittedTasks((prev) => ({ ...prev, [taskId]: false }));
    }, 1400);
  };

  const handleChecklistClick = (item) => {
    if (item.opensTask) {
      setOpenTasks((prev) => ({ ...prev, [item.opensTask]: true }));
      const targetCard = document.getElementById(`gdgp-task-${item.opensTask}`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  const handleCollapseClick = () => {
    if (window.innerWidth <= 760) {
      setDrawerExpanded(false);
      setIsMini(true);
    } else {
      setIsMini((prev) => !prev);
    }
  };

  const handleLogoBtnClick = () => {
    if (window.innerWidth <= 760) {
      setDrawerExpanded(true);
      setIsMini(false);
    } else {
      setIsMini(false);
    }
  };

  const handlePanelClick = () => {
    if (window.innerWidth <= 760 && drawerExpanded) {
      setDrawerExpanded(false);
      setIsMini(true);
    }
  };

  const doneCount = DATA.checklist.filter((c) => c.done).length;
  const firstNotDoneIdx = DATA.checklist.findIndex((c) => !c.done);
  const delays = [6, 7.5, 9, 10.5];

  return (
    <div className={`gdgp-app ${isOn ? 'on' : ''} ${isMini ? 'mini' : ''}`}>
      {/* SIDEBAR */}
      <aside className={`gdgp-side ${drawerExpanded ? 'drawer-expanded' : ''}`} id="sidebar">
        <div className="gdgp-side-head">
          <div className="gdgp-side-wordmark">GDG MMDU</div>
          <button
            type="button"
            className="gdgp-side-collapse"
            onClick={handleCollapseClick}
            aria-label="Collapse sidebar"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <rect x="6" y="6" width="3.5" height="12" fill="currentColor" rx="1" />
            </svg>
          </button>
          <button
            type="button"
            className="gdgp-side-logo-btn"
            onClick={handleLogoBtnClick}
            aria-label="Expand sidebar"
          >
            <LogoSlot style={{ width: '20px', height: '20px', borderRadius: '5px', overflow: 'hidden' }} />
          </button>
        </div>

        <nav className="gdgp-side-nav gdgp-no-scroll">
          {DATA.nav.map((item) => {
            const isItemActive =
              (item === 'Overview' && activeView === 'overview') ||
              (item === 'Personal Space' && activeView === 'personal-space');

            return (
              <a
                key={item}
                href="#"
                className={`gdgp-side-link ${isItemActive ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (item === 'Overview') {
                    setActiveView('overview');
                    if (window.innerWidth <= 760 && drawerExpanded) {
                      setDrawerExpanded(false);
                      setIsMini(true);
                    }
                  } else if (item === 'Personal Space') {
                    setActiveView('personal-space');
                    if (window.innerWidth <= 760 && drawerExpanded) {
                      setDrawerExpanded(false);
                      setIsMini(true);
                    }
                  }
                }}
              >
                {NAV_ICONS[item]}
                <span>{item}</span>
              </a>
            );
          })}
        </nav>

        <div className="gdgp-side-footer">
          <a href="#" className="gdgp-side-link" onClick={(e) => e.preventDefault()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 11 18-5v12L3 13v-2z" />
              <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
            </svg>
            <span>Announcements</span>
            <span className="gdgp-side-badge">{DATA.announcementsNew} new</span>
          </a>

          <a href="#" className="gdgp-side-link" onClick={(e) => e.preventDefault()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
              <line x1="4" y1="22" x2="4" y2="15" />
            </svg>
            <span>Raise an Issue</span>
          </a>

          <div className="gdgp-side-user" onClick={(e) => e.preventDefault()}>
            <div className="gdgp-user-avatar">{DATA.user.initial}</div>
            <span className="gdgp-side-user-name">{DATA.user.name}</span>
            <svg className="gdgp-side-dots" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </div>
        </div>
      </aside>

      {/* MAIN PANEL */}
      <section className="gdgp-panel" onClick={handlePanelClick}>
        <video
          ref={skyVideoRef}
          className="gdgp-panel-video"
          src={MEDIA.sky.video}
          poster={MEDIA.sky.poster}
          crossOrigin="anonymous"
          muted
          loop
          playsInline
          preload="auto"
        />
        <AsciiCanvas videoRef={skyVideoRef} mode="dashboard" active={active} />
        <div className="gdgp-panel-overlay" />

        <button
          type="button"
          className="gdgp-search-pill"
          onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Search, press /"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <kbd>/</kbd>
        </button>

        <div className="gdgp-scroll-container gdgp-no-scroll" ref={scrollContainerRef}>
          <div className="gdgp-content-col">
            {activeView === 'personal-space' ? (
              <PersonalSpace role="mentee" />
            ) : (
              <>
                {/* HERO */}
                <header className="gdgp-hero gdgp-rise" style={{ '--i': 0 }}>
              <h2>
                Welcome back, {DATA.user.name}. Here’s
                <br className="gdgp-hero-br" />
                where you stand this week.
              </h2>
              <p className="gdgp-hero-sync">
                Next sync with your mentor {DATA.mentor.name}: {DATA.nextMeeting.when}.
              </p>
              <div>
                <a
                  href={DATA.nextMeeting.joinUrl || '#'}
                  className="gdgp-btn-join"
                  onClick={(e) => {
                    if (DATA.nextMeeting.joinUrl === '#') e.preventDefault();
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 8-6 4 6 4V8Z" />
                    <rect width="14" height="12" x="2" y="6" rx="2" />
                  </svg>
                  <span>Join meeting</span>
                </a>
              </div>
            </header>

            {/* ONBOARDING CARD */}
            <section className="gdgp-onboarding-card gdgp-rise" style={{ '--i': 4 }}>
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
                    <span>{doneCount}/{DATA.checklist.length} Completed</span>
                    <span className="gdgp-ring-spinner" />
                  </span>
                </div>

                <ul className="gdgp-checklist-list">
                  {DATA.checklist.map((item, idx) => {
                    const isActionable = idx === firstNotDoneIdx;

                    return (
                      <li
                        key={idx}
                        className={`gdgp-checklist-item ${isActionable ? 'active-action' : ''}`}
                        onClick={() => isActionable && handleChecklistClick(item)}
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
                        {isActionable && (
                          <svg className="gdgp-chevron-right" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>

            {/* TASK SECTION */}
            <div className="gdgp-task-section-label gdgp-rise" style={{ '--i': 5 }}>
              Your tasks · {DATA.domain}
            </div>

            <div>
              {DATA.tasks.map((task, idx) => {
                const isOpen = Boolean(openTasks[task.id]);
                const isSubmitted = Boolean(submittedTasks[task.id]);
                const numStr = String(idx + 1).padStart(2, '0');

                return (
                  <article
                    key={task.id}
                    className="gdgp-task-block gdgp-rise"
                    style={{ '--i': delays[idx] || (6 + idx * 1.5) }}
                  >
                    <div className="gdgp-task-name-row">
                      <div className="gdgp-task-num-badge">
                        {numStr}
                        <span className="gdgp-task-dot" style={{ background: task.dot }} />
                      </div>
                      <span>{task.title}</span>
                    </div>

                    <div
                      className={`gdgp-task-card ${isOpen ? 'open' : ''}`}
                      id={`gdgp-task-${task.id}`}
                      onClick={() => toggleTask(task.id)}
                    >
                      <div className="gdgp-task-summary">
                        <p className="gdgp-task-desc">{task.description}</p>
                        <div className="gdgp-task-tags">
                          {task.tags.map((t) => (
                            <span key={t} className="gdgp-task-tag">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="4" y1="9" x2="20" y2="9" />
                                <line x1="4" y1="15" x2="20" y2="15" />
                                <line x1="10" y1="3" x2="8" y2="21" />
                                <line x1="16" y1="3" x2="14" y2="21" />
                              </svg>
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="gdgp-task-stats">
                          <div>
                            <div className="gdgp-stat-label">Due</div>
                            <div className="gdgp-stat-val">{task.due}</div>
                          </div>
                          <div>
                            <div className="gdgp-stat-label">Status</div>
                            <div className="gdgp-stat-val">{task.status}</div>
                          </div>
                          <div>
                            <div className="gdgp-stat-label">Submitted</div>
                            <div className="gdgp-stat-val">{task.submitted}</div>
                          </div>
                          <div className="gdgp-stat-feedback">
                            <div className="gdgp-stat-label">Feedback</div>
                            <div className="gdgp-stat-val">{task.feedbackLabel}</div>
                          </div>
                        </div>

                        <button type="button" className="gdgp-task-toggle" aria-label="Toggle task brief">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </button>
                      </div>

                      <div className="gdgp-task-drawer">
                        <div className="gdgp-task-drawer-inner">
                          <div className="gdgp-detail-panel" onClick={(e) => e.stopPropagation()}>
                            <div className="gdgp-detail-head">
                              <span>Task brief</span>
                              <div className="gdgp-domain-pill">{DATA.domain}</div>
                            </div>
                            <pre className="gdgp-brief-pre gdgp-no-scroll">
                              {task.brief.map((line, lIdx) => (
                                <span key={lIdx} className="gdgp-brief-line">{line}</span>
                              ))}
                            </pre>
                            <div className="gdgp-submit-row">
                              <input
                                type="text"
                                className="gdgp-submit-input"
                                placeholder="Paste your GitHub or live link"
                                spellCheck="false"
                              />
                              <div className="gdgp-submit-actions">
                                <span className={`gdgp-submitted-toast ${isSubmitted ? 'show' : ''}`}>
                                  Submitted
                                </span>
                                <button
                                  type="button"
                                  className="gdgp-btn-submit-task"
                                  onClick={(e) => handleTaskSubmit(task.id, e)}
                                >
                                  Submit
                                </button>
                              </div>
                            </div>

                            {task.feedback && (
                              <div className="gdgp-feedback-box">
                                <div className="gdgp-feedback-label">Mentor feedback</div>
                                <div className="gdgp-feedback-text">{task.feedback}</div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
