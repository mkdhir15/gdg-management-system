import React from 'react';
import { useParams, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig } from '../data/roleConfig';
import { DashboardShell } from '../components/dashboard/DashboardShell';
import { OverviewSection } from '../components/dashboard/sections/OverviewSection';
import { MembersSection } from '../components/dashboard/sections/MembersSection';
import { PersonalSpace } from '../components/portal-preview/PersonalSpace';
import {
  TasksSection,
  ProjectsSection,
  MeetingsSection,
  EventsSection,
  AnnouncementsSection,
  MyMentorSection,
  MyMenteesSection,
  MentoringSection,
  RaiseIssueSection,
  MenteeIssuesSection,
  ComplaintsSection,
  ProgressReportsSection,
  EvaluationsSection,
  RolesAndAccessSection,
} from '../components/dashboard/sections/GenericSections';
import { getSectionData } from '../data';

export const DashboardPage = () => {
  const { currentUser, role } = useAuth();
  const { section } = useParams();

  // Determine role config
  const userRole = (role || currentUser?.role || 'MENTEE').toUpperCase();
  const roleConfig = getRoleConfig(userRole);

  const activeSection = section || 'overview';

  // Rule: /dashboard/:section shows that section only if it is in the role's allowed list;
  // any other section redirects to /dashboard.
  if (!roleConfig.allowedSections.includes(activeSection)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Count of announcements if any data exists
  const announcements = getSectionData('announcements', userRole, currentUser);
  const announcementsCount = announcements.filter((a) => a.unread).length || announcements.length || 0;

  // Render view by section key
  const renderSectionView = () => {
    switch (activeSection) {
      case 'overview':
        return <OverviewSection role={userRole} currentUser={currentUser} />;

      case 'members':
        // Members is allowed only for LEAD and ADMIN
        if (userRole !== 'ADMIN' && userRole !== 'LEAD') {
          return <Navigate to="/dashboard" replace />;
        }
        return <MembersSection />;

      case 'personal-space':
        // Personal space exists only for MENTOR and MENTEE
        if (userRole !== 'MENTOR' && userRole !== 'MENTEE') {
          return <Navigate to="/dashboard" replace />;
        }
        return <PersonalSpace role={userRole.toLowerCase()} />;

      case 'tasks':
        return <TasksSection role={userRole} user={currentUser} />;

      case 'projects':
        return <ProjectsSection role={userRole} user={currentUser} />;

      case 'meetings':
        return <MeetingsSection role={userRole} user={currentUser} />;

      case 'events':
        return <EventsSection />;

      case 'announcements':
        return <AnnouncementsSection role={userRole} user={currentUser} />;

      case 'my-mentor':
        return <MyMentorSection user={currentUser} />;

      case 'my-mentees':
        return <MyMenteesSection user={currentUser} />;

      case 'mentoring':
        return <MentoringSection />;

      case 'raise-issue':
        return <RaiseIssueSection />;

      case 'mentee-issues':
        return <MenteeIssuesSection role={userRole} user={currentUser} />;

      case 'complaints':
        // Complaints NEVER appears for MENTEE
        if (userRole === 'MENTEE') {
          return <Navigate to="/dashboard" replace />;
        }
        return <ComplaintsSection role={userRole} user={currentUser} />;

      case 'progress-reports':
        return <ProgressReportsSection role={userRole} user={currentUser} />;

      case 'evaluations':
        return <EvaluationsSection role={userRole} user={currentUser} />;

      case 'roles-and-access':
        if (userRole !== 'ADMIN') {
          return <Navigate to="/dashboard" replace />;
        }
        return <RolesAndAccessSection />;

      default:
        return <OverviewSection role={userRole} currentUser={currentUser} />;
    }
  };

  return (
    <DashboardShell
      roleConfig={roleConfig}
      activeSection={activeSection}
      announcementsCount={announcementsCount}
    >
      {renderSectionView()}
    </DashboardShell>
  );
};

export default DashboardPage;
