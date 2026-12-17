function buildPoints(rows) {
  const valid = [...rows].reverse().filter(row => Number.isFinite(Number(row.distance_cm)) && Number(row.distance_cm) < 999).slice(-18);
  if (!valid.length) return { points: '', values: [] };
  const max = Math.max(50, ...valid.map(row => Number(row.distance_cm)));
  const coords = valid.map((row, index) => ({
    x: valid.length === 1 ? 50 : 8 + index * (84 / (valid.length - 1)),
    y: 88 - (Number(row.distance_cm) / max) * 72,
    value: Number(row.distance_cm)
  }));
  return { points: coords.map(point => `${point.x},${point.y}`).join(' '), values: coords };
}

export default function ReadingsChart({ readings }) {
  const { points, values } = buildPoints(readings);
  const latest = values.length ? values[values.length - 1].value : null;
  return (
    <article className="surface chart-panel">
      <div className="section-heading"><div><span className="overline">ACOMPANHAMENTO</span><h2>Leituras de distância</h2></div><span className="chart-unit">Centímetros (cm)</span></div>
      <div className="chart-area">
        <div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
        <svg className="line-chart" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Gráfico das últimas leituras de distância">
          {[16, 34, 52, 70, 88].map(y => <line key={y} x1="0" x2="100" y1={y} y2={y} className="chart-grid-line" />)}
          {points && <><polyline points={`8,88 ${points} 92,88`} className="chart-area-fill" /><polyline points={points} className="chart-line" />{values.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="1.4" className="chart-point" />)}</>}
        </svg>
        {!points && <div className="chart-empty">As leituras aparecerão aqui quando o ESP32 enviar dados.</div>}
      </div>
      <div className="chart-footer"><span><i /> Últimas {values.length} leituras recebidas</span><strong>{latest === null ? '--' : `${latest.toFixed(1)} cm`}</strong></div>
    </article>
  );
}
