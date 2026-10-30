import React from 'react';

/**
 * Standardized StatWidget for role portals.
 * Uses exact Google / GDG brand accent colors:
 * - Blue (#1A73E8)
 * - Green (#0F9D58)
 * - Yellow (#F4B400)
 * - Red (#EA4335)
 */
export const StatWidget = ({
  label,
  value,
  subtitle,
  accent = 'blue',
  icon: Icon,
  badgeText,
  badgeVariant = 'neutral',
  className = '',
}) => {
  const accentDots = {
    blue: 'bg-[#1A73E8]',
    green: 'bg-[#0F9D58]',
    yellow: 'bg-[#F4B400]',
    red: 'bg-[#EA4335]',
  };

  const accentIcons = {
    blue: 'text-[#1A73E8] bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60',
    green: 'text-[#0F9D58] bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60',
    yellow: 'text-amber-600 dark:text-[#F4B400] bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60',
    red: 'text-[#EA4335] bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60',
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-5 shadow-xs transition-colors text-left flex flex-col justify-between ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${accentDots[accent] || accentDots.blue}`}
            />
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-zinc-400">
              {label}
            </span>
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
            {value}
          </div>
        </div>

        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              accentIcons[accent] || accentIcons.blue
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(subtitle || badgeText) && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400">
          <span className="truncate">{subtitle}</span>
          {badgeText && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-slate-100 dark:bg-zinc-850 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800 shrink-0">
              {badgeText}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
