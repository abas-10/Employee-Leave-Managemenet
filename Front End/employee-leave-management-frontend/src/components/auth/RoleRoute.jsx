import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { normalizeRole } from '../../utils/roles';

export default function RoleRoute({ allowedRoles }) {
  const { user } = useAuth();
  const normalizedAllowed = allowedRoles.map(normalizeRole);
  const current = normalizeRole(user?.role);

  return normalizedAllowed.includes(current) ||
    (normalizedAllowed.includes('ADMIN') && current === 'ROLE_ADMIN') ||
    (normalizedAllowed.includes('ROLE_ADMIN') && current === 'ADMIN') ? (
    <Outlet />
  ) : (
    <Navigate to="/unauthorized" replace />
  );
}
