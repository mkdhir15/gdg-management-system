export const ROLES = {
  ADMIN: 'ADMIN',
  LEAD: 'LEAD',
  MENTOR: 'MENTOR',
  MENTEE: 'MENTEE',
};

export const ROLE_DASHBOARD_ROUTES = {
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.LEAD]: '/lead/dashboard',
  [ROLES.MENTOR]: '/mentor/dashboard',
  [ROLES.MENTEE]: '/mentee/dashboard',
};
