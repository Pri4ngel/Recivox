import { Cpu, Radio, Waves, Monitor } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function ComponentStatus({ device, online }) {
  const distance = Number(device?.last_distance);
  const sensorOk = device && Number.isFinite(distance) && distance < 999;
  const parts = [
    { name: 'ESP32', detail: online ? 'Dispositivo conectado' : 'Sem comunicação', icon: Cpu, ok: online },
    { name: 'HC-SR04', detail: sensorOk ? 'Leitura disponível' : 'Aguardando leitura', icon: Waves, ok: Boolean(sensorOk) },
    { name: 'Servo SG90', detail: device ? (device.lid_open ? 'Tampa aberta' : 'Tampa fechada') : 'Aguardando', icon: Radio, ok: Boolean(device) },
    { name: 'LCD 16x2', detail: 'Interface local do protótipo', icon: Monitor, ok: true }
  ];
  return (
    <article className="surface components-panel">
      <div className="section-heading"><div><span className="overline">ESTADO DO PROTÓTIPO</span><h2>Componentes</h2></div><span className="live-label"><i /> STATUS</span></div>
      <div className="component-list">{parts.map(({ name, detail, icon: Icon, ok }) => <div className="component-row" key={name}><div className="component-icon"><Icon size={18} /></div><div className="component-copy"><strong>{name}</strong><small>{detail}</small></div><StatusBadge online={ok} /></div>)}</div>
    </article>
  );
}
