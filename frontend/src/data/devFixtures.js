// Development-only fixtures for local testing.
// ACTIVE ONLY WHEN import.meta.env.DEV IS TRUE.
// Contains only real people, verified mappings, and real facts (4 domains, 6 mentors, 11 mentees).
// No fictional statistics, no invented mappings.

export const REAL_FACTS = {
  domainCount: 4,
  mentorCount: 6,
  menteeCount: 11,
};

export const REAL_DOMAINS = [
  'Web Development',
  'Backend Development',
  'App Development',
  'AI/ML',
];

export const REAL_MENTORS = [
  { id: 'm-harsh', name: 'Harsh', domain: 'Web Development', email: 'harsh@gdgmmdu.org' },
  { id: 'm-harshit', name: 'Harshit', domain: 'Backend Development', email: 'harshit@gdgmmdu.org' },
  { id: 'm-sujal', name: 'Sujal', domain: 'App Development', email: 'sujal@gdgmmdu.org' },
  { id: 'm-neil', name: 'Neil', domain: 'App Development', email: 'neil@gdgmmdu.org' },
  { id: 'm-krish', name: 'Krish', domain: 'App Development', email: 'krish@gdgmmdu.org' },
  { id: 'm-poras', name: 'Poras', domain: 'AI/ML', email: 'poras@gdgmmdu.org' },
];

export const REAL_MENTEES = [
  { id: 'me-vanshika', name: 'Vanshika', domain: 'Web Development', mentor: 'Harsh', email: 'vanshika@gdgmmdu.org' },
  { id: 'me-suraj', name: 'Suraj', domain: 'Web Development', mentor: 'Harsh', email: 'suraj@gdgmmdu.org' },
  { id: 'me-dhruv', name: 'Dhruv', domain: 'Web Development', mentor: 'Harsh', email: 'dhruv@gdgmmdu.org' },
  { id: 'me-mohit', name: 'Mohit', domain: 'Backend Development', mentor: 'Harshit', email: 'mohit@gdgmmdu.org' },
  { id: 'me-gitesh', name: 'Gitesh', domain: 'Backend Development', mentor: 'Harshit', email: 'gitesh@gdgmmdu.org' },
  { id: 'me-anshika', name: 'Anshika', domain: 'Backend Development', mentor: 'Harshit', email: 'anshika@gdgmmdu.org' },
  { id: 'me-soumya', name: 'Soumya', domain: 'App Development', mentor: null, email: 'soumya@gdgmmdu.org' },
  { id: 'me-gaurav', name: 'Gaurav', domain: 'App Development', mentor: null, email: 'gaurav@gdgmmdu.org' },
  { id: 'me-kritika', name: 'Kritika', domain: 'App Development', mentor: null, email: 'kritika@gdgmmdu.org' },
  { id: 'me-tarun', name: 'Tarun', domain: 'AI/ML', mentor: 'Poras', email: 'tarun@gdgmmdu.org' },
  { id: 'me-ankit', name: 'Ankit', domain: 'AI/ML', mentor: 'Poras', email: 'ankit@gdgmmdu.org' },
];

// Verified mentor-mentee mapping
export const VERIFIED_MAPPING = {
  Harsh: ['Vanshika', 'Suraj', 'Dhruv'],
  Harshit: ['Mohit', 'Gitesh', 'Anshika'],
  Poras: ['Tarun', 'Ankit'],
  // App Development mapping (Sujal, Neil, Krish with Soumya, Gaurav, Kritika) is not specified.
  Sujal: [],
  Neil: [],
  Krish: [],
};

export const DOMAIN_GROUPS = [
  {
    domain: 'Web Development',
    mentors: ['Harsh'],
    mentees: ['Vanshika', 'Suraj', 'Dhruv'],
  },
  {
    domain: 'Backend Development',
    mentors: ['Harshit'],
    mentees: ['Mohit', 'Gitesh', 'Anshika'],
  },
  {
    domain: 'App Development',
    mentors: ['Sujal', 'Neil', 'Krish'],
    mentees: ['Soumya', 'Gaurav', 'Kritika'],
    note: 'Track assignment active; individual 1:1 pairings pending chapter lead update.',
  },
  {
    domain: 'AI/ML',
    mentors: ['Poras'],
    mentees: ['Tarun', 'Ankit'],
  },
];

// Real flagship public campus events (3 items)
export const REAL_PUBLIC_EVENTS = [
  {
    id: 'evt-01',
    title: 'Google Cloud Study Jams 2026: Hands-on Vertex AI',
    date: '2026-10-22',
    time: '10:00 AM - 04:30 PM IST',
    location: 'Lab 4, Engineering Block, MM(DU) Mullana',
    speaker: 'Harshit & Poras',
    type: 'Workshop',
    tags: ['GCP', 'Vertex AI', 'Cloud Study Jams'],
  },
  {
    id: 'evt-02',
    title: 'DevFest Mullana 2026: Annual Campus Tech Symposium',
    date: '2026-11-14',
    time: '09:00 AM - 05:30 PM IST',
    location: 'Main Auditorium, MM(DU) Mullana',
    speaker: 'Google Developer Experts & Faculty Leadership',
    type: 'Conference',
    tags: ['DevFest', 'Flagship', 'Showcase'],
  },
  {
    id: 'evt-03',
    title: 'Flutter Forward: Responsive UI & State Management',
    date: '2026-10-28',
    time: '02:00 PM - 04:30 PM IST',
    location: 'Seminar Hall 2 & Google Meet Live',
    speaker: 'Sujal & Neil',
    type: 'Masterclass',
    tags: ['Flutter', 'Mobile', 'Dart'],
  },
];

