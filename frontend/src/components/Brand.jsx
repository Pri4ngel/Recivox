import { Recycle } from 'lucide-react';

export default function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? 'brand-compact' : ''}`}>
      <div className="brand-mark"><Recycle size={22} strokeWidth={2.3} /></div>
      <div className="brand-copy"><strong>Recivox</strong><span>Monitoramento inteligente</span></div>
    </div>
  );
}
