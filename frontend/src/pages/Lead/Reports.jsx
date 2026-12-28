import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { dashboardService, projectService } from '../../services/api';

export const LeadReports = () => {
  const [stats, setStats] = useState(null);
  const [domains, setDomains] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [s, d, p] = await Promise.all([
        dashboardService.getOverviewStats(),
        dashboardService.getDomains(),
        projectService.getProjects(),
      ]);
      if (active) {
        setStats(s);
        setDomains(d);
        setProjects(p);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const counts = stats?.counts || {};
  const totalMentees = counts.mentees || 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Chapter Analytics &amp; Reports"
        subtitle="Live counts and domain distribution fetched from the chapter database."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Domains"
          value={counts.domains ?? domains.length}
          subtitle="Configured engineering tracks"
          accent="blue"
        />
        <StatCard
          title="Active Mentors"
          value={counts.mentors ?? 0}
          subtitle={`${totalMentees} enrolled mentees`}
          accent="green"
        />
        <StatCard
          title="Pending Escalations"
          value={(counts.pending_mentee_issues || 0) + (counts.pending_complaints || 0)}
          subtitle="Open issues &amp; complaints"
          accent="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            Track Enrollment Breakdown
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Distribution of {totalMentees} mentees across {domains.length} domains.
          </p>

          {domains.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No domain data available yet.</p>
          ) : (
            <div className="space-y-4">
              {domains.map((domain) => {
                const percentage =
                  totalMentees > 0 ? Math.round((domain.menteeCount / totalMentees) * 100) : 0;
                const colorClasses =
                  {
                    blue: 'bg-blue-600 dark:bg-blue-500',
                    green: 'bg-emerald-600 dark:bg-emerald-500',
                    yellow: 'bg-amber-500 dark:bg-amber-400',
                    purple: 'bg-purple-600 dark:bg-purple-500',
                  }[domain.color] || 'bg-blue-600';

                return (
                  <div key={domain.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {domain.name}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {domain.menteeCount} Mentees ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${colorClasses} rounded-full`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                      Mentors: {domain.mentorCount}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5 border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            Active Chapter Projects
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Current milestone progress across track repositories.
          </p>

          {projects.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">No projects recorded yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {proj.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {proj.domain || 'Chapter'} • {proj.status}
                    </div>
                  </div>
                  <Badge variant="blue">{proj.progress}%</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