// Neutral task entries for testing in dev mode
export const DEV_TASKS = [
  {
    id: 't-01',
    title: 'Responsive portfolio page',
    description: 'Build a responsive one-page portfolio using semantic HTML and CSS Flexbox or Grid.',
    tags: ['HTML', 'CSS', 'Responsive'],
    due: 'Oct 24',
    status: 'In progress',
    submitted: '0 / 1',
    feedbackLabel: '-',
    dot: '#FBBC04',
    brief: [
      'Use semantic HTML: header, main, footer.',
      'Lay out sections with Flexbox or Grid.',
      'Make it responsive at 360, 768 and 1280px.',
      'Add your projects and contact links.',
      'Push to GitHub and paste the repository link.',
    ],
  },
  {
    id: 't-02',
    title: 'JavaScript application logic',
    description: 'Create application functionality using DOM events and clean modular functions.',
    tags: ['JavaScript', 'DOM', 'Git'],
    due: 'Oct 31',
    status: 'Not started',
    submitted: '0 / 1',
    feedbackLabel: '-',
    dot: 'rgba(255,255,255,.35)',
    brief: [
      'Implement task handling with event listeners.',
      'Use modular JavaScript without external frameworks.',
      'Handle state transitions predictably.',
      'Paste the repository link below.',
    ],
  },
  {
    id: 't-03',
    title: 'Component architecture',
    description: 'Construct a reusable component system with typed properties and state isolation.',
    tags: ['React', 'Components', 'Props'],
    due: 'Nov 07',
    status: 'Not started',
    submitted: '0 / 1',
    feedbackLabel: '-',
    dot: 'rgba(255,255,255,.35)',
    brief: [
      'Design modular component structure.',
      'Pass data down using defined properties.',
      'Keep state local to the component.',
      'Paste the repository link below.',
    ],
  },
  {
    id: 't-04',
    title: 'Version control workflow',
    description: 'Initialize a clean Git repository and practice structured branching and pull requests.',
    tags: ['Git', 'GitHub', 'Collaboration'],
    due: 'Oct 12',
    status: 'Done',
    submitted: '1 / 1',
    feedbackLabel: 'Reviewed',
    dot: '#34A853',
    brief: [
      'Initialize repository and configure gitignore.',
      'Make structured, atomic commits.',
      'Open a pull request from a feature branch.',
      'Share the pull request link for mentor review.',
    ],
  },
];

export const DEV_CHECKLIST = [
  { text: 'Complete your profile and add your technical interests', done: true },
  { text: 'Attend your first track orientation sync', done: true },
  { text: 'Submit your first task for review', done: false, opensTask: 't-01' },
];

export const DEV_NEXT_MEETING = {
  title: 'Weekly Track Mentoring Sync',
  when: 'Sun, 4:00-5:00 PM IST',
  joinUrl: 'https://meet.google.com',
};

export const DEV_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'Phase 2 Milestone Submissions Open',
    content: 'All mentees can submit their current milestone tasks through the Tasks section for mentor review.',
    author: 'Chapter Lead',
    date: '2026-10-18',
    unread: true,
  },
  {
    id: 'ann-2',
    title: 'Google Cloud Study Jams Registration Confirmed',
    content: 'Lab vouchers and access tokens have been distributed to registered participants.',
    author: 'Faculty Coordinator',
    date: '2026-10-16',
    unread: false,
  },
];

export const DEV_PERSONAL_SPACE = [
  {
    id: 'ps-1',
    title: 'Personal Portfolio Architecture',
    description: 'Experimenting with clean typography, dark theme tokens, semantic HTML, and responsive grid layouts.',
    status: 'In progress',
    lastEdited: 'Oct 20, 2026',
  },
  {
    id: 'ps-2',
    title: 'REST API & Django Architecture Notes',
    description: 'Documentation and study notes on serializers, viewsets, token authentication, and query optimization.',
    status: 'Done',
    lastEdited: 'Oct 18, 2026',
  },
  {
    id: 'ps-3',
    title: 'Campus Developer Tooling Checklist',
    description: 'Drafting requirements and schema definitions for automated repository syncs and lint rules.',
    status: 'Draft',
    lastEdited: 'Oct 15, 2026',
  },
];

// Development accounts for instant role testing
export const DEV_TEST_USERS = {
  ADMIN: {
    id: 'usr-admin',
    name: 'Admin User',
    email: 'admin@gdgmmdu.org',
    role: 'ADMIN',
  },
  LEAD: {
    id: 'usr-lead',
    name: 'Chapter Lead',
    email: 'lead@gdgmmdu.org',
    role: 'LEAD',
  },
  MENTOR: {
    id: 'usr-harsh',
    name: 'Harsh',
    email: 'harsh@gdgmmdu.org',
    role: 'MENTOR',
    domain: 'Web Development',
  },
  MENTEE: {
    id: 'usr-vanshika',
    name: 'Vanshika',
    email: 'vanshika@gdgmmdu.org',
    role: 'MENTEE',
    domain: 'Web Development',
    mentor: 'Harsh',
  },
};
