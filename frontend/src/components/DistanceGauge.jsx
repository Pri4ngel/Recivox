export default function DistanceGauge({ distance }) {
  const valid = distance !== null && distance !== undefined && Number.isFinite(Number(distance)) && Number(distance) < 999;
  const value = valid ? Number(distance) : null;
  const percent = valid ? Math.max(0, Math.min(value / 100, 1)) * 100 : 0;
  return (
    <article className="surface distance-panel">
      <div className="section-heading"><div><span className="overline">SENSOR ULTRASSÔNICO</span><h2>Distância detectada</h2></div><span className="live-label"><i /> AO VIVO</span></div>
      <div className="gauge-content">
        <div className="gauge" style={{ '--gauge-progress': `${percent}%` }}><div className="gauge-inner"><strong>{valid ? value.toFixed(1) : '--'}</strong><span>centímetros</span></div></div>
        <div className="gauge-info"><span className="sensor-name">HC-SR04</span><p>Leitura ultrassônica recebida pelo dispositivo.</p><div className="thresholds"><div><i className="threshold-open" />Abre até <b>30 cm</b></div><div><i className="threshold-close" />Fecha a partir de <b>35 cm</b></div></div></div>
      </div>
    </article>
  );
}
