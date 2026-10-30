import React, { useState } from 'react';
import { PillBadge } from '../common/PillBadge';
import { Button } from '../common/Button';
import { Video, Calendar, Clock, User, Copy, Check, ExternalLink } from 'lucide-react';

export const MeetingCard = ({
  meeting,
  onJoin,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const meetUrl = meeting.meetUrl || meeting.link || 'https://meet.google.com/gdg-mmdu-sync';

  const handleCopyLink = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(meetUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-5 shadow-xs transition-colors text-left flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <PillBadge variant="blue" size="xs" dot>
            {meeting.domain || 'Chapter Sprint'}
          </PillBadge>
          <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            {meeting.status || 'Confirmed'}
          </span>
        </div>

        {/* Meeting Title */}
        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-zinc-100 mb-2 leading-snug">
          {meeting.title}
        </h4>

        {/* Meeting Details (Date, Time, Host) */}
        <div className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
            <span>{meeting.date || 'Today, Oct 17, 2026'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
            <span>{meeting.time || '6:30 PM - 7:30 PM IST'}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0" />
            <span>Hosted by <strong className="text-slate-800 dark:text-zinc-200">{meeting.host || meeting.mentorName || 'Harsh'}</strong></span>
          </div>
        </div>

        {/* Attendees snippet if available */}
        {meeting.attendees && meeting.attendees.length > 0 && (
          <div className="mb-4 pt-2 border-t border-slate-100 dark:border-zinc-800/60">
            <div className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 uppercase tracking-wider mb-1.5">
              Attendees ({meeting.attendees.length})
            </div>
            <div className="flex flex-wrap gap-1">
              {meeting.attendees.map((name, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 dark:bg-zinc-850 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 1-Click Google Meet Launch Action */}
      <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/60 flex items-center gap-2">
        <a
          href={meetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1"
        >
          <Button
            variant="primary"
            size="sm"
            pill
            icon={Video}
            className="w-full justify-center bg-[#1A73E8] hover:bg-[#1557B0]"
          >
            Join Google Meet
          </Button>
        </a>

        <button
          type="button"
          onClick={handleCopyLink}
          title="Copy Meet link"
          className="p-2 rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-850 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-[#0F9D58]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      </div>
    </div>
  );
};
