import { Activity, Award, Database, RadioTower } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import DeviceHero from '../components/DeviceHero';
import DistanceGauge from '../components/DistanceGauge';
import ComponentStatus from '../components/ComponentStatus';
import ControlPanel from '../components/ControlPanel';
import ReadingsChart from '../components/ReadingsChart';

export default function Overview({ device, online, readings, events, formatDate, onCommand, commandState }) {
  return (
    <>
      <div className="page-heading"><div><span className="page-eyebrow">CENTRAL DE OPERAÇÕES</span><h1>Visão geral</h1><p>Acompanhe o dispositivo, os sensores e a atividade do seu protótipo.</p></div><div className={`system-chip ${online ? 'online' : ''}`}><i />{online ? 'Sistema operacional' : 'Aguardando dispositivo'}</div></div>
      <div className="overview-top-grid"><DeviceHero device={device} online={online} formatDate={formatDate} /><DistanceGauge distance={device?.last_distance} /></div>
      <div className="metrics-grid">
        <MetricCard icon={Activity} label="Conectividade Wi-Fi" value={device?.wifi_rssi == null ? '--' : `${device.wifi_rssi} dBm`} helper={online ? 'ESP32 enviando telemetria' : 'Sem pacote recente'} tone="green" />
        <MetricCard icon={Award} label="Pontos acumulados" value={Number(device?.points || 0)} helper="Pontuação registrada pelo protótipo" tone="gold" />
        <MetricCard icon={Database} label="Leituras armazenadas" value={readings.length} helper="Últimas leituras recebidas" tone="blue" />
        <MetricCard icon={RadioTower} label="Eventos registrados" value={events.length} helper="Atividade publicada via MQTT" tone="violet" />
      </div>
      <div className="content-grid">
        <ComponentStatus device={device} online={online} />
        <ControlPanel onCommand={onCommand} busy={commandState.busy} commandState={commandState} />
      </div>
      <ReadingsChart readings={readings} />
    </>
  );
}
