// Centralized seed data for Personal Space in the Mentee and Mentor portals.
// All initial entries are neutral learning projects with no personal names or fake statistics.

export const INITIAL_PERSONAL_ITEMS = [
  {
    id: 'ps-1',
    title: 'Personal Portfolio Architecture',
    description: 'Experimenting with clean typography, dark theme tokens, semantic HTML, and responsive grid layouts.',
    status: 'In progress', // 'Draft' | 'In progress' | 'Done'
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
