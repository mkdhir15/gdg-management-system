import { isValidGoogleMeetUrl, normalizeGoogleMeetUrl } from '../utils/meetUtils';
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

export const authService = {
  async login({ email, password }) {
    try {
      await ensureCsrf();
      const res = await fetchApi('/api/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      return {
        success: true,
        user: adaptUser(res.user),
      };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Invalid email or password.',
      };
    }
  },

  async fetchCurrentUser() {
    try {
      const res = await fetchApi('/api/auth/me/');
      return adaptUser(res.user);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        return null;
      }
      return null;
    }
  },

  async updateProfile(data) {
    const res = await fetchApi('/api/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return adaptUser(res.user);
  },

  async updateProfileImage(imageUrl) {
    const res = await fetchApi('/api/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify({ profile_image: imageUrl || '' }),
    });
    return adaptUser(res.user);
  },

  async logout() {
    try {
      await fetchApi('/api/auth/logout/', { method: 'POST' });
    } catch {
      return { success: true };
    }
    return { success: true };
  },

  async changePassword(oldPassword, newPassword) {
    const res = await fetchApi('/api/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify({ old_password: oldPassword, new_password: newPassword }),
    });
    return { success: true, message: res.message };
  },
};

export const dashboardService = {
  async getOverviewStats() {
    try {
      return await fetchApi('/api/dashboard/stats/');
    } catch {
      return null;
    }
  },

  async getDomains() {
    try {
      const res = await fetchApi('/api/mentoring/domains/');
      return (res.results || []).map((d) => ({
        id: d.id,
        slug: d.slug,
        name: d.name,
        description: d.description || '',
        color: d.color || 'blue',
        mentorCount: d.mentor_count || 0,
        menteeCount: d.mentee_count || 0,
      }));
    } catch {
      return [];
    }
  },

  async getActivePortalMembers() {
    try {
      const res = await fetchApi('/api/auth/users/');
      const list = Array.isArray(res?.users) ? res.users : res?.results || [];
      return list.map(adaptUser);
    } catch {
      return [];
    }
  },
};

