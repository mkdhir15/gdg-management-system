import React from 'react';
import { PillBadge } from '../common/PillBadge';
import { Button } from '../common/Button';
import { Link } from 'react-router-dom';
import { GDG_MENTORS } from '../../data/gdgData';
import { TwitterX, YouTube, Instagram, LinkedIn, Github } from '../common/Icons';
import { MapPin, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export const ContactSection = () => {
  // Core leadership directory
  const teamMembers = [
    {
      name: 'Faculty Advisor',
      role: 'Chapter Patron & Faculty Lead',
      domain: 'MMDU Department of CSE',
      linkedin: 'https://linkedin.com/school/maharishi-markandeshwar-university-mullana',
    },
    {
      name: 'Campus Lead',
      role: 'GDGoC Chapter Organizer',
      domain: 'Core Leadership',
      linkedin: 'https://www.linkedin.com/company/79700754',
    },
    ...GDG_MENTORS.map((m) => ({
      name: m.name,
      role: `Domain Mentor • ${m.domain}`,
      domain: m.domain,
      linkedin: 'https://www.linkedin.com/company/79700754',
    })),
  ];

  const socialLinks = [
    {
      name: 'X (formerly Twitter)',
      url: 'https://x.com/gdsc_mmdu',
      handle: '@gdsc_mmdu',
      icon: TwitterX,
    },
    {
      name: 'Instagram',
      url: 'https://instagram.com/gdg_on_campus_mmdu',
      handle: '@gdg_on_campus_mmdu',
      icon: Instagram,
    },
    {
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/company/79700754',
      handle: 'GDG on Campus MMDU',
      icon: LinkedIn,
    },
    {
      name: 'YouTube',
      url: 'https://www.youtube.com/@gdgmmdu',
      handle: '@gdgmmdu',
      icon: YouTube,
    },
    {
      name: 'GitHub',
      url: 'https://github.com/Developer-Student-Clubs-MMDU',
      handle: 'Developer-Student-Clubs-MMDU',
      icon: Github,
    },
  ];

  return (
    <section id="contact" className="py-16 md:py-24 border-b border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0D0E] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* About & Meet the Team */}
        <div className="space-y-8 text-left">
          <div className="space-y-3 max-w-2xl">
            <PillBadge variant="blue" size="sm" uppercase>
              About & Meet the Team
            </PillBadge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-100 tracking-tight">
              MMDU Chapter Leadership
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Google Developer Group on Campus at Maharishi Markandeshwar (Deemed to be University), Mullana, Ambala. Powered by student leads and experienced mentors across 4 core engineering domains.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {teamMembers.slice(0, 8).map((member) => (
              <div
                key={member.name}
                className="p-4 rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-[#121517] flex flex-col justify-between space-y-3 text-left"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 dark:text-zinc-100">
                      {member.name}
                    </span>
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} LinkedIn Profile`}
                      className="text-slate-400 hover:text-[#1A73E8] dark:hover:text-blue-400"
                    >
                      <LinkedIn className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 font-medium leading-snug">
                    {member.role}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-zinc-800/60 text-[10px] text-slate-400 dark:text-zinc-500 uppercase tracking-wider font-semibold">
                  {member.domain}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connect & Portal Direct Access Panel */}
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800/80 bg-slate-50/60 dark:bg-[#121517] p-8 md:p-10 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
            
            {/* Left Info (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <PillBadge variant="green" size="sm" uppercase>
                Official Campus Channels
              </PillBadge>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-zinc-100 tracking-tight">
                Connect with GDG on Campus MMDU
              </h3>
              
              <div className="space-y-3 text-xs text-slate-600 dark:text-zinc-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EA4335] shrink-0 mt-0.5" />
                  <span>
                    Maharishi Markandeshwar (Deemed to be University), MM Education Complex, Mullana, Haryana 133207, India
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#1A73E8] shrink-0" />
                  <a
                    href="mailto:dscmmdu@gmail.com"
                    className="hover:text-[#1A73E8] font-medium transition-colors"
                  >
                    dscmmdu@gmail.com
                  </a>
                </div>
              </div>

              {/* Social Channels Row */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {socialLinks.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#181C1F] text-slate-700 dark:text-zinc-300 hover:border-[#1A73E8] text-xs transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="font-medium text-[11px]">{s.handle}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Right Access Box (5 cols) */}
            <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#181C1F] space-y-4">
              <div className="flex items-center gap-2 text-[#1A73E8]">
                <ShieldCheck className="w-5 h-5" />
                <span className="font-bold text-sm text-slate-900 dark:text-zinc-100">
                  Operations Workspace
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                Registered students, appointed track mentors, leads, and faculty advisors can sign in directly to manage tasks, meeting syncs, and reviews.
              </p>
              <Link to="/login" className="block">
                <Button variant="primary" pill size="md" className="w-full" icon={ArrowRight} iconPosition="right">
                  Enter Portal Workspace
                </Button>
              </Link>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
