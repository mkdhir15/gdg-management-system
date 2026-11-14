// GDG Management System - API Service Layer
// Future Django REST Framework (DRF) ready.
//
// ARCHITECTURE NOTE:
// Currently this service serves responses from centralized GDG mock data.
// When connecting to the Django backend in the future:
// 1. Set VITE_API_BASE_URL (e.g. http://localhost:8000/api/v1)
// 2. Switch the `USE_MOCK` flag to false or replace method implementations with fetch/axios calls.
// 3. All return shapes adhere strictly to Django REST Framework JSON standards.

import {
  MOCK_ROLES,
  GDG_DOMAINS,
  GDG_MENTORS,
  GDG_MENTEES,
  GDG_LEAD,
  GDG_LEADS,
  ALL_GDG_USERS,
  GDG_PROJECTS,
  GDG_TASKS,
  GDG_EVENTS,
  GDG_ANNOUNCEMENTS,
  GDG_COMPLAINTS,
  GDG_SUBMISSIONS,
  GDG_TOPICS,
  GDG_MEETINGS,
  ACTIVE_PORTAL_MEMBERS,
  getSystemStatistics,
  ALL_ACCOUNTS_MAP,
  CURRENT_USER_PROFILES,
} from './mockData';
import { isValidGoogleMeetUrl, normalizeGoogleMeetUrl } from '../utils/meetUtils';
import {
  DEV_USERS_LIST,
  DEV_USERS_MAP,
  DEV_USERS_BY_EMAIL,
  DEV_ADMIN,
} from '../data/devUsers';
import {
  fetchApi,
  ensureCsrf,
  adaptUser,
  adaptTask,
  adaptSubmission,
  adaptProject,
  adaptTopic,
  adaptMeeting,
  adaptEvent,
  adaptAnnouncement,
  adaptComplaint,
} from './realApi';

const USE_REAL_API = import.meta.env.VITE_USE_REAL_API === 'true';

const SIMULATE_DELAY_MS = 60;

