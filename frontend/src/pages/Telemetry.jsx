import { Activity, Clock3, Wifi, Award, Trash2 } from 'lucide-react';

function formatDate(value) {
  if (!value) return '--';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium' });
}

export default function Telemetry({ readings, device }) {
  const last = readings[0];
  const stats = [
    { label: 'Última distância', value: last?.distance_cm == null ? '--' : `${Number(last.distance_cm).toFixed(1)} cm`, icon: Activity },
    { label: 'Estado da tampa', value: last ? (last.lid_open ? 'Aberta' : 'Fechada') : '--', icon: Trash2 },
    { label: 'Sinal Wi-Fi', value: last?.wifi_rssi == null ? '--' : `${last.wifi_rssi} dBm`, icon: Wifi },
    { label: 'Pontuação', value: last?.pontos ?? device?.points ?? 0, icon: Award },
    { label: 'Última atualização', value: last ? formatDate(last.created_at) : '--', icon: Clock3 }
  ];
  return (
    <>
      <div className="page-heading"><div><span className="page-eyebrow">DADOS RECEBIDOS VIA MQTT</span><h1>Telemetria</h1><p>Histórico das leituras enviadas pelo ESP32.</p></div><span className="count-chip">{readings.length} {readings.length === 1 ? 'registro' : 'registros'}</span></div>
      <div className="telemetry-stats">{stats.map(({ label, value, icon: Icon }) => <article className="surface telemetry-stat" key={label}><div className="stat-icon"><Icon size={17} /></div><span>{label}</span><strong>{value}</strong></article>)}</div>
      <article className="surface table-panel"><div className="section-heading table-heading"><div><span className="overline">HISTÓRICO DO DISPOSITIVO</span><h2>Últimas leituras</h2></div><span className="live-label"><i /> ATUALIZAÇÃO AUTOMÁTICA</span></div>
        <div className="table-wrap"><table><thead><tr><th>Horário</th><th>Dispositivo</th><th>Distância</th><th>Tampa</th><th>Pontos</th><th>Wi-Fi</th></tr></thead><tbody>
          {readings.length ? readings.map((row, index) => <tr key={`${row.created_at}-${index}`}><td>{formatDate(row.created_at)}</td><td><strong className="table-device">{row.device_id}</strong></td><td><span className="distance-value">{Number(row.distance_cm).toFixed(1)} cm</span></td><td><span className={`lid-tag ${row.lid_open ? 'open' : 'closed'}`}>{row.lid_open ? 'Aberta' : 'Fechada'}</span></td><td>{row.pontos ?? 0}</td><td>{row.wifi_rssi == null ? '--' : `${row.wifi_rssi} dBm`}</td></tr>) : <tr><td colSpan="6" className="empty-cell"><Activity size={25} /><strong>Nenhuma leitura recebida</strong><span>Quando o ESP32 publicar telemetria, os registros aparecerão aqui.</span></td></tr>}
        </tbody></table></div>
      </article>
    </>
  );
}
