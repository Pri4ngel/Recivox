export default function MetricCard({ icon: Icon, label, value, helper, tone = 'green' }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} strokeWidth={2} /></div>
      <div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{helper}</small></div>
    </article>
  );
}
