import React from 'react';
import { Link } from 'react-router-dom';
import { TwitterX, YouTube, Instagram, LinkedIn, Github } from './Icons';
import gdgLogo from '../../assets/gdgmmdu-logo.jpg';
import { MapPin, Mail, ArrowUpRight } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      name: 'X (formerly Twitter)',
      url: 'https://x.com/gdsc_mmdu',
      icon: TwitterX,
    },
    {
      name: 'Instagram',
      url: 'https://instagram.com/gdg_on_campus_mmdu',
      icon: Instagram,
    },
    {
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/company/79700754',
      icon: LinkedIn,
    },
    {
      name: 'YouTube',
      url: 'https://www.youtube.com/@gdgmmdu',
      icon: YouTube,
    },
    {
      name: 'GitHub',
      url: 'https://github.com/Developer-Student-Clubs-MMDU',
      icon: Github,
    },
  ];

  return (
    <footer className="border-t border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0D0E] text-slate-600 dark:text-zinc-400 text-xs transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Chapter Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <img
                src={gdgLogo}
                alt="GDG MMDU"
                className="h-7 w-auto object-contain rounded"
              />
              <span className="font-bold text-sm text-slate-900 dark:text-zinc-100">
                GDG MMDU
              </span>
            </div>
            <p className="text-slate-500 dark:text-zinc-400 text-xs leading-relaxed">
              Google Developer Group on Campus at Maharishi Markandeshwar (Deemed to be University), Mullana, India.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((item) => {
                const IconComponent = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit GDG MMDU on ${item.name}`}
                    className="p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:text-[#1A73E8] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors"
                  >
                    <IconComponent className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Col 2: Campus Location */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-zinc-200 text-xs uppercase tracking-wider">
              Campus Location
            </h4>
            <div className="flex items-start gap-2 text-slate-500 dark:text-zinc-400 leading-relaxed">
              <MapPin className="w-4 h-4 text-[#EA4335] shrink-0 mt-0.5" />
              <span>
                Maharishi Markandeshwar (Deemed to be University), MM Education Complex, Mullana, Ambala, Haryana 133207, India
              </span>
            </div>
          </div>

          {/* Col 3: Contact Channels */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-zinc-200 text-xs uppercase tracking-wider">
              Contact & Inquiries
            </h4>
            <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
              <Mail className="w-4 h-4 text-[#1A73E8] shrink-0" />
              <a
                href="mailto:dscmmdu@gmail.com"
                className="hover:text-[#1A73E8] dark:hover:text-blue-400 transition-colors"
              >
                dscmmdu@gmail.com
              </a>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-zinc-500 mt-2">
              Faculty Advisory & Student Leadership Hub
            </p>
          </div>

          {/* Col 4: Operations Portal */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-900 dark:text-zinc-200 text-xs uppercase tracking-wider">
              Chapter Operations
            </h4>
            <p className="text-slate-500 dark:text-zinc-400 text-xs leading-relaxed">
              Authorized members can access mentorship tracks, PR code reviews, and meeting schedules.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1 font-semibold text-[#1A73E8] dark:text-blue-400 hover:underline pt-1"
            >
              <span>Access Portal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400 dark:text-zinc-500">
          <p>© {currentYear} GDG on Campus MMDU. Built by MMDU developers for MMDU developers.</p>
          <p className="text-slate-400 dark:text-zinc-600">
            Single operational source of truth · Non-commercial campus student chapter
          </p>
        </div>
      </div>
    </footer>
  );
};
