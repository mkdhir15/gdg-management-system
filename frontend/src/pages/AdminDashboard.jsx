import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleSidebar } from '../components/portal/RoleSidebar';
import { StatWidget } from '../components/portal/StatWidget';
import { PillBadge } from '../components/common/PillBadge';
import { Button } from '../components/common/Button';
import { GDG_DOMAINS, GDG_MENTORS, GDG_MENTEES, ALL_GDG_USERS } from '../data/gdgData';
import {
  Shield,
  Users,
  Layers,
  Activity,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  UserCheck,
  AlertOctagon,
  FileText
} from 'lucide-react';

export const AdminDashboard = () => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('ALL');

  // Combined members list (Mentors + Mentees + Lead + Admin)
  const [members, setMembers] = useState(() => {
    return ALL_GDG_USERS.map((user) => ({
      ...user,
      verified: true,
      lastActive: 'Today, 2:45 PM',
    }));
  });

  // Audit log mock state
  const [auditLogs] = useState([
    {
      id: 'log-1',
      action: 'Domain Allocation Verified',
      target: 'AI & Applied ML Track',
      actor: 'System Admin',
      timestamp: 'Today, 14:32 IST',
      status: 'SUCCESS',
    },
    {
      id: 'log-2',
      action: 'Google Meet Credentials Sync',
      target: 'Sprint 2 Mentoring Rooms',
      actor: 'Admin',
      timestamp: 'Today, 11:20 IST',
      status: 'SUCCESS',
    },
    {
      id: 'log-3',
      action: 'Member Account Role Provisioned',
      target: 'Mohit (Backend Mentee)',
      actor: 'Admin',
      timestamp: 'Yesterday, 18:40 IST',
      status: 'SUCCESS',
    },
    {
      id: 'log-4',
      action: 'Complaints Escalation Review',
      target: 'App Dev Milestone Verification',
      actor: 'Admin',
      timestamp: 'Yesterday, 16:15 IST',
      status: 'RESOLVED',
    },
  ]);

  const toggleVerification = (userId) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === userId ? { ...m, verified: !m.verified } : m
      )
    );
  };

  const filteredMembers = members.filter((m) => {
    const matchesRole =
      selectedRoleFilter === 'ALL' || m.role?.toUpperCase() === selectedRoleFilter;
    const matchesSearch =
      m.name?.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.email?.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.domain?.toLowerCase().includes(memberSearch.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B0D0E] text-slate-900 dark:text-zinc-100 flex transition-colors selection:bg-[#1A73E8]/20 selection:text-[#1A73E8]">
      {/* Role Navigation Sidebar */}
      <RoleSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Workspace Area */}
      <main className="flex-1 min-w-0 p-6 lg:p-8 space-y-8 overflow-y-auto max-w-7xl mx-auto text-left">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-zinc-800/80 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PillBadge variant="red" size="xs" dot uppercase>
                Root Administration
              </PillBadge>
              <span className="text-xs text-slate-400 dark:text-zinc-500">•</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400">
                MMDU Chapter Telemetry
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-100">
              System Control & Telemetry
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <PillBadge variant="green" size="sm" dot>
              All Systems Operational
            </PillBadge>
          </div>
        </div>

        {/* 1. Complete System Telemetry Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatWidget
            label="Total Chapter Baseline"
            value="19 Accounts"
            subtitle="17 core + Admin & Lead"
            accent="blue"
            icon={Users}
          />
          <StatWidget
            label="Active Mentoring Tracks"
            value="4 Domains"
            subtitle="Web, Backend, App, AI & ML"
            accent="green"
            icon={Layers}
          />
          <StatWidget
            label="System Health"
            value="99.9%"
            subtitle="Zero broken meeting links"
            accent="blue"
            icon={Activity}
          />
          <StatWidget
            label="Security Audits"
            value="Verified"
            subtitle="Role siloing active"
            accent="green"
            icon={Shield}
          />
        </div>

        {/* 2. Domain Track Allocations Matrix */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Mentoring Domain Architecture (4 Tracks)
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Assigned mentors and mentee cohort baselines for MMDU Mullana.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {GDG_DOMAINS.map((domain) => (
              <div
                key={domain.id}
                className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-4 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A73E8]">
                      {domain.slug}
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                      {domain.progress}%
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-zinc-100 mb-2">
                    {domain.name}
                  </h4>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-zinc-400 mb-3">
                    <div>
                      <strong className="text-slate-800 dark:text-zinc-200">Mentor:</strong>{' '}
                      {domain.mentorNames?.join(', ')}
                    </div>
                    <div>
                      <strong className="text-slate-800 dark:text-zinc-200">Mentees ({domain.menteeNames?.length}):</strong>{' '}
                      {domain.menteeNames?.join(', ')}
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/60 text-[11px] text-slate-500 dark:text-zinc-400 flex items-center justify-between">
                  <span>Sprint 2</span>
                  <PillBadge variant="green" size="xs">
                    Allocated
                  </PillBadge>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Member Directory & Role Verification */}
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                Chapter Member Directory & Role Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Verify accounts and inspect role access across the chapter.
              </p>
            </div>

            {/* Search and Role Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                />
              </div>

              <select
                value={selectedRoleFilter}
                onChange={(e) => setSelectedRoleFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-[#181C1F] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
              >
                <option value="ALL">All Roles</option>
                <option value="MENTEE">Mentees</option>
                <option value="MENTOR">Mentors</option>
                <option value="LEAD">Leads</option>
                <option value="ADMIN">Admins</option>
              </select>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-[#181C1F] border-b border-slate-200 dark:border-zinc-800 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Domain Track</th>
                    <th className="px-4 py-3">Official Email</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-slate-700 dark:text-zinc-300">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-zinc-850/50 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-zinc-200 shrink-0">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-zinc-100">
                              {member.name}
                            </span>
                            <span className="block text-[10px] text-slate-400 dark:text-zinc-500">
                              {member.lastActive}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <PillBadge
                          variant={
                            member.role === 'MENTEE'
                              ? 'blue'
                              : member.role === 'MENTOR'
                              ? 'green'
                              : member.role === 'LEAD'
                              ? 'yellow'
                              : 'red'
                          }
                          size="xs"
                          dot
                        >
                          {member.role}
                        </PillBadge>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap font-medium text-slate-600 dark:text-zinc-400">
                        {member.domain || 'Chapter Leadership'}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                        {member.email}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {member.verified ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F9D58]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-[#F4B400]">
                            <Clock className="w-3.5 h-3.5" />
                            Pending
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <Button
                          variant={member.verified ? 'secondary' : 'primary'}
                          size="xs"
                          pill
                          onClick={() => toggleVerification(member.id)}
                        >
                          {member.verified ? 'Revoke' : 'Verify'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 4. System Audit Log */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                System Audit Log & Security Events
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Chronological record of permissions, room provisioning, and credential authorizations.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100 dark:divide-zinc-800/60 text-xs">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/50 dark:hover:bg-zinc-850/40 transition-colors"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-zinc-100">
                        {log.action}
                      </span>
                      <span className="text-slate-400 dark:text-zinc-500">•</span>
                      <span className="text-slate-600 dark:text-zinc-400">{log.target}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 dark:text-zinc-500">
                      Executed by <strong className="text-slate-700 dark:text-zinc-300">{log.actor}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-mono text-slate-400 dark:text-zinc-500">
                      {log.timestamp}
                    </span>
                    <PillBadge variant="green" size="xs">
                      {log.status}
                    </PillBadge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminDashboard;
