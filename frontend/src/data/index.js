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

export const getPublicEvents = () => [];

export const getChapterFacts = () => ({
  domainCount: 0,
  mentorCount: 0,
  menteeCount: 0,
});

export const getDomainBreakdown = () => [];

export const getMenteeOverview = (user) => {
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

export const getMentorOverview = (user) => {
  const userName = user?.name || '';
  return {
    user: { name: userName, initial: userName ? userName.charAt(0).toUpperCase() : 'U' },
    mentees: [],
    nextMeeting: null,
    tasksAwaitingReview: [],
  };
};

export const getLeadAdminOverview = () => ({
  facts: getChapterFacts(),
  domains: [],
});

export const getSectionData = () => [];
