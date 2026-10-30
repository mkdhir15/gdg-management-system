import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MEDIA } from '../../data';
import { LogoSlot } from '../portal-preview/LogoSlot';
import { AsciiCanvas } from '../portal-preview/AsciiCanvas';
import { useAuth } from '../../context/AuthContext';

const NAV_ICONS = {
  overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  'my-mentor': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  'my-mentees': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  members: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  mentoring: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 10 6-10 6-10-6z" />
      <path d="m2 14 10 6 10-6" />
      <path d="m2 10 10 6 10-6" />
    </svg>
  ),
  tasks: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  projects: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </svg>
  ),
  meetings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m22 8-6 4 6 4V8Z" />
      <rect width="14" height="12" x="2" y="6" rx="2" />
    </svg>
  ),
  events: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  announcements: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 11 18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  ),
  'raise-issue': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  ),
  'mentee-issues': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  complaints: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  'progress-reports': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  evaluations: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  ),
  'roles-and-access': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  ),
  'personal-space': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
      <path d="M6 6h10" />
      <path d="M6 10h10" />
    </svg>
  ),
};

export const DashboardShell = ({
  roleConfig,
  activeSection = 'overview',
  announcementsCount = 0,
  children,
}) => {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const skyVideoRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const [isMini, setIsMini] = useState(() => {
    return typeof window !== 'undefined' && window.innerWidth <= 760;
  });
  const [drawerExpanded, setDrawerExpanded] = useState(false);

  // Resize listener
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 760) {
        setIsMini(true);
      } else {
        setIsMini(false);
        setDrawerExpanded(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Shortcut key: "/" to scroll to top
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

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  const userName = currentUser?.name || 'User';
  const userInitial = userName.charAt(0).toUpperCase();
  const roleLabel = roleConfig?.label || 'Member';

  return (
    <div className={`gdgp-app on ${isMini ? 'mini' : ''}`}>
      {/* SIDEBAR */}
      <aside className={`gdgp-side ${drawerExpanded ? 'drawer-expanded' : ''}`} id="sidebar">
        {/* Head */}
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

        {/* Navigation list */}
        <nav className="gdgp-side-nav gdgp-no-scroll">
          {roleConfig.nav.map((item) => {
            const isActive = activeSection === item.key;
            const targetUrl = item.key === 'overview' ? '/dashboard' : `/dashboard/${item.key}`;

            return (
              <Link
                key={item.key}
                to={targetUrl}
                className={`gdgp-side-link ${isActive ? 'active' : ''}`}
                onClick={() => {
                  if (window.innerWidth <= 760 && drawerExpanded) {
                    setDrawerExpanded(false);
                    setIsMini(true);
                  }
                }}
              >
                {NAV_ICONS[item.key] || NAV_ICONS.overview}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="gdgp-side-footer">
          {/* Announcements entry */}
          <Link
            to="/dashboard/announcements"
            className={`gdgp-side-link ${activeSection === 'announcements' ? 'active' : ''}`}
            onClick={() => {
              if (window.innerWidth <= 760 && drawerExpanded) {
                setDrawerExpanded(false);
                setIsMini(true);
              }
            }}
          >
            {NAV_ICONS.announcements}
            <span>Announcements</span>
            {announcementsCount > 0 && (
              <span className="gdgp-side-badge">{announcementsCount} new</span>
            )}
          </Link>

          {/* User Profile Row with Sign out */}
          <div className="gdgp-side-user">
            <div className="gdgp-user-avatar">{userInitial}</div>
            <div className="min-w-0 flex-1 text-left">
              <div className="gdgp-side-user-name truncate leading-tight">{userName}</div>
              <div className="text-[10px] text-white/40 font-mono tracking-wider uppercase leading-none mt-0.5">
                {roleLabel}
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-[11px] font-mono text-white/50 hover:text-white px-2 py-1 rounded bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
              title="Sign out"
            >
              Sign out
            </button>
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
        <AsciiCanvas videoRef={skyVideoRef} mode="dashboard" active={true} />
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
            {children}
          </div>
        </div>
      </section>
    </div>
  );
};
