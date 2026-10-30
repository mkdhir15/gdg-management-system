import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from '../components/portal/RoleSidebar';
import { StatWidget } from '../components/portal/StatWidget';
import { PillBadge } from '../components/common/PillBadge';
import { Button } from '../components/common/Button';
import { GDG_DOMAINS, GDG_MENTORS, GDG_MENTEES, GDG_COMPLAINTS } from '../data/gdgData';
import {
  Layers,
  Users,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  BarChart3,
  Calendar,
  ArrowUpRight,
  Filter,
  Check,
  Clock
} from 'lucide-react';

export const LeadDashboard = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDomain, setSelectedDomain] = useState('ALL');

  // Complaints stream state
  const [complaints, setComplaints] = useState(() => {
    return GDG_COMPLAINTS && GDG_COMPLAINTS.length > 0
      ? GDG_COMPLAINTS
      : [
          {
            id: 'comp-1',
            title: 'Unresponsive mentee during Sprint 2 reviews',
            authorName: 'Harsh',
            authorRole: 'Mentor (Web Dev)',
            targetMember: 'Dhruv',
            priority: 'NORMAL',
            status: 'PENDING_REVIEW',
            category: 'Mentee Inactivity',
            createdAt: '2026-10-15',
            description: 'Mentee has not submitted PR or responded to meeting invites for 4 days.',
          },
          {
            id: 'comp-2',
            title: 'Duplicated boilerplate in App Dev SQLite module',
            authorName: 'Sujal',
            authorRole: 'Mentor (App Dev)',
            targetMember: 'Gaurav',
            priority: 'URGENT',
            status: 'UNDER_INVESTIGATION',
            category: 'Code Plagiarism',
            createdAt: '2026-10-16',
            description: 'Direct copy of external unreferenced repository detected during PR review.',
          },
        ];
  });

  const handleResolveComplaint = (id) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'RESOLVED' } : c))
    );
  };

  const filteredDomains = selectedDomain === 'ALL'
    ? GDG_DOMAINS
    : GDG_DOMAINS.filter((d) => d.slug === selectedDomain);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0D0E] text-slate-900 dark:text-zinc-100 flex transition-colors selection:bg-[#1A73E8]/20 selection:text-[#1A73E8]">
      {/* Role Navigation Sidebar */}
      <RoleSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto text-left">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PillBadge variant="yellow" size="xs" dot uppercase>
                Chapter Lead Oversight
              </PillBadge>
              <span className="text-xs text-slate-400 dark:text-zinc-500">•</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                MMDU Mullana Chapter
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
              Operations & Track Health
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <PillBadge variant="blue" size="sm" dot>
              Sprint 2 Adherence: 94.2%
            </PillBadge>
          </div>
        </div>

        {/* 1. Global Metrics Across All 4 Domains */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatWidget
            label="Active Domains"
            value="4 Tracks"
            subtitle="Web, Backend, App, AI & ML"
            accent="blue"
            icon={Layers}
          />
          <StatWidget
            label="Technical Mentors"
            value="6 Mentors"
            subtitle="Assigned across 4 domains"
            accent="green"
            icon={Users}
          />
          <StatWidget
            label="Active Mentees"
            value="11 Mentees"
            subtitle="Verified chapter cohort"
            accent="blue"
            icon={Users}
          />
          <StatWidget
            label="Mentor Escalations"
            value={complaints.filter((c) => c.status !== 'RESOLVED').length}
            subtitle="Pending confidential stream"
            accent="yellow"
            icon={ShieldAlert}
          />
        </div>

        {/* 2. Global Track Overview across all 4 domains */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                4-Domain Progress & Health Matrix
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Cross-track performance, milestone adherence, and active sprint tasks.
              </p>
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedDomain('ALL')}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedDomain === 'ALL'
                    ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                    : 'bg-slate-100 dark:bg-zinc-850 text-slate-600 dark:text-zinc-400'
                }`}
              >
                All 4 Tracks
              </button>
              {GDG_DOMAINS.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  onClick={() => setSelectedDomain(d.slug)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedDomain === d.slug
                      ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-semibold'
                      : 'bg-slate-100 dark:bg-zinc-850 text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDomains.map((domain) => (
              <div
                key={domain.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <PillBadge variant="blue" size="xs" uppercase>
                        {domain.slug}
                      </PillBadge>
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 mt-1">
                        {domain.name}
                      </h3>
                    </div>
                    <span className="text-base font-extrabold text-[#1A73E8]">
                      {domain.progress || 80}%
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 mb-4 line-clamp-2">
                    {domain.description}
                  </p>

                  {/* Progress track */}
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-[#1A73E8] rounded-full transition-all duration-500"
                      style={{ width: `${domain.progress || 80}%` }}
                    />
                  </div>

                  {/* Mentors & Mentees counts */}
                  <div className="grid grid-cols-2 gap-2 text-xs py-2 border-t border-slate-100 dark:border-zinc-800/60 text-slate-600 dark:text-zinc-400">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 block">
                        Mentors ({domain.mentorNames?.length})
                      </span>
                      <span className="font-medium text-slate-800 dark:text-zinc-200">
                        {domain.mentorNames?.join(', ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-slate-400 dark:text-zinc-500 block">
                        Mentees ({domain.menteeNames?.length})
                      </span>
                      <span className="font-medium text-slate-800 dark:text-zinc-200">
                        {domain.menteeNames?.join(', ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                  <span>Current: <strong>{domain.milestone}</strong></span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    On Schedule
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Mentor Confidential Complaint Review Stream & Escalation Logs */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-[#F4B400]" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  Mentor Confidential Complaints Stream
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Isolated operational alerts submitted by Technical Mentors. Strictly hidden from mentees.
              </p>
            </div>
            <PillBadge variant="yellow" size="xs">
              {complaints.filter((c) => c.status !== 'RESOLVED').length} Active Issues
            </PillBadge>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
              {complaints.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-zinc-400">
                  No mentor complaints logged. All domains operating normally.
                </div>
              ) : (
                complaints.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 transition-colors"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <PillBadge
                          variant={item.priority === 'URGENT' ? 'red' : 'yellow'}
                          size="xs"
                          dot
                        >
                          {item.priority}
                        </PillBadge>
                        <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                          {item.category}
                        </span>
                        <span className="text-[11px] text-slate-400 dark:text-zinc-500">
                          • {item.createdAt}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                        {item.title}
                      </h4>

                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-zinc-400 pt-1">
                        <span>Reported by: <strong className="text-slate-800 dark:text-zinc-200">{item.authorName} ({item.authorRole})</strong></span>
                        {item.targetMember && (
                          <span>Concerned Member: <strong className="text-slate-800 dark:text-zinc-200">{item.targetMember}</strong></span>
                        )}
                      </div>
                    </div>

                    <div className="sm:shrink-0 flex items-center gap-2">
                      {item.status === 'RESOLVED' ? (
                        <PillBadge variant="green" size="sm" dot>
                          Resolved
                        </PillBadge>
                      ) : (
                        <Button
                          variant="secondary"
                          size="xs"
                          pill
                          icon={Check}
                          onClick={() => handleResolveComplaint(item.id)}
                        >
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LeadDashboard;
