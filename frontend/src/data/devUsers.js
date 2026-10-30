import { MOCK_ROLES } from './gdgData';

/**
 * Real user references for local development testing.
 * Only real mentors, mentees, and confirmed chapter roles.
 */

export const DEV_ADMIN = {
  id: 'dev-admin',
  name: 'Admin User',
  email: 'admin@gdgmmdu.org',
  role: MOCK_ROLES.ADMIN,
  domain: 'Chapter Administration',
  title: 'Administrator',
  status: 'Active',
  isDevUser: true,
};

export const DEV_LEAD = {
  id: 'dev-lead',
  name: 'Chapter Lead',
  email: 'lead@gdgmmdu.org',
  role: MOCK_ROLES.LEAD,
  domain: 'Chapter Operations',
  title: 'GDG on Campus Organizer',
  status: 'Active',
  isDevUser: true,
};

export const DEV_MENTOR = {
  id: 'dev-harsh',
  name: 'Harsh',
  email: 'harsh@gdgmmdu.org',
  role: MOCK_ROLES.MENTOR,
  domain: 'Web Development',
  title: 'Mentor · Web Development',
  status: 'Active',
  isDevUser: true,
  assignedMenteeNames: ['Vanshika', 'Suraj', 'Dhruv'],
};

export const DEV_MENTEE = {
  id: 'dev-vanshika',
  name: 'Vanshika',
  email: 'vanshika@gdgmmdu.org',
  role: MOCK_ROLES.MENTEE,
  domain: 'Web Development',
  mentor: 'Harsh',
  mentorName: 'Harsh',
  title: 'Mentee · Web Development',
  status: 'Active',
  isDevUser: true,
};

export const DEV_USERS_MAP = {
  [MOCK_ROLES.ADMIN]: DEV_ADMIN,
  [MOCK_ROLES.LEAD]: DEV_LEAD,
  [MOCK_ROLES.MENTOR]: DEV_MENTOR,
  [MOCK_ROLES.MENTEE]: DEV_MENTEE,
  ADMIN: DEV_ADMIN,
  LEAD: DEV_LEAD,
  MENTOR: DEV_MENTOR,
  MENTEE: DEV_MENTEE,
};

export const DEV_USERS_LIST = [
  DEV_ADMIN,
  DEV_LEAD,
  DEV_MENTOR,
  DEV_MENTEE,
];

export const DEV_USERS_BY_EMAIL = {
  'admin@gdgmmdu.org': DEV_ADMIN,
  'lead@gdgmmdu.org': DEV_LEAD,
  'harsh@gdgmmdu.org': DEV_MENTOR,
  'vanshika@gdgmmdu.org': DEV_MENTEE,
};
