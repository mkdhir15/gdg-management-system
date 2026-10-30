import React from 'react';
import { PillBadge } from '../common/PillBadge';
import { Database, GitPullRequest, Video, AlertCircle } from 'lucide-react';

export const PurposeSection = () => {
  const pillars = [
    {
      title: 'Single Source of Truth',
      badge: 'Architecture',
      badgeVariant: 'blue',
      icon: Database,
      description:
        'Eliminate scattered notifications across WhatsApp groups, Google Sheets, and personal chats. All member rosters, project milestones, and domain allocations reside in a unified, role-governed portal.',
      metric: '4 Chapter Tracks Organized',
    },
    {
      title: 'Verifiable Deliverables',
      badge: 'Accountability',
      badgeVariant: 'green',
      icon: GitPullRequest,
      description:
        'Mentee progress is tracked through direct GitHub pull requests, structured code review feedback, and tangible deliverables evaluated by domain mentors—ensuring transparent evaluation.',
      metric: '100% Code-Linked Tasks',
    },
    {
      title: 'No Lost Meeting Links',
      badge: 'Operations',
      badgeVariant: 'yellow',
      icon: Video,
      description:
        'Verified Google Meet rooms and mentor office hours are scheduled directly in the portal. Mentees access their specific track syncs in 1 click, without searching through conversation histories.',
      metric: 'Instant Google Meet Join',
    },
  ];

  return (
    <section id="about" className="py-16 md:py-24 border-b border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-[#0B0D0E]/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-left max-w-2xl mb-12 space-y-3">
          <PillBadge variant="neutral" size="sm" uppercase>
            Purpose & Architecture
          </PillBadge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-100 tracking-tight">
            Built to end operational chaos.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            In student tech clubs, crucial information routinely fractures across unorganized messaging threads, outdated spreadsheets, and expiring meeting invites. GDG MMDU Management System replaces ad-hoc coordination with a clear engineering-grade operational architecture.
          </p>
        </div>

        {/* 3-Column Minimal Border-Separated Feature List */}
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-zinc-800/80 border border-slate-200 dark:border-zinc-800/80 rounded-2xl bg-white dark:bg-[#121517] shadow-xs overflow-hidden">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-6 sm:p-8 flex flex-col justify-between space-y-6 text-left">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#181C1F] border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-[#1A73E8]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <PillBadge variant={pillar.badgeVariant} size="xs" uppercase>
                      {pillar.badge}
                    </PillBadge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
                    {pillar.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/60 flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-zinc-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]" />
                  <span>{pillar.metric}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
