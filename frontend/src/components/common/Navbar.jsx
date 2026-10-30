import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from './ThemeToggle';
import gdgLogo from '../../assets/gdgmmdu-logo.jpg';
import { ArrowRight, Menu, X } from 'lucide-react';

/**
 * Public Experience Navbar
 * - Pill style, sticky top
 * - Logo: GDG MMDU Management System
 * - Navigation links ONLY: 'Home', 'About', 'Events', 'Contact'
 * - Actions: ThemeToggle + 'Login' button
 * - STRICT PROHIBITION: Never display internal dashboard items here.
 */
export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Events', href: '#events' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#F8FAFC]/90 dark:bg-[#0B0D0E]/90 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <img
            src={gdgLogo}
            alt="GDG MMDU Logo"
            className="h-8 w-auto object-contain rounded-md"
          />
          <div className="text-left">
            <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-100 flex items-center gap-1.5 leading-tight">
              <span>GDG MMDU</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8]" />
            </div>
            <div className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium leading-none">
              Management System
            </div>
          </div>
        </Link>

        {/* Center: Public Links Only (Pill style container) */}
        <nav className="hidden md:flex items-center border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121517] rounded-full p-1 text-xs font-medium shadow-xs">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-1 rounded-full text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800/80 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Actions: Theme Toggle + Login Button */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold shadow-xs hover:shadow transition-all active:scale-[0.98]"
          >
            <span>Login</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121517] px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/80"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
