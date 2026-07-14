import { ShieldX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function UnauthorizedPage() {
  useDocumentTitle('Access denied');
  return (
    <div className="standalone-state">
      <span><ShieldX size={34} /></span>
      <h1>Access denied</h1>
      <p>Your account does not have permission to open this page.</p>
      <Link to="/dashboard" className="btn btn-primary">Return to dashboard</Link>
    </div>
  );
}
