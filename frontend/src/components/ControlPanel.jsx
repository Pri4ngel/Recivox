import { ArrowDownToLine, ArrowUpFromLine, LockKeyhole } from 'lucide-react';

export default function ControlPanel({ onCommand, busy, commandState }) {
  return (
    <article className="surface control-panel">
      <div className="section-heading"><div><span className="overline">CONTROLE REMOTO</span><h2>Comandar tampa</h2></div><span className="protocol-tag"><LockKeyhole size={12} /> MQTT</span></div>
      <p>Envie um comando ao ESP32 por meio do broker MQTT para controlar a tampa do protótipo.</p>
      <div className="control-buttons">
        <button className="command-button open" onClick={() => onCommand('open')} disabled={busy}><ArrowUpFromLine size={18} /><span>Abrir tampa</span></button>
        <button className="command-button close" onClick={() => onCommand('close')} disabled={busy}><ArrowDownToLine size={18} /><span>Fechar tampa</span></button>
      </div>
      <div className={`command-feedback ${commandState.type}`}><i />{commandState.message || 'Nenhum comando enviado nesta sessão.'}</div>
    </article>
  );
}