const delay = (ms = SIMULATE_DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory session tracking (Strict adherence to rule: Never store tokens or user data in localStorage/sessionStorage)
let inMemorySession = {
  token: null,
  user: null,
};

export const authService = {
  /**
   * Authenticates user against Django backend when VITE_USE_REAL_API=true,
   * or falls back to in-memory mock data.
   */
  async login({ email, password, role, accountId }) {
    if (USE_REAL_API) {
      try {
        await ensureCsrf();
        const res = await fetchApi('/api/auth/login/', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        const adapted = adaptUser(res.user);
        inMemorySession = {
          token: 'session',
          user: adapted,
        };
        return {
          success: true,
          user: adapted,
          token: 'session',
        };
      } catch (err) {
        return {
          success: false,
          error: err.message || 'Invalid email or password.',
        };
      }
    }

    await delay();

    let matchedUser = null;

    if (accountId && ALL_ACCOUNTS_MAP[accountId.toLowerCase()]) {
      matchedUser = ALL_ACCOUNTS_MAP[accountId.toLowerCase()];
    } else if (email) {
      const lower = email.toLowerCase().trim();
      // Match development test accounts first when in dev mode
      if (import.meta.env.DEV && DEV_USERS_BY_EMAIL[lower]) {
        matchedUser = DEV_USERS_BY_EMAIL[lower];
      }
      if (!matchedUser) {
        // Match by exact email or name in email
        matchedUser = ALL_GDG_USERS.find((u) => u.email.toLowerCase() === lower);
      }
      if (!matchedUser) {
        for (const [key, acc] of Object.entries(ALL_ACCOUNTS_MAP)) {
          if (lower.includes(key)) {
            matchedUser = acc;
            break;
          }
        }
      }
    }

    if (!matchedUser && role) {
      if (import.meta.env.DEV && DEV_USERS_MAP[role]) {
        matchedUser = DEV_USERS_MAP[role];
      } else {
        matchedUser = CURRENT_USER_PROFILES[role];
      }
    }

    if (!matchedUser) {
      matchedUser = import.meta.env.DEV ? DEV_ADMIN : CURRENT_USER_PROFILES.ADMIN;
    }

    // In-memory session only (Never store tokens or user data in localStorage/sessionStorage)
    inMemorySession = {
      token: 'session-' + Date.now(),
      user: matchedUser,
    };

    return {
      success: true,
      user: matchedUser,
      token: inMemorySession.token,
    };
  },

  /**
   * Fetches currently authenticated user profile
   * Future DRF endpoint: GET /api/v1/auth/me/
   */
  getCurrentUser() {
    return inMemorySession.user || (import.meta.env.DEV ? DEV_ADMIN : null);
  },

  /**
   * Direct developer preview login (Development Only)
   */
  loginAsDevUser(roleOrKey) {
    if (!import.meta.env.DEV) return null;
    const roleKey = (roleOrKey || '').toUpperCase();
    const user = DEV_USERS_MAP[roleKey] || DEV_ADMIN;
    inMemorySession = {
      token: 'dev-session-' + Date.now(),
      user,
    };
    return user;
  },

  /**
   * Switch directly to any of the accounts
   */
  switchAccount(accountKeyOrId) {
    const key = (accountKeyOrId || '').toLowerCase();
    const profile = ALL_ACCOUNTS_MAP[key] || (import.meta.env.DEV ? DEV_ADMIN : CURRENT_USER_PROFILES.ADMIN);
    inMemorySession = {
      token: 'session-' + Date.now(),
      user: profile,
    };
    return profile;
  },

  /**
   * Quick role-switching fallback (Supports Dev Preview Users)
   */
  switchRole(role) {
    let profile = null;
    if (import.meta.env.DEV && DEV_USERS_MAP[role]) {
      profile = DEV_USERS_MAP[role];
    } else {
      profile = CURRENT_USER_PROFILES[role] || CURRENT_USER_PROFILES.ADMIN;
    }
    inMemorySession = {
      token: 'session-' + Date.now(),
      user: profile,
    };
    return profile;
  },

  /**
   * Updates profile image for currently authenticated user
   * Future DRF endpoint: PATCH /api/v1/users/me/
   */
  updateProfileImage(imageUrl) {
    if (inMemorySession.user) {
      inMemorySession.user = {
        ...inMemorySession.user,
        profileImage: imageUrl,
        avatar: imageUrl,
        profile_image: imageUrl,
      };
      return inMemorySession.user;
    }
    return null;
  },

  /**
   * Future DRF endpoint: POST /api/v1/auth/logout/
   */
  async logout() {
    if (USE_REAL_API) {
      try {
        await fetchApi('/api/auth/logout/', { method: 'POST' });
      } catch (_) {}
      inMemorySession = {
        token: null,
        user: null,
      };
      return { success: true };
    }
    await delay();
    inMemorySession = {
      token: null,
      user: null,
    };
    return { success: true };
  },

  async changePassword(oldPassword, newPassword) {
    if (USE_REAL_API) {
      const res = await fetchApi('/api/auth/change-password/', {
        method: 'POST',
        body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
      });
      return { success: true, message: res.message };
    }
    await delay();
    return { success: true };
  },
};

// ============================================================================
// DASHBOARD & OVERVIEW SERVICES (TODO: Connect to /api/v1/dashboard/stats/)
// ============================================================================

export const dashboardService = {
  async getOverviewStats(role, userId) {
    if (USE_REAL_API) {
      try {
        const stats = await fetchApi('/api/dashboard/stats/');
        return stats;
      } catch (err) {
        console.warn('Real API stats fetch failed:', err);
      }
    }
    await delay();
    const base = getSystemStatistics();
    return {
      ...base,
      domains: GDG_DOMAINS,
      roleSpecific: {
        mentorCount: GDG_MENTORS.length,
        menteeCount: GDG_MENTEES.length,
        activeProjects: GDG_PROJECTS.length,
        pendingReviews: GDG_SUBMISSIONS.filter((s) => s.status === 'Under Review').length,
      },
    };
  },

  async getDomains() {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/mentoring/domains/');
        return (res.results || []).map((d) => ({
          id: d.slug || `domain-${d.id}`,
          name: d.name,
          slug: d.slug,
          description: d.description,
        }));
      } catch (err) {
        console.warn('Real API domains fetch failed:', err);
      }
    }
    await delay();
    return [...GDG_DOMAINS];
  },

  async getActivePortalMembers() {
    await delay();
    return [...ACTIVE_PORTAL_MEMBERS];
  },
};

// ============================================================================
// USER MANAGEMENT SERVICES (TODO: Connect to /api/v1/users/)
// ============================================================================

