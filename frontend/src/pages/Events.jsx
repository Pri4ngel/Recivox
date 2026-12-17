import { RadioTower, CircleDot, Award, Trash2, Wifi } from 'lucide-react';

const EVENT_LABELS = {
  tampa_aberta: 'Tampa aberta',
  tampa_fechada: 'Tampa fechada',
  mqtt_conectado: 'MQTT conectado',
  ponto_registrado: 'Ponto registrado'
};

function eventPresentation(event) {
  if (event === 'ponto_registrado') return { icon: Award, tone: 'gold' };
  if (event === 'tampa_aberta' || event === 'tampa_fechada') return { icon: Trash2, tone: 'green' };
  if (event === 'mqtt_conectado') return { icon: Wifi, tone: 'blue' };
  return { icon: CircleDot, tone: 'violet' };
}

function formatDate(value) {
  if (!value) return '--';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium' });
}

export default function Events({ events }) {
  const latest = events[0];
  return (
    <>
      <div className="page-heading"><div><span className="page-eyebrow">ATIVIDADE DO DISPOSITIVO</span><h1>Eventos</h1><p>Acompanhe os acontecimentos publicados pelo ESP32 via MQTT.</p></div><span className="count-chip">{events.length} {events.length === 1 ? 'evento' : 'eventos'}</span></div>
      <section className="latest-event-banner"><div className="latest-event-icon"><RadioTower size={23} /></div><div><span className="overline">ÚLTIMO EVENTO RECEBIDO</span><strong>{latest ? (EVENT_LABELS[latest.event] || latest.event) : 'Nenhum evento recebido'}</strong><small>{latest ? `${latest.device_id} · ${formatDate(latest.created_at)}` : 'Aguardando atividade do dispositivo'}</small></div><div className="latest-event-decoration"><RadioTower size={72} /></div></section>
      <article className="surface event-panel"><div className="section-heading"><div><span className="overline">REGISTRO DE ATIVIDADE</span><h2>Linha do tempo</h2></div><span className="live-label"><i /> MQTT</span></div>
        <div className="event-timeline">{events.length ? events.map((event, index) => {
          const presentation = eventPresentation(event.event);
          const Icon = presentation.icon;
          return <div className="event-row" key={`${event.created_at}-${index}`}><div className={`event-icon ${presentation.tone}`}><Icon size={17} /></div><div className="event-description"><strong>{EVENT_LABELS[event.event] || event.event}</strong><span>{event.device_id} · Recebido via MQTT</span>{event.points != null && event.event === 'ponto_registrado' && <small>Pontuação registrada: {event.points}</small>}</div><time>{formatDate(event.created_at)}</time></div>;
        }) : <div className="empty-cell"><RadioTower size={25} /><strong>Nenhum evento registrado</strong><span>Os eventos recebidos do dispositivo serão exibidos nesta linha do tempo.</span></div>}</div>
      </article>
    </>
  );
}
