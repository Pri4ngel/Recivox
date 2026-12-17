import { Menu, RefreshCw } from 'lucide-react';

export default function Header({ deviceId, online, onRefresh, onMenu, refreshing }) {
  return (
    <header className="topbar">
      <button className="mobile-menu icon-button" onClick={onMenu} aria-label="Abrir menu"><Menu size={20} /></button>
      <div className="breadcrumb"><span>Workspace</span><i>/</i><strong>Monitoramento</strong></div>
      <div className="topbar-actions">
        <div className="device-indicator"><span className={`status-dot ${online ? 'online' : ''}`} /><span>{deviceId || 'ESP32-001'}</span><small>{online ? 'ONLINE' : 'OFFLINE'}</small></div>
        <button className={`icon-button refresh-button ${refreshing ? 'spinning' : ''}`} onClick={onRefresh} title="Atualizar dados" aria-label="Atualizar dados"><RefreshCw size={17} /></button>
      </div>
    </header>
  );
}
