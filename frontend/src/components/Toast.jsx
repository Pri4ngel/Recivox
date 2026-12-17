import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [toast, onClose]);
  if (!toast) return null;
  const Icon = toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;
  return <div className={`toast toast-${toast.type || 'info'}`} role="status"><Icon size={18} /><span>{toast.message}</span><button onClick={onClose} aria-label="Fechar aviso">×</button></div>;
}
