import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No records found', message, action }) {
  return (
    <div className="state-panel empty-state">
      <span className="empty-icon"><Inbox size={28} /></span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