export const userService = {
  async getUsers(filters = {}) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/auth/users/');
        let list = (res.results || []).map(adaptUser);
        if (filters.role) list = list.filter((u) => u.role === filters.role);
        return list;
      } catch (err) {
        console.warn('Real API users fetch failed:', err);
      }
    }
    await delay();
    let result = [...ALL_GDG_USERS];
    if (filters.role) {
      result = result.filter((u) => u.role === filters.role);
    }
    if (filters.domain) {
      result = result.filter((u) => u.domain === filters.domain);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.department && u.department.toLowerCase().includes(q))
      );
    }
    return result;
  },

  async getMentors() {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/mentoring/mentors/');
        return (res.results || []).map(adaptUser);
      } catch (err) {
        console.warn('Real API mentors fetch failed:', err);
      }
    }
    await delay();
    return [...GDG_MENTORS];
  },

  async getMentees(filters = {}) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/mentoring/mentees/');
        return (res.results || []).map(adaptUser);
      } catch (err) {
        console.warn('Real API mentees fetch failed:', err);
      }
    }
    await delay();
    let list = [...GDG_MENTEES];
    if (filters.mentorId) {
      const mentor = GDG_MENTORS.find((m) => m.id === filters.mentorId);
      if (filters.mentorId === 'dev-mentor') {
        list = list.filter((m) => m.mentorId === 'mentor-harsh' || m.domain === 'Web Development');
      } else if (mentor) {
        list = list.filter(
          (m) =>
            m.mentorId === filters.mentorId ||
            (m.mentorIds && m.mentorIds.includes(filters.mentorId)) ||
            m.domain === mentor.domain
        );
      } else {
        list = list.filter((m) => m.mentorId === filters.mentorId);
      }
    }
    if (filters.domain) {
      list = list.filter((m) => m.domain === filters.domain);
    }
    return list;
  },

  async getLeads() {
    await delay();
    return [...GDG_LEADS];
  },

  async getMentorById(mentorId) {
    await delay();
    return GDG_MENTORS.find((m) => m.id === mentorId) || null;
  },

  async getMenteeById(menteeId) {
    await delay();
    return GDG_MENTEES.find((m) => m.id === menteeId) || null;
  },
};

// ============================================================================
// PROJECT MANAGEMENT SERVICES (TODO: Connect to /api/v1/projects/)
// ============================================================================

export const projectService = {
  async getProjects(filters = {}) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/work/projects/');
        let list = (res.results || []).map(adaptProject);
        if (filters.status && filters.status !== 'All') list = list.filter((p) => p.status === filters.status);
        if (filters.domain) list = list.filter((p) => p.domain === filters.domain);
        return list;
      } catch (err) {
        console.warn('Real API projects fetch failed:', err);
      }
    }
    await delay();
    let result = [...GDG_PROJECTS];
    if (filters.status && filters.status !== 'All') {
      result = result.filter((p) => p.status === filters.status);
    }
    if (filters.domain) {
      result = result.filter((p) => p.domain === filters.domain);
    }
    if (filters.mentorId) {
      result = result.filter((p) => p.mentorId === filters.mentorId);
    }
    if (filters.menteeName) {
      result = result.filter((p) => p.mentees.includes(filters.menteeName));
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.domain.toLowerCase().includes(q) ||
          p.mentor.toLowerCase().includes(q)
      );
    }
    return result;
  },

  async getProjectById(id) {
    await delay();
    return GDG_PROJECTS.find((p) => p.id === id) || null;
  },
};

// ============================================================================
// TASK SERVICES (TODO: Connect to /api/v1/tasks/)
// ============================================================================

export const taskService = {
  async getTasks(filters = {}) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/work/tasks/');
        let list = (res.results || []).map(adaptTask);
        if (filters.status && filters.status !== 'All') list = list.filter((t) => t.status === filters.status);
        if (filters.assignedToId) list = list.filter((t) => t.assignedToId === filters.assignedToId);
        return list;
      } catch (err) {
        console.warn('Real API tasks fetch failed:', err);
      }
    }
    await delay();
    let result = [...GDG_TASKS];
    if (filters.status && filters.status !== 'All') {
      result = result.filter((t) => t.status === filters.status);
    }
    if (filters.assignedToId) {
      result = result.filter((t) => t.assignedToId === filters.assignedToId);
    }
    if (filters.assignedToName) {
      result = result.filter((t) => t.assignedTo === filters.assignedToName);
    }
    if (filters.mentorId) {
      result = result.filter((t) => t.mentorId === filters.mentorId);
    }
    if (filters.mentorName) {
      result = result.filter((t) => t.mentor === filters.mentorName);
    }
    if (filters.domain) {
      result = result.filter((t) => t.domain === filters.domain);
    }
    return result;
  },

  async updateTaskStatus(taskId, newStatus) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi(`/api/work/tasks/${taskId}/`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus }),
        });
        return { success: true, task: adaptTask(res) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    const task = GDG_TASKS.find((t) => t.id === taskId);
    if (task) {
      task.status = newStatus;
    }
    return { success: true, task };
  },
};

