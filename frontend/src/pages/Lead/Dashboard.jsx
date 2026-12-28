import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/common/StatCard';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { EventCard } from '../../components/events/EventCard';
import { AnnouncementCard } from '../../components/announcements/AnnouncementCard';
import { DashboardMeetingsSection } from '../../components/meetings/DashboardMeetingsSection';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { QuickActions } from '../../components/dashboard/QuickActions';
import {
  GraduationCap,
  Sparkles,
  FolderGit2,
  FileBarChart,
  ArrowRight,
  Layers,
  Code,
  Server,
  Smartphone,
  Cpu,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  dashboardService,
  projectService,
  eventService,
  announcementService,
} from '../../services/api';

export const LeadDashboard = () => {
  const [stats, setStats] = useState(null);
  const [domains, setDomains] = useState([]);
  const [projects, setProjects] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const [s, d, p, e, a] = await Promise.all([
        dashboardService.getOverviewStats(),
        dashboardService.getDomains(),
        projectService.getProjects(),
        eventService.getEvents(),
        announcementService.getAnnouncements(),
      ]);
      setStats(s);
      setDomains(d);
      setProjects(p);
      setEvents(e);
      setAnnouncements(a);
    };
    fetchData();
  }, []);

  const domainIcons = {
    'web-dev': Code,
    'backend-dev': Server,
    'app-dev': Smartphone,
    'ai-ml': Cpu,
  };

  const domainBadges = {
    blue: 'blue',
    green: 'green',
    yellow: 'yellow',
    purple: 'purple',
  };

  const counts = stats?.counts || {};

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Campus Lead Operations Cockpit"
        subtitle="GDG on Campus MMDU • Chapter analytics, mentoring oversight, and milestone velocity."
        badge="Campus Organizer"
        actions={
          <Link to="/lead/reports">
            <Button size="sm" icon={FileBarChart} variant="outline">
              Chapter Reports &amp; Analytics
            </Button>
          </Link>
        }
      />

      <QuickActions role="LEAD" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Mentors"
          value={counts.mentors ?? 0}
          subtitle="Active engineering mentors"
          icon={GraduationCap}
          accent="blue"
        />
        <StatCard
          title="Total Mentees"
          value={counts.mentees ?? 0}
          subtitle="Active student cohort"
          icon={Sparkles}
          accent="green"
        />
        <StatCard
          title="Mentoring Domains"
          value={counts.domains ?? domains.length}
          subtitle="Active chapter tracks"
          icon={Layers}
          accent="yellow"
        />
        <StatCard
          title="Active Projects"
          value={counts.projects ?? projects.length}
          subtitle="Campus impact solutions"
          icon={FolderGit2}
          accent="purple"
        />
      </div>

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Mentoring Program Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active mentor and mentee counts across chapter engineering domains.
            </p>
          </div>
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Total:{' '}
            <span className="text-blue-600 dark:text-blue-400">{counts.mentors ?? 0} Mentors</span> •{' '}
            <span className="text-emerald-600 dark:text-emerald-400">{counts.mentees ?? 0} Mentees</span> •{' '}
            <span className="text-purple-600 dark:text-purple-400">{counts.domains ?? domains.length} Domains</span>
          </div>
        </div>

        {domains.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
            No mentoring domains configured yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {domains.map((domain) => {
              const Icon = domainIcons[domain.slug] || Layers;
              const badgeVariant = domainBadges[domain.color] || 'blue';

              return (
                <Card key={domain.id} className="p-5 border-slate-200 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-800 dark:text-slate-200 shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {domain.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {domain.mentorCount} Mentor{domain.mentorCount === 1 ? '' : 's'} •{' '}
                          {domain.menteeCount} Mentee{domain.menteeCount === 1 ? '' : 's'}
                        </p>
                      </div>
                    </div>
                    <Badge variant={badgeVariant}>Active Track</Badge>
                  </div>

                  {domain.description && (
                    <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {domain.description}
                    </p>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Chapter Projects
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Milestone projects tracked in the database.
              </p>
            </div>
            <Link
              to="/lead/projects"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              All Projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No active projects recorded yet.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4 border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Mentoring Roster Quick Access
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Inspect active mentors ({counts.mentors ?? 0}) or mentees ({counts.mentees ?? 0}).
            </p>
            <div className="flex gap-2">
              <Link to="/lead/mentors" className="flex-1">
                <Button size="sm" variant="outline" className="w-full text-xs">
                  View Mentors
                </Button>
              </Link>
              <Link to="/lead/mentees" className="flex-1">
                <Button size="sm" variant="outline" className="w-full text-xs">
                  View Mentees
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>

      <DashboardMeetingsSection />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Chapter Events
            </h2>
            <Link
              to="/lead/events"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Manage Events →
            </Link>
          </div>
          {events.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No events scheduled yet.
            </Card>
          ) : (
            <div className="space-y-4">
              {events.slice(0, 2).map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Chapter Announcements
            </h2>
            <Link
              to="/lead/announcements"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Post Notice →
            </Link>
          </div>
          {announcements.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No announcements posted yet.
            </Card>
          ) : (
            <div className="space-y-4">
              {announcements.slice(0, 2).map((ann) => (
                <AnnouncementCard key={ann.id} announcement={ann} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