export const userService = {
  async getUsers(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.role && filters.role !== 'ALL') params.set('role', filters.role);
      if (filters.search) params.set('search', filters.search);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await fetchApi(`/api/auth/users/${query}`);
      const list = Array.isArray(res?.users) ? res.users : res?.results || [];
      return list.map(adaptUser);
    } catch {
      return [];
    }
  },

  async createUser(data) {
    try {
      const res = await fetchApi('/api/auth/users/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, user: adaptUser(res.user) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async resetPassword(userId, newPassword) {
    try {
      const res = await fetchApi(`/api/auth/users/${userId}/reset-password/`, {
        method: 'POST',
        body: JSON.stringify({ new_password: newPassword }),
      });
      return { success: true, message: res.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async getMentors(filters = {}) {
    try {
      const query = filters.domain ? `?domain=${encodeURIComponent(filters.domain)}` : '';
      const res = await fetchApi(`/api/mentoring/mentors/${query}`);
      return (res.results || []).map(adaptUser);
    } catch {
      return [];
    }
  },

  async getMentees(filters = {}) {
    try {
      const query = filters.domain ? `?domain=${encodeURIComponent(filters.domain)}` : '';
      const res = await fetchApi(`/api/mentoring/mentees/${query}`);
      return (res.results || []).map(adaptUser);
    } catch {
      return [];
    }
  },

  async getLeads() {
    return this.getUsers({ role: 'LEAD' });
  },

  async getRelationships() {
    try {
      const res = await fetchApi('/api/mentoring/relationships/');
      return res.results || [];
    } catch {
      return [];
    }
  },

  async createRelationship(data) {
    try {
      const res = await fetchApi('/api/mentoring/relationships/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, relationship: res.relationship };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteRelationship(relId) {
    try {
      await fetchApi(`/api/mentoring/relationships/${relId}/`, { method: 'DELETE' });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async getMyMentor() {
    try {
      const res = await fetchApi('/api/mentoring/my-mentor/');
      return {
        mentors: (res.mentors || []).map(adaptUser),
        domains: res.domains || [],
      };
    } catch {
      return { mentors: [], domains: [] };
    }
  },
};

export const projectService = {
  async getProjects(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== 'All') params.set('status', filters.status);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await fetchApi(`/api/work/projects/${query}`);
      let list = (res.results || []).map(adaptProject);
      if (filters.domain) list = list.filter((p) => p.domain === filters.domain);
      return list;
    } catch {
      return [];
    }
  },

  async getProjectById(id) {
    try {
      const res = await fetchApi(`/api/work/projects/${id}/`);
      return adaptProject(res);
    } catch {
      return null;
    }
  },
};

export const taskService = {
  async getTasks(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== 'All') params.set('status', filters.status);
      if (filters.menteeId) params.set('mentee_id', filters.menteeId);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await fetchApi(`/api/work/tasks/${query}`);
      return (res.results || []).map(adaptTask);
    } catch {
      return [];
    }
  },

  async createTask(data) {
    try {
      const res = await fetchApi('/api/work/tasks/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, task: adaptTask(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async updateTaskStatus(taskId, newStatus) {
    try {
      const res = await fetchApi(`/api/work/tasks/${taskId}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      return { success: true, task: adaptTask(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const eventService = {
  async getEvents() {
    try {
      const res = await fetchApi('/api/events/');
      return (res.results || []).map(adaptEvent);
    } catch {
      return [];
    }
  },

  async createEvent(eventData) {
    try {
      const res = await fetchApi('/api/events/', {
        method: 'POST',
        body: JSON.stringify(eventData),
      });
      return { success: true, event: adaptEvent(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async updateEvent(eventId, updateData) {
    try {
      const res = await fetchApi(`/api/events/${eventId}/`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      return { success: true, event: adaptEvent(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteEvent(eventId) {
    try {
      await fetchApi(`/api/events/${eventId}/`, { method: 'DELETE' });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async toggleRsvp(eventId, currentlyRegistered) {
    try {
      const method = currentlyRegistered ? 'DELETE' : 'POST';
      const res = await fetchApi(`/api/events/${eventId}/rsvp/`, { method });
      return { success: true, event: adaptEvent(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const announcementService = {
  async getAnnouncements() {
    try {
      const res = await fetchApi('/api/announcements/');
      return (res.results || []).map(adaptAnnouncement);
    } catch {
      return [];
    }
  },

  async createAnnouncement(announcementData) {
    try {
      const res = await fetchApi('/api/announcements/', {
        method: 'POST',
        body: JSON.stringify(announcementData),
      });
      return { success: true, announcement: adaptAnnouncement(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async updateAnnouncement(announcementId, updateData) {
    try {
      const res = await fetchApi(`/api/announcements/${announcementId}/`, {
        method: 'PATCH',
        body: JSON.stringify(updateData),
      });
      return { success: true, announcement: adaptAnnouncement(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteAnnouncement(announcementId) {
    try {
      await fetchApi(`/api/announcements/${announcementId}/`, { method: 'DELETE' });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const complaintService = {
  async getComplaints() {
    try {
      const res = await fetchApi('/api/issues/complaints/');
      return (res.results || []).map(adaptComplaint);
    } catch {
      return [];
    }
  },

  async submitComplaint(data) {
    try {
      const res = await fetchApi('/api/issues/complaints/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, complaint: adaptComplaint(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async resolveComplaint(id, notes = '') {
    try {
      const res = await fetchApi(`/api/issues/complaints/${id}/resolve/`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
      return { success: true, complaint: adaptComplaint(res.complaint || res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async getMenteeIssues() {
    try {
      const res = await fetchApi('/api/issues/mentee-issues/');
      return (res.results || []).map(adaptComplaint);
    } catch {
      return [];
    }
  },

  async submitMenteeIssue(data) {
    try {
      const res = await fetchApi('/api/issues/mentee-issues/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, issue: adaptComplaint(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async resolveMenteeIssue(id, notes = '') {
    try {
      const res = await fetchApi(`/api/issues/mentee-issues/${id}/resolve/`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      });
      return { success: true, issue: adaptComplaint(res.issue || res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const submissionService = {
  async getSubmissions() {
    try {
      const res = await fetchApi('/api/work/submissions/');
      return (res.results || []).map(adaptSubmission);
    } catch {
      return [];
    }
  },

  async createSubmission(data) {
    try {
      const res = await fetchApi('/api/work/submissions/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, submission: adaptSubmission(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async reviewSubmission(id, data) {
    try {
      const res = await fetchApi(`/api/work/submissions/${id}/review/`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return { success: true, submission: adaptSubmission(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const topicService = {
  async getTopics(filters = {}) {
    try {
      const query = filters.domainId ? `?domain_id=${filters.domainId}` : '';
      const res = await fetchApi(`/api/work/topics/${query}`);
      return (res.results || []).map(adaptTopic);
    } catch {
      return [];
    }
  },
};

export const meetingService = {
  async getMeetings(filters = {}) {
    try {
      const params = new URLSearchParams();
      if (filters.status && filters.status !== 'All') params.set('status', filters.status);
      if (filters.domainId) params.set('domain_id', filters.domainId);
      const query = params.toString() ? `?${params.toString()}` : '';
      const res = await fetchApi(`/api/meetings/${query}`);
      return (res.results || []).map(adaptMeeting);
    } catch {
      return [];
    }
  },

  async createMeeting(data) {
    const cleanUrl = (data.meetUrl || data.meeting_link || '').trim();
    if (!isValidGoogleMeetUrl(cleanUrl)) {
      return {
        success: false,
        error:
          'Invalid Google Meet URL. Please provide a valid link from meet.google.com (e.g. https://meet.google.com/abc-defg-hij).',
      };
    }
    try {
      const payload = {
        ...data,
        meeting_link: normalizeGoogleMeetUrl(cleanUrl),
      };
      const res = await fetchApi('/api/meetings/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return { success: true, meeting: adaptMeeting(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async updateMeeting(id, data) {
    try {
      const payload = { ...data };
      if (payload.meetUrl || payload.meeting_link) {
        const cleanUrl = (payload.meetUrl || payload.meeting_link).trim();
        if (!isValidGoogleMeetUrl(cleanUrl)) {
          return {
            success: false,
            error:
              'Invalid Google Meet URL. Please provide a valid link from meet.google.com (e.g. https://meet.google.com/abc-defg-hij).',
          };
        }
        payload.meeting_link = normalizeGoogleMeetUrl(cleanUrl);
      }
      const res = await fetchApi(`/api/meetings/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return { success: true, meeting: adaptMeeting(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async cancelMeeting(id) {
    try {
      const res = await fetchApi(`/api/meetings/${id}/cancel/`, { method: 'POST' });
      return { success: true, meeting: adaptMeeting(res) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteMeeting(id) {
    try {
      await fetchApi(`/api/meetings/${id}/`, { method: 'DELETE' });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};

export const notificationService = {
  async getNotifications() {
    try {
      const res = await fetchApi('/api/notifications/');
      return {
        notifications: res.notifications || res.results || [],
        unreadCount: Number(res.unread_count || 0),
      };
    } catch {
      return { notifications: [], unreadCount: 0 };
    }
  },

  async markAsRead(notificationId) {
    try {
      const res = await fetchApi(`/api/notifications/${notificationId}/read/`, {
        method: 'POST',
      });
      return {
        success: true,
        notification: res.notification,
        unreadCount: Number(res.unread_count || 0),
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async markAllAsRead() {
    try {
      const res = await fetchApi('/api/notifications/read-all/', {
        method: 'POST',
      });
      return { success: true, unreadCount: Number(res.unread_count || 0) };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};
