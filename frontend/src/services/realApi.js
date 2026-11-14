/**
 * realApi.js - Live Django Backend API Connector & Normalization Layer
 * Connects the React frontend to Django function-based views via the Vite proxy (/api).
 * Automatically handles HttpOnly session cookies, CSRF tokens, and key normalization.
 */

// Helper to get CSRF token from document.cookie
export function getCsrfToken() {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|; )csrftoken=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : '';
}

// Ensures CSRF cookie is initialized
export async function ensureCsrf() {
  const token = getCsrfToken();
  if (!token) {
    try {
      await fetch('/api/auth/csrf/', { credentials: 'include' });
    } catch (err) {
      console.warn('Failed to initialize CSRF cookie:', err);
    }
  }
  return getCsrfToken();
}

/**
 * Standard fetch wrapper with credentials and CSRF protection
 */
export async function fetchApi(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {}),
  };

  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    const csrf = await ensureCsrf();
    if (csrf) {
      headers['X-CSRFToken'] = csrf;
    }
    if (!headers['Content-Type'] && options.body && typeof options.body === 'string') {
      headers['Content-Type'] = 'application/json';
    }
  }

  const response = await fetch(endpoint, {
    ...options,
    method,
    headers,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = (data && data.error) || (data && data.detail) || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

// ============================================================================
// RESPONSE NORMALIZATION ADAPTERS (Django snake_case -> React UI camelCase)
// ============================================================================

export function adaptUser(u) {
  if (!u) return null;
  const fullName = u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'GDG Member';
  return {
    id: u.id,
    name: fullName,
    email: u.email || '',
    role: (u.role || 'MENTEE').toUpperCase(),
    domain: u.domain || u.track || 'General',
    track: u.domain || u.track || 'General',
    department: u.department || 'B.Tech CSE',
    avatar: u.avatar || u.profileImage || u.profile_image || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
    profileImage: u.avatar || u.profileImage || null,
    mustChangePassword: Boolean(u.must_change_password || u.mustChangePassword),
    status: u.is_active !== false ? 'Active' : 'Inactive',
    joinedDate: u.created_at ? u.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
  };
}

export function adaptTask(t) {
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    description: t.description || '',
    brief: t.brief || '',
    status: t.status_label || t.status || 'Not Started',
    statusCode: t.status || 'NOT_STARTED',
    assignedTo: t.mentee?.name || '',
    assignedToId: t.mentee?.id,
    mentor: t.created_by?.name || '',
    mentorId: t.created_by?.id,
    domain: t.domain?.name || 'All Tracks',
    dueDate: t.due_date || '',
    tags: Array.isArray(t.tags) ? t.tags : (t.tags ? t.tags.split(',') : []),
    createdAt: t.created_at,
  };
}

export function adaptSubmission(s) {
  if (!s) return null;
  return {
    id: s.id,
    taskId: s.task_id,
    taskTitle: s.task_title || 'Assigned Milestone',
    submittedBy: s.submitted_by?.name || '',
    submittedById: s.submitted_by?.id,
    link: s.link || '',
    note: s.note || '',
    status: s.status_label || s.status || 'Submitted',
    score: s.score,
    mentorFeedback: s.mentor_feedback || '',
    reviewedBy: s.reviewed_by?.name || '',
    reviewedAt: s.reviewed_at,
    submittedDate: s.created_at ? s.created_at.split('T')[0] : '',
  };
}

export function adaptProject(p) {
  if (!p) return null;
  return {
    id: p.id,
    title: p.title,
    description: p.description || '',
    progress: p.progress || 0,
    status: p.status_label || p.status || 'Active',
    domain: p.domain?.name || 'General',
    mentor: p.mentor?.name || 'Chapter Mentors',
    mentorId: p.mentor?.id,
    mentees: Array.isArray(p.mentees) ? p.mentees.map((m) => m.name || m) : [],
    techStack: p.tech_stack ? p.tech_stack.split(',').map((s) => s.trim()) : [],
    repoUrl: p.repo_url || '',
  };
}

export function adaptTopic(t) {
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    description: t.description || '',
    weekNumber: t.week_number || 1,
    domainId: t.domain?.id,
    domain: t.domain?.name || 'General',
    mentor: t.mentor?.name || '',
    resources: t.resources || '',
  };
}

export function adaptMeeting(m) {
  if (!m) return null;
  const startsAt = m.starts_at || '';
  return {
    id: m.id,
    title: m.title,
    description: m.description || '',
    date: startsAt ? startsAt.split('T')[0] : '',
    time: startsAt && startsAt.includes('T') ? startsAt.split('T')[1].substring(0, 5) : '14:00',
    meetUrl: m.meetUrl || m.meeting_link || '',
    domain: m.domain?.name || 'All Tracks',
    targetType: m.target_type || 'ALL',
    status: m.status_label || m.status || 'Scheduled',
    organizer: m.created_by?.name || '',
    organizerId: m.created_by?.id,
    attendees: Array.isArray(m.participants) ? m.participants.map((p) => p.name || p) : [],
  };
}

export function adaptEvent(e) {
  if (!e) return null;
  return {
    id: e.id,
    title: e.title,
    description: e.description || '',
    type: e.type || e.event_type || 'Workshop',
    date: e.date || (e.starts_at ? e.starts_at.split('T')[0] : ''),
    time: e.time || (e.starts_at && e.starts_at.includes('T') ? e.starts_at.split('T')[1].substring(0, 5) : '14:00'),
    location: e.location || 'MMDU Campus',
    mode: e.mode || 'In-Person',
    speaker: e.speaker || 'Chapter Mentors',
    rsvpCount: e.rsvpCount || 0,
    capacity: e.capacity || 150,
    status: e.status || 'Upcoming',
    tags: Array.isArray(e.tags) ? e.tags : (e.tags ? e.tags.split(',') : []),
    is_registered: Boolean(e.is_registered),
  };
}

export function adaptAnnouncement(a) {
  if (!a) return null;
  return {
    id: a.id,
    title: a.title,
    content: a.content || '',
    category: a.category || 'General Notice',
    priority: a.priority || 'Normal',
    badge: a.badge || (a.priority === 'Important' || a.priority === 'Urgent' ? 'Important' : 'General'),
    author: a.author || 'Chapter Lead',
    role: a.role || 'GDG Lead',
    date: a.date || (a.created_at ? a.created_at.split('T')[0] : ''),
    pinned: Boolean(a.pinned),
    audience: a.audience || 'All Members',
  };
}

export function adaptComplaint(c) {
  if (!c) return null;
  return {
    id: c.id,
    subject: c.subject,
    description: c.description || '',
    priority: c.priority || 'Medium',
    status: c.status || 'Pending',
    resolutionNotes: c.resolutionNotes || '',
    domain: c.domain?.name || 'General',
    submittedBy: c.submittedBy || c.created_by?.name || 'Anonymous Member',
    date: c.date || (c.created_at ? c.created_at.split('T')[0] : ''),
  };
}
