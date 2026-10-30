import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { PillBadge } from '../common/PillBadge';
import { ThemeToggle } from '../common/ThemeToggle';
import gdgLogo from '../../assets/gdgmmdu-logo.jpg';
import {
  LayoutDashboard,
  CheckSquare,
  Video,
  AlertCircle,
  Users,
  GitPullRequest,
  ShieldAlert,
  BarChart3,
  Layers,
  Settings,
  LogOut,
  ExternalLink,
  ChevronRight,
  Shield,
  Award,
  BookOpen
} from 'lucide-react';

export const RoleSidebar = ({ activeTab, onTabChange, onOpenIssueModal }) => {
  const { currentUser, role, switchRole, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  // Normalize current role ('mentee' | 'mentor' | 'lead' | 'admin')
  const currentRole = (currentUser?.role || role || 'admin').toLowerCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Role navigation configuration
  const roleNavMap = {
    mentee: [
      { id: 'overview', label: 'My Sprint Overview', icon: LayoutDashboard },
      { id: 'tasks', label: 'Tasks & PRs', icon: GitPullRequest },
      { id: 'meetings', label: 'Scheduled Meetings', icon: Video },
      { id: 'resources', label: 'Domain Curriculum', icon: BookOpen },
    ],
    mentor: [
      { id: 'overview', label: 'Mentor Hub', icon: LayoutDashboard },
      { id: 'mentees', label: 'Assigned Mentees', icon: Users },
      { id: 'reviews', label: 'PR Code Reviews', icon: GitPullRequest },
      { id: 'meetings', label: 'Meeting Manager', icon: Video },
    ],
    lead: [
      { id: 'overview', label: 'Chapter Overview', icon: LayoutDashboard },
      { id: 'domains', label: '4-Domain Health', icon: Layers },
      { id: 'matrix', label: 'Adherence Matrix', icon: BarChart3 },
      { id: 'complaints', label: 'Complaints Stream', icon: ShieldAlert },
    ],
    admin: [
      { id: 'overview', label: 'Telemetry & Stats', icon: LayoutDashboard },
      { id: 'members', label: 'Member Directory', icon: Users },
      { id: 'domains', label: 'Domain Management', icon: Layers },
      { id: 'issues', label: 'System Issues', icon: ShieldAlert },
    ],
  };

  const navItems = roleNavMap[currentRole] || roleNavMap.admin;

  const roleBadgeVariant = {
    mentee: 'blue',
    mentor: 'green',
    lead: 'yellow',
    admin: 'red',
  }[currentRole] || 'blue';

  return (
    <aside className="w-64 shrink-0 flex flex-col border-r border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] h-screen sticky top-0 z-30 transition-colors">
      {/* Top Header / Brand */}
      <div className="p-4 border-b border-slate-200 dark:border-zinc-800/80">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={gdgLogo}
            alt="GDG MMDU"
            className="w-8 h-8 rounded-lg object-contain bg-slate-50 dark:bg-zinc-850 p-0.5 border border-slate-200 dark:border-zinc-800"
          />
          <div className="text-left overflow-hidden">
            <div className="text-xs font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5 leading-tight">
              <span className="truncate">GDGoC MMDU</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#1A73E8] shrink-0" />
            </div>
            <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-mono tracking-wider uppercase">
              Operations Hub
            </span>
          </div>
        </Link>
      </div>

      {/* User Context Card */}
      <div className="p-3 mx-3 my-3 rounded-xl bg-slate-50 dark:bg-[#181C1F] border border-slate-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-zinc-200 shrink-0 border border-slate-300 dark:border-zinc-700">
            {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : currentRole.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden text-left flex-1">
            <div className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
              {currentUser?.name || (currentRole.charAt(0).toUpperCase() + currentRole.slice(1))}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
              {currentUser?.domain || 'MMDU Chapter'}
            </div>
          </div>
        </div>
        <div className="mt-2.5 pt-2 border-t border-slate-200/60 dark:border-zinc-800 flex items-center justify-between">
          <PillBadge variant={roleBadgeVariant} size="xs" uppercase dot>
            {currentRole}
          </PillBadge>
          <span className="text-[10px] font-mono text-slate-400 dark:text-zinc-500">
            Online
          </span>
        </div>
      </div>

      {/* Role Navigation Items */}
      <div className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-wider uppercase text-slate-400 dark:text-zinc-500">
          Navigation
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab ? activeTab === item.id : false;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange && onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-[#1A73E8] text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-850'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-zinc-400'}`} />
                <span>{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/80" />}
            </button>
          );
        })}

        {/* Action Trigger for Issue / Complaint */}
        <div className="pt-4 px-1">
          {currentRole === 'mentee' ? (
            <button
              type="button"
              onClick={onOpenIssueModal}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-[#EA4335] dark:text-rose-400 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Raise Meeting Issue</span>
            </button>
          ) : currentRole === 'mentor' ? (
            <button
              type="button"
              onClick={onOpenIssueModal}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-[#F4B400] text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              <span>Raise Confidential Complaint</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Role Switcher Demo Bar (For Dev / Inspection) */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-[#0B0D0E]/50">
        <div className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 tracking-wider uppercase mb-1.5 text-left">
          Switch Role Preview
        </div>
        <div className="grid grid-cols-4 gap-1">
          {['mentee', 'mentor', 'lead', 'admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                switchRole(r);
                navigate(`/app/${r}`);
              }}
              className={`py-1 text-[10px] font-medium rounded transition-colors ${
                currentRole === r
                  ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold'
                  : 'bg-white dark:bg-zinc-850 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100'
              }`}
            >
              {r.charAt(0).toUpperCase() + r.slice(1, 4)}
            </button>
          ))}
        </div>
      </div>

      {/* Footer Actions: Theme Toggle + Exit/Logout */}
      <div className="p-3 border-t border-slate-200 dark:border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/"
            title="Public Site"
            className="p-1.5 rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-850 hover:text-slate-900 dark:hover:text-zinc-100 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit</span>
        </button>
      </div>
    </aside>
  );
};
