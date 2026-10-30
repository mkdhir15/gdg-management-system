import React from 'react';
import {
  GraduationCap,
  FolderGit2,
  Calendar,
  Megaphone,
} from 'lucide-react';

const COVERAGE_ITEMS = [
  {
    title: 'Mentoring',
    description: 'Direct technical guidance and 1:1 sprint reviews between chapter mentors and mentees.',
    icon: GraduationCap,
    iconColor: 'text-[#4285F4]',
    iconBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200/60 dark:border-blue-900/40',
  },
  {
    title: 'Tasks and Projects',
    description: 'Structured roadmaps, repository submissions, and actionable pull-request feedback.',
    icon: FolderGit2,
    iconColor: 'text-[#34A853]',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-900/40',
  },
  {
    title: 'Meetings',
    description: 'Scheduled sprint syncs, agendas, and shared meeting links stored in one place.',
    icon: Calendar,
    iconColor: 'text-[#FBBC04]',
    iconBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-900/40',
  },
  {
    title: 'Events and Announcements',
    description: 'Campus workshops, hackathons, and official Google Developer Groups chapter news.',
    icon: Megaphone,
    iconColor: 'text-[#EA4335]',
    iconBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/40',
  },
];

export const PortalCoverageStrip = () => {
  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {COVERAGE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-5 sm:p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111111] text-left transition-all shadow-xs"
            >
              <div
                className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3.5 ${item.iconBg}`}
              >
                <Icon className={`w-4 h-4 ${item.iconColor}`} />
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed font-normal">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
