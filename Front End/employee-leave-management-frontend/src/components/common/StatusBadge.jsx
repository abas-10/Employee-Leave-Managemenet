export default function StatusBadge({ status }) {
  const normalized = (status || 'Unknown').toString().toUpperCase();
  return <span className={`status-badge status-${normalized.toLowerCase()}`}>{normalized}</span>;
}
