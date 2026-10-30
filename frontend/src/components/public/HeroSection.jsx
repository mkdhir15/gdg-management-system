import React from 'react';
import { Link } from 'react-router-dom';
import { PillBadge } from '../common/PillBadge';
import { Button } from '../common/Button';
import { ArrowRight, Calendar, Sparkles, Terminal, Code2, Users } from 'lucide-react';

export const HeroSection = () => {
  return (
    <section id="home" className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column (55% / 7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <PillBadge variant="blue" size="sm" dot uppercase>
              GDGOC MMDU · MANAGEMENT PLATFORM
            </PillBadge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100 leading-[1.12]">
              Manage GDGoC. <span className="text-[#1A73E8]">Better.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-xl leading-relaxed">
              The single operational hub for Google Developer Group on Campus at Maharishi Markandeshwar (Deemed to be University), Mullana. Eliminating fractured WhatsApp updates with organized sprint deliverables, first-class Google Meet schedules, and verified code reviews.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="#events">
                <Button variant="primary" pill size="md" icon={Calendar}>
                  Explore Events
                </Button>
              </a>

              <Link to="/login">
                <Button variant="outline" pill size="md" icon={ArrowRight} iconPosition="right">
                  Portal Login
                </Button>
              </Link>
            </div>

            {/* Quick Metrics Tag */}
            <div className="pt-4 flex items-center gap-6 text-xs text-slate-500 dark:text-zinc-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0F9D58]" />
                <span className="font-medium text-slate-700 dark:text-zinc-300">4 Active Domains</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1A73E8]" />
                <span className="font-medium text-slate-700 dark:text-zinc-300">MMDU Mullana Chapter</span>
              </div>
            </div>
          </div>

          {/* Right Column (45% / 5 cols): Compact real-world community photo grid/frame placeholder */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-2xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-4 shadow-sm">
              
              {/* Photo Frame Placeholder Grid */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                
                {/* Photo 1: DevFest Campus */}
                <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/60 dark:border-zinc-800 p-3 h-36 flex flex-col justify-between relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">DevFest Mullana</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#F4B400]" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">Main Auditorium</p>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500">500+ Campus Attendees</p>
                  </div>
                </div>

                {/* Photo 2: Cloud Study Jams */}
                <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/60 dark:border-zinc-800 p-3 h-36 flex flex-col justify-between relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Lab 4 Workshops</span>
                    <Terminal className="w-3.5 h-3.5 text-[#1A73E8]" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">Vertex AI & Cloud</p>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500">Hands-on Qwiklabs</p>
                  </div>
                </div>

                {/* Photo 3: Code Sprints */}
                <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/60 dark:border-zinc-800 p-3 h-36 flex flex-col justify-between relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Sprint Review</span>
                    <Code2 className="w-3.5 h-3.5 text-[#0F9D58]" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">Weekly Mentoring</p>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500">PR Submissions & Git</p>
                  </div>
                </div>

                {/* Photo 4: Hackathon Teams */}
                <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-850 border border-slate-200/60 dark:border-zinc-800 p-3 h-36 flex flex-col justify-between relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">Solution Challenge</span>
                    <Users className="w-3.5 h-3.5 text-[#EA4335]" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-zinc-200">MMDU Engineering</p>
                    <p className="text-[10px] text-slate-500 dark:text-zinc-500">Cross-domain Teams</p>
                  </div>
                </div>

              </div>

              {/* Clean Pill Caption */}
              <div className="py-2 px-3 rounded-full bg-slate-100 dark:bg-[#181C1F] border border-slate-200 dark:border-zinc-800 flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]" />
                <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                  Built by MMDU developers for MMDU developers
                </span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
