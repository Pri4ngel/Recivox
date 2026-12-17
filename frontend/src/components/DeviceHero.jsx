import { Wifi, Award, Ruler, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge';

function valueOrDash(value, suffix = '') {
  return value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? '--' : `${value}${suffix}`;
}

export default function DeviceHero({ device, online, formatDate }) {
  const lidOpen = Boolean(device?.lid_open);
  return (
    <section className="device-hero">
      <div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="hero-heading"><div><span className="hero-kicker">DISPOSITIVO MONITORADO</span><h2>{device?.device_id || 'ESP32-001'}</h2><p>{device?.last_seen ? `Último pacote recebido em ${formatDate(device.last_seen)}` : 'Aguardando a primeira telemetria...'}</p></div><StatusBadge online>{online ? 'Dispositivo online' : 'Dispositivo offline'}</StatusBadge></div>
      <div className="hero-data">
        <div className="hero-data-item"><span><Ruler size={14} /> Distância atual</span><strong>{valueOrDash(device?.last_distance, ' cm')}</strong></div>
        <div className="hero-data-item"><span><Trash2 size={14} /> Tampa</span><strong>{device ? (lidOpen ? 'Aberta' : 'Fechada') : '--'}</strong></div>
        <div className="hero-data-item"><span><Wifi size={14} /> Sinal Wi-Fi</span><strong>{valueOrDash(device?.wifi_rssi, ' dBm')}</strong></div>
        <div className="hero-data-item points"><span><Award size={14} /> Pontuação</span><strong>{Number(device?.points || 0)}</strong></div>
      </div>
    </section>
  );
}