// ============================================================================
// EVENTS SERVICES (TODO: Connect to /api/v1/events/)
// ============================================================================

export const eventService = {
  async getEvents() {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/events/');
        return (res.results || []).map(adaptEvent);
      } catch (err) {
        console.warn('Real API events fetch failed:', err);
      }
    }
    await delay();
    return [...GDG_EVENTS];
  },

  async createEvent(eventData, role) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/events/', {
          method: 'POST',
          body: JSON.stringify(eventData),
        });
        return { success: true, event: adaptEvent(res) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to create chapter events.',
      };
    }
    const newEvent = {
      id: `evt-${Date.now()}`,
      title: eventData.title?.trim() || 'Untitled Event',
      description: eventData.description?.trim() || '',
      type: eventData.type || 'Workshop',
      date: eventData.date || new Date().toISOString().split('T')[0],
      time: eventData.time || '14:00',
      location: eventData.location?.trim() || 'MMDU Campus',
      mode: eventData.mode || 'In-Person',
      speaker: eventData.speaker || 'Chapter Lead / Mentors',
      rsvpCount: 0,
      capacity: Number(eventData.capacity) || 150,
      status: 'Upcoming',
      tags: eventData.tags || ['GDG', 'Campus'],
      createdByRole: role,
      ...eventData,
    };
    GDG_EVENTS.unshift(newEvent);
    return { success: true, event: newEvent };
  },

  async updateEvent(eventId, updateData, role) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi(`/api/events/${eventId}/`, {
          method: 'PATCH',
          body: JSON.stringify(updateData),
        });
        return { success: true, event: adaptEvent(res) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to edit chapter events.',
      };
    }
    const index = GDG_EVENTS.findIndex((e) => e.id === eventId);
    if (index === -1) {
      return { success: false, error: 'Event not found in chapter registry.' };
    }
    const updated = {
      ...GDG_EVENTS[index],
      ...updateData,
    };
    GDG_EVENTS[index] = updated;
    return { success: true, event: updated };
  },

  async deleteEvent(eventId, role) {
    if (USE_REAL_API) {
      try {
        await fetchApi(`/api/events/${eventId}/`, { method: 'DELETE' });
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to delete chapter events.',
      };
    }
    const index = GDG_EVENTS.findIndex((e) => e.id === eventId);
    if (index === -1) {
      return { success: false, error: 'Event not found in chapter registry.' };
    }
    const [deleted] = GDG_EVENTS.splice(index, 1);
    return { success: true, event: deleted };
  },
};

// ============================================================================
// ANNOUNCEMENTS SERVICES (TODO: Connect to /api/v1/announcements/)
// ============================================================================

