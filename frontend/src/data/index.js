// Central Data Access Module
// Single gateway for all dashboard and portal data.
// In development (import.meta.env.DEV === true), returns devFixtures.
// In production, returns honest empty states so users never see invented content.

import * as devFixtures from './devFixtures';

const isDev = Boolean(import.meta.env.DEV);

// Trial-only media assets (kept intact as requested)
export const MEDIA = {
  castle: {
    video: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132243_cd48b677-64ff-4623-b56b-b53b043ece5d.mp4',
    poster: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132124_50d78eac-e46e-49d5-a59b-de71f535c38d.png',
  },
  sky: {
    video: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132231_6df9b9a8-6975-4855-bdd8-5d72911d6ca5.mp4',
    poster: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132137_6359ecf6-579c-4ff9-9f28-b220076e9195.png',
  },
};

// Real public campus events (Public site)
export const getPublicEvents = () => {
  return devFixtures.REAL_PUBLIC_EVENTS;
};

// Verified Facts for Lead / Admin
export const getChapterFacts = () => {
  return devFixtures.REAL_FACTS;
};

export const getDomainBreakdown = () => {
  return devFixtures.DOMAIN_GROUPS;
};

// Mentee Overview
export const getMenteeOverview = (user) => {
  if (isDev) {
    const userName = user?.name || 'Vanshika';
    const mentorName = user?.mentor || 'Harsh';
    return {
      user: { name: userName, initial: userName.charAt(0).toUpperCase() },
      mentor: { name: mentorName },
      domain: user?.domain || 'Web Development',
      nextMeeting: devFixtures.DEV_NEXT_MEETING,
      checklist: devFixtures.DEV_CHECKLIST,
      tasks: devFixtures.DEV_TASKS,
    };
  }

  const userName = user?.name || '';
  return {
    user: { name: userName, initial: userName ? userName.charAt(0).toUpperCase() : 'U' },
    mentor: { name: user?.mentor || '' },
    domain: user?.domain || '',
    nextMeeting: null,
    checklist: [],
    tasks: [],
  };
};

// Mentor Overview
export const getMentorOverview = (user) => {
  if (isDev) {
    const userName = user?.name || 'Harsh';
    const assignedMentees = devFixtures.VERIFIED_MAPPING[userName] || devFixtures.VERIFIED_MAPPING.Harsh || [];
    return {
      user: { name: userName, initial: userName.charAt(0).toUpperCase() },
      mentees: assignedMentees,
      nextMeeting: devFixtures.DEV_NEXT_MEETING,
      tasksAwaitingReview: devFixtures.DEV_TASKS.filter((t) => t.status === 'In progress'),
    };
  }

  const userName = user?.name || '';
  return {
    user: { name: userName, initial: userName ? userName.charAt(0).toUpperCase() : 'U' },
    mentees: [],
    nextMeeting: null,
    tasksAwaitingReview: [],
  };
};

// Lead / Admin Overview
export const getLeadAdminOverview = () => {
  return {
    facts: devFixtures.REAL_FACTS,
    domains: devFixtures.DOMAIN_GROUPS,
  };
};

// Generic list getters per section
export const getSectionData = (sectionKey, role, user) => {
  if (!isDev) {
    return [];
  }

  switch (sectionKey) {
    case 'tasks':
      return devFixtures.DEV_TASKS;

    case 'projects':
      return [];

    case 'meetings':
      return devFixtures.DEV_NEXT_MEETING ? [devFixtures.DEV_NEXT_MEETING] : [];

    case 'events':
      return devFixtures.REAL_PUBLIC_EVENTS;

    case 'announcements':
      return devFixtures.DEV_ANNOUNCEMENTS;

    case 'personal-space':
      return devFixtures.DEV_PERSONAL_SPACE;

    case 'my-mentees': {
      const mentorName = user?.name || 'Harsh';
      const menteesList = devFixtures.VERIFIED_MAPPING[mentorName] || [];
      return menteesList.map((name) => {
        const found = devFixtures.REAL_MENTEES.find((m) => m.name === name);
        return found || { name, domain: user?.domain || '' };
      });
    }

    case 'my-mentor': {
      const mentorName = user?.mentor || 'Harsh';
      const mentorInfo = devFixtures.REAL_MENTORS.find((m) => m.name === mentorName);
      return mentorInfo ? [mentorInfo] : [{ name: mentorName, domain: user?.domain || '' }];
    }

    case 'mentoring':
      return devFixtures.DOMAIN_GROUPS;

    case 'progress-reports':
    case 'evaluations':
    case 'mentee-issues':
    case 'raise-issue':
    case 'complaints':
    default:
      return [];
  }
};

// Dev test accounts for Login screen testing
export const getDevTestUsers = () => {
  if (!isDev) return {};
  return devFixtures.DEV_TEST_USERS;
};
