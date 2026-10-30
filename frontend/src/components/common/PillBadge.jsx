import React from 'react';

/**
 * Standardized PillBadge component for status badges and uppercase eyebrow labels.
 * Follows the GDG semantic color rules:
 * - Blue: #1A73E8 (Primary actions, main focus highlights)
 * - Green: #0F9D58 (Completed, verified, on-track)
 * - Yellow: #F4B400 (Pending, review, warning)
 * - Red: #EA4335 (Urgent alerts, rejected, issue tags)
 */
export const PillBadge = ({
  children,
  variant = 'blue',
  size = 'sm',
  dot = false,
  uppercase = false,
  className = '',
}) => {
  const variantStyles = {
    blue: 'bg-blue-50 dark:bg-blue-950/40 text-[#1A73E8] dark:text-blue-400 border-blue-200 dark:border-blue-900/60',
    green: 'bg-emerald-50 dark:bg-emerald-950/40 text-[#0F9D58] dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/60',
    yellow: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-[#F4B400] border-amber-200 dark:border-amber-900/60',
    red: 'bg-rose-50 dark:bg-rose-950/40 text-[#EA4335] dark:text-rose-400 border-rose-200 dark:border-rose-900/60',
    neutral: 'bg-slate-100 dark:bg-zinc-850 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-800',
  };

  const sizeStyles = {
    xs: 'text-[10px] px-2 py-0.5',
    sm: 'text-xs px-2.5 py-0.5',
    md: 'text-xs px-3 py-1',
  };

  const dotColors = {
    blue: 'bg-[#1A73E8]',
    green: 'bg-[#0F9D58]',
    yellow: 'bg-[#F4B400]',
    red: 'bg-[#EA4335]',
    neutral: 'bg-slate-400 dark:bg-zinc-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold select-none transition-colors ${
        variantStyles[variant] || variantStyles.blue
      } ${sizeStyles[size] || sizeStyles.sm} ${uppercase ? 'uppercase tracking-wider' : ''} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColors[variant] || dotColors.blue}`}
        />
      )}
      {children}
    </span>
  );
};
