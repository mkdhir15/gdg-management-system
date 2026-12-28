export function getCsrfToken() {
  if (typeof document === 'undefined') return '';
  const match = document.cookie.match(/(?:^|; )csrftoken=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : '';
}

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

export async function fetchApi(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    Accept: 'application/json',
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

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const errorMsg =
      (data && data.error) ||
      (data && data.detail) ||
      (response.status >= 502
        ? `Backend server is unreachable (${response.status}). Make sure Django is running on http://127.0.0.1:8000.`
        : `Request failed with status ${response.status}`);
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function adaptUser(u) {
  if (!u) return null;
  const fullName =
    u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || 'GDG Member';
  const avatarUrl = u.profile_image || u.profileImage || u.avatar || null;
  const domainName = u.domain || u.track || '';
  return {
    id: u.id,
    name: fullName,
    email: u.email || '',
    role: (u.role || 'MENTEE').toUpperCase(),
    domain: domainName,
    domainName,
    domainId: u.domain_id || null,
    track: domainName ? `${domainName} Track` : '',
    department: u.department || '',
    bio: u.bio || '',
    avatar: avatarUrl,
    profileImage: avatarUrl,
    profile_image: avatarUrl,
    mustChangePassword: Boolean(u.must_change_password ?? u.mustChangePassword),
    status: u.is_active !== false ? 'Active' : 'Inactive',
    joinedDate: u.created_at ? u.created_at.split('T')[0] : '',
  };
}

export function adaptTask(t) {
  if (!t) return null;
  const domainName = t.domain?.name || '';
  return {
    id: t.id,
    title: t.title,
    description: t.description || '',
    brief: t.brief || '',
    status: t.status_label || t.status || 'Not Started',
    statusCode: t.status || 'NOT_STARTED',
    priority: t.priority_label || t.priority || 'Medium',
    assignedTo: t.mentee?.name || '',
    assignedToId: t.mentee?.id,
    mentor: t.created_by?.name || '',
    mentorId: t.created_by?.id,
    domain: domainName,
    domainName,
    domainId: t.domain?.id || null,
    projectId: t.project_id || null,
    dueDate: t.due_date || '',
    deadline: t.due_date || '',
    tags: Array.isArray(t.tags) ? t.tags : t.tags ? t.tags.split(',').map((s) => s.trim()) : [],
    createdAt: t.created_at || '',
  };
}

export function adaptSubmission(s) {
  if (!s) return null;
  const submittedDate = s.created_at ? s.created_at.split('T')[0] : '';
  return {
    id: s.id,
    taskId: s.task_id,
    taskTitle: s.task_title || 'Assigned Milestone',
    submittedBy: s.submitted_by?.name || '',
    submittedById: s.submitted_by?.id,
    menteeName: s.submitted_by?.name || '',
    menteeId: s.submitted_by?.id,
    link: s.link || '',
    repoUrl: s.link || '',
    note: s.note || '',
    notes: s.note || '',
    status: s.status_label || s.status || 'Submitted',
    statusCode: s.status || 'SUBMITTED',
    score: s.score,
    mentorFeedback: s.mentor_feedback || '',
    reviewedBy: s.reviewed_by?.name || '',
    mentorName: s.reviewed_by?.name || '',
    reviewedAt: s.reviewed_at || '',
    submittedDate,
    submittedAt: submittedDate,
  };
}

export function adaptProject(p) {
  if (!p) return null;
  const domainName = p.domain?.name || '';
  return {
    id: p.id,
    title: p.title,
    name: p.title,
    description: p.description || '',
    progress: p.progress || 0,
    status: p.status_label || p.status || 'Active',
    domain: domainName,
    domainName,
    domainId: p.domain?.id || null,
    mentor: p.mentor?.name || '',
    mentorId: p.mentor?.id || null,
    mentees: Array.isArray(p.mentees) ? p.mentees.map((m) => m.name || m) : [],
    techStack: p.tech_stack ? p.tech_stack.split(',').map((s) => s.trim()).filter(Boolean) : [],
    repoUrl: p.repo_url || '',
    githubUrl: p.repo_url || '',
    deadline: p.deadline || '',
  };
}

export function adaptTopic(t) {
  if (!t) return null;
  return {
    id: t.id,
    title: t.title,
    description: t.description || '',
    weekNumber: t.week_number || 1,
    domainId: t.domain?.id || null,
    domain: t.domain?.name || '',
    mentor: t.mentor?.name || '',
    resources: t.resources || '',
  };
}

export function adaptMeeting(m) {
  if (!m) return null;
  const startsAt = m.starts_at || '';
  const participantNames = Array.isArray(m.participants)
    ? m.participants.map((p) => p.name || p)
    : [];
  return {
    id: m.id,
    title: m.title,
    description: m.description || '',
    startsAt,
    date: startsAt ? startsAt.split('T')[0] : '',
    time: startsAt && startsAt.includes('T') ? startsAt.split('T')[1].substring(0, 5) : '',
    meetUrl: m.meetUrl || m.meeting_link || '',
    domain: m.domain?.name || 'All Tracks',
    domainId: m.domain?.id || null,
    targetType: m.target_type || 'DOMAIN',
    status: m.status_label || m.status || 'Scheduled',
    organizer: m.created_by?.name || '',
    organizerId: m.created_by?.id || null,
    attendees: participantNames,
    attendeeMenteeNames: participantNames,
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
    time:
      e.time ||
      (e.starts_at && e.starts_at.includes('T') ? e.starts_at.split('T')[1].substring(0, 5) : ''),
    location: e.location || '',
    mode: e.mode || 'In-Person',
    speaker: e.speaker || '',
    rsvpCount: e.rsvpCount ?? e.rsvp_count ?? 0,
    capacity: e.capacity ?? 150,
    status: e.status || 'Upcoming',
    tags: Array.isArray(e.tags) ? e.tags : e.tags ? e.tags.split(',').map((s) => s.trim()) : [],
    isPublic: e.is_public !== false,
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
    resolutionNotes: c.resolutionNotes || c.resolution_notes || '',
    domain: c.domain?.name || '',
    submittedBy: c.submittedBy || c.created_by?.name || '',
    date: c.date || (c.created_at ? c.created_at.split('T')[0] : ''),
  };
}
