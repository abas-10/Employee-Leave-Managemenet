export default function StatCard({ title, value, icon: Icon, tone = 'blue', helper }) {
  return (
    <article className="stat-card">
      <span className={`stat-icon stat-${tone}`}><Icon size={22} /></span>
      <div>
        <p>{title}</p>
        <strong>{value ?? 0}</strong>
        {helper && <small>{helper}</small>}
      </div>
    </article>
  );
}
