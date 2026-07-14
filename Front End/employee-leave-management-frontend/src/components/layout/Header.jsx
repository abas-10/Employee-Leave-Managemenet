import { Menu, UserRound } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { displayRole } from '../../utils/roles';

export default function Header({ onOpenSidebar }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button type="button" className="menu-button" onClick={onOpenSidebar} aria-label="Open navigation">
        <Menu size={22} />
      </button>
      <div className="topbar-title">
        <span>Employee Leave Management</span>
        <small>Manage people, policies and leave decisions</small>
      </div>
      <div className="user-summary">
        <span className="user-avatar"><UserRound size={20} /></span>
        <div>
          <strong>{user?.fullName || user?.username}</strong>
          <small>{displayRole(user?.role)}</small>
        </div>
      </div>
    </header>
  );
}
