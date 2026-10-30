// Centralized data and media configuration for the Mentee Dashboard and Portal Preview
import gdgLogo from '../assets/gdgmmdu-logo.jpg';
import loginLogo from '../assets/login-logo.png';

// Path to the real GDG MMDU logo image. Empty string = neutral placeholder
export const LOGO_URL = gdgLogo;
export const LOGIN_IMAGE_URL = loginLogo;

// Trial-only media defaults. Easy to swap for real GDGoC MMDU campus/event media.
export const MEDIA = {
  castle: {
    video: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132243_cd48b677-64ff-4623-b56b-b53b043ece5d.mp4",
    poster: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132124_50d78eac-e46e-49d5-a59b-de71f535c38d.png"
  },
  sky: {
    video: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132231_6df9b9a8-6975-4855-bdd8-5d72911d6ca5.mp4",
    poster: "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261008_132137_6359ecf6-579c-4ff9-9f28-b220076e9195.png"
  }
};

export const DATA = {
  user: { name: "Vanshika", initial: "V" },
  mentor: { name: "Harsh" },
  domain: "Web Development",
  nextMeeting: {
    title: "Bi-Weekly Mentor-Mentee Sprint Review: Phase 2",
    when: "Sun, 18 Oct, 4:00-5:30 PM IST",
    joinUrl: "#"
  },
  announcementsNew: 2,
  nav: ["Overview", "My Mentor", "Tasks", "Projects", "Personal Space", "Meetings", "Events"],
  checklist: [
    { text: "Complete your profile and add your skills", done: true },
    { text: "Meet your mentor, Harsh, in your first sync", done: true },
    { text: "Submit your first task for review", done: false, opensTask: "t1" }
  ],
  tasks: [
    {
      id: "t1",
      title: "Responsive portfolio page",
      description: "Build a responsive one-page portfolio using semantic HTML and CSS Flexbox or Grid.",
      tags: ["HTML", "CSS", "Responsive"],
      due: "Oct 24",
      status: "In progress",
      submitted: "0 / 1",
      feedbackLabel: "-",
      dot: "#FBBC04",
      brief: [
        "Use semantic HTML: header, main, footer.",
        "Lay out sections with Flexbox or Grid.",
        "Make it responsive at 360, 768 and 1280px.",
        "Add your projects and contact links.",
        "Push to GitHub and paste the link below."
      ]
    },
    {
      id: "t2",
      title: "JavaScript to-do app",
      description: "Create a small to-do app using DOM events and local storage, with no frameworks.",
      tags: ["JavaScript", "DOM", "Git"],
      due: "Oct 31",
      status: "Not started",
      submitted: "0 / 1",
      feedbackLabel: "-",
      dot: "rgba(255,255,255,.35)",
      brief: [
        "Add, complete and delete tasks.",
        "Use DOM events, no libraries.",
        "Save tasks in localStorage.",
        "Keep the code in small functions.",
        "Paste the repo or live link below."
      ]
    },
    {
      id: "t3",
      title: "React profile card",
      description: "Build a reusable profile card component with props and simple state.",
      tags: ["React", "Components", "Props"],
      due: "Nov 07",
      status: "Not started",
      submitted: "0 / 1",
      feedbackLabel: "-",
      dot: "rgba(255,255,255,.35)",
      brief: [
        "Build a ProfileCard component.",
        "Pass name, role and skills as props.",
        "Add one piece of state, like a follow toggle.",
        "Paste the repo or live link below."
      ]
    },
    {
      id: "t4",
      title: "Git and GitHub workflow",
      description: "Push your first project to GitHub and practise branches, commits and a pull request.",
      tags: ["Git", "GitHub", "Collaboration"],
      due: "Oct 12",
      status: "Done",
      submitted: "1 / 1",
      feedbackLabel: "Received",
      dot: "#34A853",
      brief: [
        "Create a repository for your first project.",
        "Make at least five meaningful commits.",
        "Open a pull request from a feature branch.",
        "Share the pull request link below."
      ],
      feedback: "Sample feedback text. In the real product this comes from the mentor through the backend."
    }
  ]
};

export const ASCII_CONSTANTS = {
  CHARS_LOGIN_DARK: ":;1s5$:.",
  CHARS_LOGIN_WARM: "@0G8@6C0",
  CELL_W_DESKTOP: 8,
  CELL_H_DESKTOP: 11,
  CELL_W_MOBILE: 7,
  CELL_H_MOBILE: 10,
  MOBILE_BREAKPOINT: 640,
  FRAME_INTERVAL_MS: 110,
};