export const announcementService = {
  async getAnnouncements() {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/announcements/');
        return (res.results || []).map(adaptAnnouncement);
      } catch (err) {
        console.warn('Real API announcements fetch failed:', err);
      }
    }
    await delay();
    return [...GDG_ANNOUNCEMENTS];
  },

  async createAnnouncement(announcementData, role) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi('/api/announcements/', {
          method: 'POST',
          body: JSON.stringify(announcementData),
        });
        return { success: true, announcement: adaptAnnouncement(res) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to publish notices.',
      };
    }
    const newAnnouncement = {
      id: `ann-${Date.now()}`,
      title: announcementData.title?.trim() || 'Notice',
      content: announcementData.content?.trim() || '',
      category: announcementData.category || 'General Notice',
      priority: announcementData.priority || 'Normal',
      badge:
        announcementData.priority === 'Urgent' || announcementData.priority === 'Important'
          ? 'Important'
          : announcementData.category === 'Resources'
          ? 'Resources'
          : 'General',
      author: announcementData.author || (role === 'ADMIN' ? 'Chapter Admin' : 'Chapter Lead'),
      role: role === 'ADMIN' ? 'GDG Admin' : 'GDG Lead',
      date: new Date().toISOString().split('T')[0],
      pinned: Boolean(announcementData.pinned),
      audience: announcementData.audience || 'All Members',
      createdByRole: role,
      ...announcementData,
    };
    GDG_ANNOUNCEMENTS.unshift(newAnnouncement);
    return { success: true, announcement: newAnnouncement };
  },

  async updateAnnouncement(announcementId, updateData, role) {
    if (USE_REAL_API) {
      try {
        const res = await fetchApi(`/api/announcements/${announcementId}/`, {
          method: 'PATCH',
          body: JSON.stringify(updateData),
        });
        return { success: true, announcement: adaptAnnouncement(res) };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to edit broadcast notices.',
      };
    }
    const index = GDG_ANNOUNCEMENTS.findIndex((a) => a.id === announcementId);
    if (index === -1) {
      return { success: false, error: 'Announcement not found in chapter records.' };
    }
    const updated = {
      ...GDG_ANNOUNCEMENTS[index],
      ...updateData,
    };
    GDG_ANNOUNCEMENTS[index] = updated;
    return { success: true, announcement: updated };
  },

  async deleteAnnouncement(announcementId, role) {
    if (USE_REAL_API) {
      try {
        await fetchApi(`/api/announcements/${announcementId}/`, { method: 'DELETE' });
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }
    await delay();
    if (role !== 'ADMIN' && role !== 'LEAD') {
      return {
        success: false,
        error: 'Unauthorized: Only Admins and Leads have permission to delete broadcast notices.',
      };
    }
    const index = GDG_ANNOUNCEMENTS.findIndex((a) => a.id === announcementId);
    if (index === -1) {
      return { success: false, error: 'Announcement not found in chapter records.' };
    }
    const [deleted] = GDG_ANNOUNCEMENTS.splice(index, 1);
    return { success: true, announcement: deleted };
  },
};

// ============================================================================
// COMPLAINTS & FEEDBACK SERVICES (TODO: Connect to /api/v1/complaints/)
// ============================================================================

export const complaintService = {
  async getComplaints(filters = {}) {
    await delay();
    let result = [...GDG_COMPLAINTS];
    if (filters.submittedBy) {
      result = result.filter(
        (c) => c.submittedBy?.toLowerCase() === filters.submittedBy.toLowerCase()
      );
    }
    if (filters.domain) {
      result = result.filter(
        (c) => c.domain?.toLowerCase() === filters.domain.toLowerCase()
      );
    }
    if (filters.targetRole) {
      result = result.filter((c) => c.targetRole === filters.targetRole);
    }
    return result;
  },

  async submitComplaint(data) {
    await delay();
    const newEntry = {
      id: 'cmp-0' + (GDG_COMPLAINTS.length + 1),
      ...data,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
    };
    GDG_COMPLAINTS.unshift(newEntry);
    return { success: true, complaint: newEntry };
  },

  async resolveComplaint(id, notes = '') {
    await delay();
    const item = GDG_COMPLAINTS.find((c) => c.id === id);
    if (item) {
      item.status = 'Resolved';
      if (notes) item.resolutionNotes = notes;
    }
    return { success: true, complaint: item };
  },
};

// ============================================================================
// SUBMISSIONS & TOPICS SERVICES (TODO: Connect to /api/v1/submissions/)
// ============================================================================

export const submissionService = {
  async getSubmissions(filters = {}) {
    await delay();
    let result = [...GDG_SUBMISSIONS];
    if (filters.mentorId) {
      result = result.filter((s) => s.mentorId === filters.mentorId);
    }
    if (filters.mentorName) {
      result = result.filter((s) => s.mentorName === filters.mentorName);
    }
    if (filters.menteeId) {
      result = result.filter((s) => s.menteeId === filters.menteeId);
    }
    if (filters.menteeName) {
      result = result.filter((s) => s.menteeName === filters.menteeName);
    }
    return result;
  },
};

export const topicService = {
  async getTopics(filters = {}) {
    await delay();
    let result = [...GDG_TOPICS];
    if (filters.domainId) {
      result = result.filter((t) => t.domainId === filters.domainId);
    }
    if (filters.mentorId) {
      result = result.filter((t) => t.mentorId === filters.mentorId);
    }
    return result;
  },
};

