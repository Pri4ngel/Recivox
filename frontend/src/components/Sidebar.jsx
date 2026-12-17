import { Activity, LayoutDashboard, RadioTower, Waves } from 'lucide-react';
import Brand from './Brand';

const navigation = [
  { id: 'overview', label: 'Visão geral', icon: LayoutDashboard },
  { id: 'telemetry', label: 'Telemetria', icon: Activity },
  { id: 'events', label: 'Eventos', icon: RadioTower }
];

export default function Sidebar({ page, onNavigate, mqttConnected }) {
  return (
    <aside className="sidebar">
      <Brand />
      <div className="nav-caption">MENU PRINCIPAL</div>
      <nav className="navigation" aria-label="Navegação principal">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => onNavigate(id)}>
            <Icon size={19} strokeWidth={1.9} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <div className="connection-card">
        <div className="connection-card-top"><span className={`status-dot ${mqttConnected ? 'online' : ''}`} /><span>Broker MQTT</span></div>
        <strong>{mqttConnected ? 'Conectado' : 'Desconectado'}</strong>
        <small>{mqttConnected ? 'Comunicação disponível' : 'Aguardando conexão'}</small>
      </div>
      <div className="hardware-block">
        <span className="nav-caption">HARDWARE</span>
        <div><RadioTower size={15} /> ESP32</div>
        <div><Waves size={15} /> Sensor HC-SR04</div>
        <div><Activity size={15} /> Servo SG90</div>
      </div>
      <div className="sidebar-footer">Painel de monitoramento <span>IoT • MQTT</span></div>
    </aside>
  );
}
