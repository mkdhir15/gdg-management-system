import React, { useState, useEffect } from 'react';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { TaskCard } from '../../components/tasks/TaskCard';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { AnnouncementCard } from '../../components/announcements/AnnouncementCard';
import { ProfileAvatar } from '../../components/common/ProfileAvatar';
import { DashboardMeetingsSection } from '../../components/meetings/DashboardMeetingsSection';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Sparkles,
  CheckSquare,
  FileCheck2,
  ArrowRight,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  taskService,
  projectService,
  submissionService,
  announcementService,
  userService,
} from '../../services/api';

export const MentorDashboard = () => {
  const { currentUser } = useAuth();
  const [myMentees, setMyMentees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [menteesList, taskList, projectList, subList, annList] = await Promise.all([
        userService.getMentees(),
        taskService.getTasks(),
        projectService.getProjects(),
        submissionService.getSubmissions(),
        announcementService.getAnnouncements(),
      ]);
      if (active) {
        setMyMentees(menteesList);
        setTasks(taskList);
        setProjects(projectList);
        setSubmissions(subList);
        setAnnouncements(annList);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const pendingSubmissions = submissions.filter(
    (s) => s.status === 'Submitted' || s.status === 'Under Review'
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        title={`Welcome, ${currentUser?.name || 'Mentor'}`}
        subtitle={`${currentUser?.domain || 'Mentoring'} Track${currentUser?.department ? ` • ${currentUser.department}` : ''}`}
        badge={currentUser?.domain ? `${currentUser.domain} Mentor` : 'Mentor'}
        actions={
          <Link to="/mentor/submissions">
            <Button size="sm" icon={FileCheck2}>
              Review Submissions ({pendingSubmissions.length})
            </Button>
          </Link>
        }
      />

      <QuickActions role="MENTOR" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Assigned Mentees"
          value={`${myMentees.length} Students`}
          subtitle={myMentees.map((m) => m.name).join(', ') || 'No mentees assigned yet'}
          icon={Sparkles}
          accent="purple"
        />
        <StatCard
          title="Active Sprint Tasks"
          value={tasks.length}
          subtitle={`${tasks.filter((t) => t.status === 'In Progress').length} in progress`}
          icon={CheckSquare}
          accent="blue"
        />
        <StatCard
          title="Submissions to Review"
          value={pendingSubmissions.length}
          subtitle="Awaiting mentor validation"
          icon={FileCheck2}
          accent="yellow"
        />
        <StatCard
          title="Track Project Progress"
          value={projects[0] ? `${projects[0].progress}%` : '0%'}
          subtitle={projects[0]?.title || 'No project assigned yet'}
          icon={GraduationCap}
          accent="green"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              My Mentees
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Students assigned to your mentoring track.
            </p>
          </div>
          <Link
            to="/mentor/mentees"
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
          >
            Mentee Profiles <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {myMentees.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
            No mentees assigned yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myMentees.map((mentee) => {
              const menteeTasks = tasks.filter(
                (t) => t.assignedToId === mentee.id || t.assignedTo === mentee.name
              );
              const menteeSubs = submissions.filter(
                (s) => s.menteeId === mentee.id || s.menteeName === mentee.name
              );

              return (
                <Card key={mentee.id} className="p-4 border-slate-200 dark:border-slate-800">
                  <div className="flex items-start gap-3">
                    <ProfileAvatar
                      src={mentee.avatar || mentee.profileImage}
                      name={mentee.name}
                      size="md"
                      className="ring-2 ring-purple-500/30 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {mentee.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {mentee.department || mentee.email}
                      </p>
                      <p className="text-[10px] text-purple-700 dark:text-purple-300 font-medium mt-0.5">
                        {mentee.domain || 'Mentee'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Sprint Tasks:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {menteeTasks.length} Assigned
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Submissions:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {menteeSubs.length} Received
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Link to="/mentor/submissions" className="flex-1">
                      <Button size="xs" variant="outline" className="w-full text-[11px]">
                        View Work
                      </Button>
                    </Link>
                    <Link to="/mentor/feedback" className="flex-1">
                      <Button size="xs" variant="secondary" className="w-full text-[11px]">
                        Feedback
                      </Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Sprint Tasks
            </h2>
            <Link
              to="/mentor/tasks"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              All Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tasks.length === 0 ? (
            <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
              No tasks created yet.
            </Card>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 3).map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Recent PR Submissions
            </h2>
            <Link
              to="/mentor/submissions"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              Review Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {submissions.length === 0 ? (
              <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
                No submissions for this track right now.
              </Card>
            ) : (
              submissions.slice(0, 3).map((sub) => (
                <Card key={sub.id} className="p-3.5 border-slate-200 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {sub.taskTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Submitted by <span className="font-semibold text-purple-600 dark:text-purple-400">{sub.menteeName}</span> • {sub.submittedAt}
                      </div>
                    </div>
                    <Badge variant={sub.status === 'Approved' ? 'green' : 'yellow'}>
                      {sub.status}
                    </Badge>
                  </div>
                  {sub.mentorFeedback && (
                    <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg italic">
                      "{sub.mentorFeedback}"
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {projects.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Track Projects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        </div>
      )}

      <DashboardMeetingsSection />

      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Chapter Announcements
        </h2>
        {announcements.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800">
            No announcements yet.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {announcements.slice(0, 2).map((ann) => (
              <AnnouncementCard key={ann.id} announcement={ann} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
