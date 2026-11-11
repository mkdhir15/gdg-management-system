# Frontend Inventory & Audit Report

This inventory documents all routes, screens, service calls, and expected payloads based on the read-only inspection of `frontend/src`.

---

## 1. Routes & Screens by Role

### Public Routes
- `/`: Landing page (`Landing.jsx`)
- `/login`: Dual tab login & dev switcher (`Login.jsx`)
- `/portal-preview`: Public portal overview (`PortalPreviewPage.jsx`)
- `/unauthorized`: 403 screen (`Unauthorized.jsx`)
- `*`: 404 page (`NotFound.jsx`)

### Shared Protected
- `/settings`: Common settings screen for all 4 roles.

### Admin Screens (`/admin/*`)
- `/admin/dashboard`: Metrics cards, quick actions, track progress.
- `/admin/users`: User management table with role filters, search, and user modal.
- `/admin/leads`: Chapter lead listings.
- `/admin/mentors`: Mentors directory by domain.
- `/admin/mentees`: Mentees directory with assigned mentor details.
- `/admin/assignments`: Mentor-mentee relationship mappings.
- `/admin/projects`: Cross-domain projects list and progress trackers.
- `/admin/meetings`: Chapter-wide and track meetings management.
- `/admin/events`: Chapter event creation, RSVP list, attendance toggle.
- `/admin/announcements`: Broadcast notice publisher with audience filters.
- `/admin/complaints`: Resolution console for mentor complaints and issues.

### Lead Screens (`/lead/*`)
- `/lead/dashboard`: Chapter overview stats, active projects, track health.
- `/lead/mentors`: Mentors directory.
- `/lead/mentees`: Mentees directory.
- `/lead/projects`: Project progress trackers.
- `/lead/meetings`: Chapter and track meetings.
- `/lead/events`: Event creation and management.
- `/lead/announcements`: Broadcast announcements.
- `/lead/reports`: Track reports.

### Mentor Screens (`/mentor/*`)
- `/mentor/dashboard`: Mentee overview, pending review counts, upcoming meetings.
- `/mentor/mentees`: Assigned active mentees only.
- `/mentor/topics`: Weekly curriculum topics and resource links.
- `/mentor/tasks`: Domain tasks assigned to mentees.
- `/mentor/projects`: Track projects.
- `/mentor/meetings`: Mentoring sessions with Google Meet links.
- `/mentor/submissions`: Mentee task submissions.
- `/mentor/feedback`: Reviews, score allocation (0-100), and mentor feedback notes.
- `/mentor/complaints`: Mentor's submitted complaints.
- `/mentor/events`: Chapter events.
- `/mentor/announcements`: Broadcast notices.

### Mentee Screens (`/mentee/*`)
- `/mentee/dashboard`: Personal progress, open tasks, next meeting.
- `/mentee/mentor`: Assigned mentor details (name, domain, department, bio).
- `/mentee/topics`: Track weekly curriculum topics and resources.
- `/mentee/tasks`: Personal tasks with status ('Not Started', 'In Progress', 'Done').
- `/mentee/projects`: Assigned track project.
- `/mentee/submissions`: Task submission form (link, notes).
- `/mentee/feedback`: Received mentor scores and feedback.
- `/mentee/meetings`: Scheduled mentoring calls with Google Meet links.
- `/mentee/events`: Upcoming events with RSVP.
- `/mentee/announcements`: Targeted announcements.

---

## 2. Service Calls & Exact Signatures (`api.js`)

| Service Function | Parameters | Expected Return Shape |
|---|---|---|
| `authService.login` | `{ email, password, role, accountId }` | `{ success: true, user, token }` |
| `authService.getCurrentUser` | None | `user` object |
| `authService.logout` | None | `{ success: true }` |
| `dashboardService.getOverviewStats` | `(role, userId)` | `{ stats, domains, roleSpecific: { ... } }` |
| `userService.getUsers` | `filters = { role, domain, search }` | `[ User ]` |
| `userService.getMentors` | None | `[ Mentor ]` |
| `userService.getMentees` | `filters = { mentorId, domain }` | `[ Mentee ]` |
| `projectService.getProjects` | `filters = { status, domain, mentorId, menteeName, search }` | `[ Project ]` |
| `taskService.getTasks` | `filters = { status, assignedToId, assignedToName, mentorId, domain }` | `[ Task ]` |
| `taskService.updateTaskStatus` | `(taskId, newStatus)` | `{ success: true, task }` |
| `submissionService.getSubmissions` | `filters = { mentorId, menteeId, ... }` | `[ Submission ]` |
| `topicService.getTopics` | `filters = { domainId, mentorId }` | `[ Topic ]` |
| `meetingService.getMeetings` | `filters = { role, menteeId, mentorId, domain, status }` | `[ Meeting ]` |
| `meetingService.createMeeting` | `meetingData` | `{ success: true, meeting }` |
| `meetingService.updateMeeting` | `(id, data)` | `{ success: true, meeting }` |
| `meetingService.cancelMeeting` | `id` | `{ success: true, meeting }` |
| `meetingService.deleteMeeting` | `id` | `{ success: true }` |
| `eventService.getEvents` | None | `[ Event ]` |
| `eventService.createEvent` | `(eventData, role)` | `{ success: true, event }` |
| `announcementService.getAnnouncements`| None | `[ Announcement ]` |
| `announcementService.createAnnouncement`| `(data, role)` | `{ success: true, announcement }` |
| `complaintService.getComplaints`| `filters = { submittedBy, domain, targetRole }` | `[ Complaint ]` |
| `complaintService.submitComplaint`| `data` | `{ success: true, complaint }` |
| `complaintService.resolveComplaint`| `(id, notes)` | `{ success: true, complaint }` |

---

## 3. UI-Only Features & Leftover Demo Content
1. **Four Empty Meetings Stubs**: In the frontend router, meetings screens exist as placeholder containers without interactive form integrations.
2. **Dev Switcher / Dev Users**: `devUsers.js` contains developer preview user stubs (`DEV_ADMIN`, `DEV_LEAD`, `DEV_MENTOR`, `DEV_MENTEE`). Verified: No passwords are stored inside `devUsers.js`.
3. **Missing Screens**:
   - Chapter Lead has no complaint viewing or member addition modal in the current UI.
   - Mentee has no raise-an-issue modal.
   - Admin "Arrange Meeting" and "Publish Directive" buttons trigger visual toasts only.
