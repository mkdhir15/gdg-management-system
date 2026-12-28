import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { TaskCard } from '../../components/tasks/TaskCard';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { EventCard } from '../../components/events/EventCard';
import { AnnouncementCard } from '../../components/announcements/AnnouncementCard';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { NewComplaintModal } from '../../components/complaints/NewComplaintModal';
import { DashboardMeetingsSection } from '../../components/meetings/DashboardMeetingsSection';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  CheckSquare,
  Clock,
  MessageSquare,
  ArrowRight,
  Mail,
  FolderGit2,
  AlertCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  taskService,
  projectService,
  submissionService,
  announcementService,
  eventService,
  userService,
} from '../../services/api';

export const MenteeDashboard = () => {
  const { currentUser } = useAuth();
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);

  const [mentor, setMentor] = useState(null);
  const [domainName, setDomainName] = useState('');
  const [myTasks, setMyTasks] = useState([]);
  const [myProjects, setMyProjects] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [mentorInfo, taskList, projectList, subList, eventList, annList] = await Promise.all([
        userService.getMyMentor(),
        taskService.getTasks(),
        projectService.getProjects(),
        submissionService.getSubmissions(),
        eventService.getEvents(),
        announcementService.getAnnouncements(),
      ]);
      if (active) {
        const assigned = mentorInfo?.mentors?.[0] || null;
        setMentor(assigned);
        setDomainName(
          assigned?.domain || mentorInfo?.domains?.[0]?.name || currentUser?.domain || ''
        );
        setMyTasks(taskList);
        setMyProjects(projectList);
        setMySubmissions(subList);
        setEvents(eventList);
        setAnnouncements(annList);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [currentUser?.domain]);

  const latestFeedback = mySubmissions.find((s) => s.mentorFeedback);
  const nextDueTask = myTasks.find((t) => t.dueDate && t.status !== 'Approved');

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`Welcome back, ${currentUser?.name || 'Mentee'}`}
        subtitle={`${domainName ? `${domainName} Track` : 'Mentee Workspace'}${mentor ? ` • Assigned Mentor: ${mentor.name}` : ''}`}
        badge={domainName ? `${domainName} Track` : 'Mentee'}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={AlertCircle}
              onClick={() => setIsIssueModalOpen(true)}
            >
              Report Issue
            </Button>
            <Link to="/mentee/tasks">
              <Button size="sm" icon={CheckSquare}>
                Submit Sprint Task
              </Button>
            </Link>
          </div>
        }
      />

      <QuickActions role="MENTEE" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Assigned Tasks"
          value={myTasks.length}
          subtitle={`${myTasks.filter((t) => t.status !== 'Approved').length} pending action`}
          icon={CheckSquare}
          accent="blue"
        />
        <StatCard
          title="Milestone Project"
          value={myProjects[0] ? `${myProjects[0].progress}%` : '0%'}
          subtitle={myProjects[0]?.title || 'No project assigned yet'}
          icon={Sparkles}
          accent="green"
        />
        <StatCard
          title="My Submissions"
          value={mySubmissions.length}
          subtitle={`${mySubmissions.filter((s) => s.status === 'Approved').length} approved by mentor`}
          icon={BookOpen}
          accent="purple"
        />
        <StatCard
          title="Upcoming Deadline"
          value={nextDueTask ? nextDueTask.dueDate : '—'}
          subtitle={nextDueTask ? nextDueTask.title : 'No active deadlines'}
          icon={Clock}
          accent="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5 border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Assigned Mentor
            </span>
            {domainName && <Badge variant="blue">{domainName}</Badge>}
          </div>

          {mentor ? (
            <>
              <div className="flex items-center gap-3.5 mb-4">
                <ProfileAvatar
                  src={mentor.avatar || mentor.profileImage}
                  name={mentor.name}
                  role={mentor.role}
                  size="lg"
                  className="ring-2 ring-blue-500/30 shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {mentor.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mentor.domain || 'Technical Mentor'}
                  </p>
                </div>
              </div>

              {mentor.bio && (
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {mentor.bio}
                </p>
              )}

              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{mentor.email}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              <GraduationCap className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              No mentor assigned yet.
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Link to="/mentee/mentor">
              <Button size="sm" variant="outline" className="w-full text-xs">
                View Mentor &amp; Track Details
              </Button>
            </Link>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                My Sprint Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tasks assigned to {currentUser?.name || 'you'}.
              </p>
            </div>
            <Link
              to="/mentee/tasks"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              All My Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {myTasks.length === 0 ? (
              <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
                No sprint tasks assigned yet.
              </Card>
            ) : (
              myTasks.map((task) => <TaskCard key={task.id} task={task} />)
            )}
          </div>
        </div>
      </div>

      {latestFeedback && (
        <Card className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/60">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-900 dark:text-emerald-200">
                  Latest Mentor Review{latestFeedback.mentorName ? ` from ${latestFeedback.mentorName}` : ''}
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                  {latestFeedback.score !== null && latestFeedback.score !== undefined
                    ? `Score: ${latestFeedback.score}/100`
                    : latestFeedback.status}
                </span>
              </div>
              <p className="text-emerald-800 dark:text-emerald-300 mt-1 italic">
                "{latestFeedback.mentorFeedback}"
              </p>
              <div className="mt-2 text-[11px] text-emerald-700/80 dark:text-emerald-400">
                Task: {latestFeedback.taskTitle} • Submitted {latestFeedback.submittedAt}
              </div>
            </div>
          </div>
        </Card>
      )}

      {myProjects.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              My Assigned Project{domainName ? ` (${domainName})` : ''}
            </h2>
            <Link
              to="/mentee/projects"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Project Details →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myProjects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        </div>
      )}

      <DashboardMeetingsSection />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming Chapter Events
            </h2>
            <Link
              to="/mentee/events"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              All Events →
            </Link>
          </div>
          {events.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No upcoming events yet.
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
              to="/mentee/announcements"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              View Bulletins →
            </Link>
          </div>
          {announcements.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No announcements yet.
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

      <NewComplaintModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
      />
    </div>
  );
};