// ============================================================================
// GOOGLE MEET SESSIONS SERVICE (TODO: Connect to /api/v1/meetings/)
// ============================================================================

export const meetingService = {
  async getMeetings(filters = {}) {
    await delay();
    let result = [...GDG_MEETINGS];

    // Role-based authorization & visibility filtering
    if (filters.role === 'MENTEE') {
      const menteeId = filters.menteeId;
      const menteeName = filters.menteeName?.toLowerCase();
      const menteeDomain = filters.domain?.toLowerCase();

      result = result.filter((m) => {
        // All-chapter meetings
        if (m.targetType === 'ALL' || m.domain === 'All Tracks') return true;
        // Domain/Track-wide meetings
        if (m.domain && menteeDomain && m.domain.toLowerCase() === menteeDomain) return true;
        // Explicitly assigned mentee
        if (Array.isArray(m.attendeeMentees) && menteeId && m.attendeeMentees.includes(menteeId)) return true;
        if (
          Array.isArray(m.attendeeMenteeNames) &&
          menteeName &&
          m.attendeeMenteeNames.map((n) => n.toLowerCase()).includes(menteeName)
        ) {
          return true;
        }
        return false;
      });
    } else if (filters.role === 'MENTOR') {
      const mentorId = filters.mentorId;
      const mentorName = filters.mentorName?.toLowerCase();
      const mentorDomain = filters.domain?.toLowerCase();

      result = result.filter((m) => {
        // Meetings organized by this mentor
        if (
          m.organizerId === mentorId ||
          (m.organizer && mentorName && m.organizer.toLowerCase() === mentorName)
        ) {
          return true;
        }
        // Track meetings in this mentor's domain
        if (m.domain && mentorDomain && m.domain.toLowerCase() === mentorDomain) return true;
        // All-chapter meetings
        if (m.targetType === 'ALL' || m.domain === 'All Tracks') return true;
        return false;
      });
    }

    // Specific domain filter if provided
    if (filters.domain && filters.domain !== 'All' && filters.domain !== 'All Tracks') {
      result = result.filter((m) => m.domain === filters.domain);
    }

    // Status filter if provided
    if (filters.status && filters.status !== 'All') {
      result = result.filter((m) => m.status === filters.status);
    }

    return result;
  },

  async createMeeting(data) {
    await delay();
    const cleanUrl = data.meetUrl ? data.meetUrl.trim() : '';
    if (!isValidGoogleMeetUrl(cleanUrl)) {
      return {
        success: false,
        error:
          'Invalid Google Meet URL. Please provide a valid link from meet.google.com (e.g. https://meet.google.com/abc-defg-hij).',
      };
    }

    const newMeeting = {
      id: 'meet-0' + (GDG_MEETINGS.length + 1),
      ...data,
      meetUrl: normalizeGoogleMeetUrl(cleanUrl),
      status: 'Scheduled',
      createdAt: new Date().toISOString().split('T')[0],
    };

    GDG_MEETINGS.unshift(newMeeting);
    return { success: true, meeting: newMeeting };
  },

  async updateMeeting(id, data) {
    await delay();
    const idx = GDG_MEETINGS.findIndex((m) => m.id === id);
    if (idx === -1) {
      return { success: false, error: 'Meeting not found.' };
    }

    if (data.meetUrl) {
      const cleanUrl = data.meetUrl.trim();
      if (!isValidGoogleMeetUrl(cleanUrl)) {
        return {
          success: false,
          error:
            'Invalid Google Meet URL. Please provide a valid link from meet.google.com (e.g. https://meet.google.com/abc-defg-hij).',
        };
      }
      data.meetUrl = normalizeGoogleMeetUrl(cleanUrl);
    }

    GDG_MEETINGS[idx] = {
      ...GDG_MEETINGS[idx],
      ...data,
    };

    return { success: true, meeting: GDG_MEETINGS[idx] };
  },

  async cancelMeeting(id) {
    await delay();
    const item = GDG_MEETINGS.find((m) => m.id === id);
    if (!item) {
      return { success: false, error: 'Meeting not found.' };
    }
    item.status = 'Cancelled';
    return { success: true, meeting: item };
  },

  async deleteMeeting(id) {
    await delay();
    const idx = GDG_MEETINGS.findIndex((m) => m.id === id);
    if (idx !== -1) {
      GDG_MEETINGS.splice(idx, 1);
    }
    return { success: true };
  },
};

