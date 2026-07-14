export const normalizeRole = (role = '') => role.toString().trim().toUpperCase();

export const isAdminRole = (role) => {
  const normalized = normalizeRole(role);
  return normalized === 'ADMIN' || normalized === 'ROLE_ADMIN';
};

export const displayRole = (role) => (isAdminRole(role) ? 'Admin' : 'User');
