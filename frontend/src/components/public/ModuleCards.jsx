import React from 'react';
import { PillBadge } from '../common/PillBadge';
import { Users, GitPullRequest, Video, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ModuleCards = () => {
  const modules = [
    {
      title: 'Chapter Directory & Domain Silos',
      subtitle: 'Mentors, mentees, and core leads indexed by domain',
      icon: Users,
      color: 'blue',
      description:
        'Structured rosters for Web, Backend, App Dev, and AI & Applied ML tracks. Clear mentor-mentee assignments with contact points and progress tracking.',
      details: ['4 Technical Domains', '6 Mentors & 11 Mentees', 'Verified Roles'],
    },
    {
      title: 'Sprint Deliverables & Reviews',
      subtitle: 'Code PR evaluations and milestone scoring',
      icon: GitPullRequest,
      color: 'green',
      description:
        'Bi-weekly milestone pull request reviews, status workflows, and mentor scorecards to keep chapter projects ship-ready and transparent.',
      details: ['Pull Request Reviews', 'Milestone Deadlines', 'Task Backlogs'],
    },
    {
      title: 'First-Class Meeting Schedules',
      subtitle: 'Verified Google Meet links with zero lost rooms',
      icon: Video,
      color: 'yellow',
      description:
        'One-click Google Meet joins for upcoming sprint office hours. Domain-specific syncs protect student time and ensure regular mentor feedback.',
      details: ['Valid meet.google.com URLs', '1-Click Participant Join', 'Issue Escalation Channel'],
    },
    {
      title: 'Campus Event Operations',
      subtitle: 'Flagship workshops, Cloud Jams & DevFest Mullana',
      icon: Calendar,
      color: 'red',
      description:
        'Public calendar of workshops, hackathons, and technical symposiums held at MMDU campus with student RSVP capacity counters.',
      details: ['Public Event Discovery', 'RSVP & Capacity Tracking', 'MMDU Venue Directory'],
    },
  ];

  return (
    <section className="py-16 md:py-24 border-b border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0D0E] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-left max-w-2xl mb-12 space-y-3">
          <PillBadge variant="blue" size="sm" uppercase>
            Operational Clarity
          </PillBadge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-100 tracking-tight">
            Four integrated chapter pillars.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
            Every core functional requirement of our GDGoC chapter at MMDU is organized into isolated, purpose-built operational interfaces.
          </p>
        </div>

        {/* 4 Clean Modular Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((m) => {
            const Icon = m.icon;
            const badgeVariants = {
              blue: 'blue',
              green: 'green',
              yellow: 'yellow',
              red: 'red',
            };

            return (
              <div
                key={m.title}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-[#121517] p-6 sm:p-7 flex flex-col justify-between space-y-6 hover:border-slate-300 dark:hover:border-zinc-700 transition-all text-left shadow-xs"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#181C1F] border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-[#1A73E8]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <PillBadge variant={badgeVariants[m.color]} size="xs" uppercase>
                      {m.color}
                    </PillBadge>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
                      {m.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 font-medium">
                      {m.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {m.description}
                  </p>
                </div>

                {/* Details list */}
                <div className="pt-4 border-t border-slate-200/60 dark:border-zinc-800/60 flex flex-wrap gap-2">
                  {m.details.map((detail) => (
                    <span
                      key={detail}
                      className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white dark:bg-[#181C1F] border border-slate-200/80 dark:border-zinc-800 text-slate-600 dark:text-zinc-300"
                    >
                      {detail}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
