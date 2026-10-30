import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import {
  User,
  LogOut,
  ChevronDown,
  Shield,
  Layers,
  GraduationCap,
  Sparkles,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { MOCK_ROLES } from '../../data/gdgData';
import { ProfileAvatar } from '../common/ProfileAvatar';

export const UserMenu = () => {
  const { currentUser, role, switchRole, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleSwitch = (newRole) => {
    switchRole(newRole);
    setIsOpen(false);
    // Navigate to role-specific dashboard
    const roleRoutes = {
      [MOCK_ROLES.ADMIN]: '/admin/dashboard',
      [MOCK_ROLES.LEAD]: '/lead/dashboard',
      [MOCK_ROLES.MENTOR]: '/mentor/dashboard',
      [MOCK_ROLES.MENTEE]: '/mentee/dashboard',
    };
    navigate(roleRoutes[newRole] || '/admin/dashboard');
  };

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    navigate('/login');
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-[#1a73e8]"
        aria-label="User account menu"
        aria-expanded={isOpen}
      >
        <ProfileAvatar
          src={currentUser?.profileImage || currentUser?.avatar}
          name={currentUser?.name}
          size="sm"
          className="ring-2 ring-slate-200 dark:ring-slate-700 rounded-full"
        />
        <div className="hidden md:block text-left">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight">
            {currentUser?.name}
          </p>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            {role}
          </span>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#131b2a] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          {/* User Details */}
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {currentUser?.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {currentUser?.email}
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              <Shield className="w-2.5 h-2.5" />
              {role} • {currentUser?.domainName || 'Core Team'}
            </div>
          </div>

          {/* Settings & Profile Links */}
          <div className="py-1 border-b border-slate-100 dark:border-slate-800">
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              Settings & Preferences
            </Link>
          </div>

          <div className="pt-1">
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
