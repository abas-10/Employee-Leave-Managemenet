import {
  Building2,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const adminLinks = [
  { to: '/users', label: 'Users', icon: Users },
  { to: '/departments', label: 'Departments', icon: Building2 },
  { to: '/employees', label: 'Employees', icon: UsersRound },
  { to: '/leave-types', label: 'Leave Types', icon: CalendarDays },
];

export default function Sidebar({ open, onClose }) {
  const { isAdmin, logout } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-mark">EL</span>
          <div>
            <strong>Employee Leave</strong>
            <small>Management System</small>
          </div>
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <p className="nav-section-label">Overview</p>
          <NavLink to="/dashboard" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </NavLink>

          {isAdmin && (
            <>
              <p className="nav-section-label">Management</p>
              {adminLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <Icon size={19} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          )}

          <p className="nav-section-label">Leave</p>
          <NavLink to="/leave-requests" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={onClose}>
            <ClipboardList size={19} />
            <span>Leave Requests</span>
          </NavLink>
        </nav>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}
