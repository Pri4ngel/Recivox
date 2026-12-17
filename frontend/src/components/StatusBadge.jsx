export default function StatusBadge({ online, children }) {
  return <span className={`status-badge ${online ? 'is-online' : 'is-offline'}`}><i />{children || (online ? 'Online' : 'Offline')}</span>;
}
