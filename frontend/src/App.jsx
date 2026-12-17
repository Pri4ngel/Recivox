import { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Toast from './components/Toast';
import { useDashboard, useSelectedDevice } from './hooks/useDashboard';
import Overview from './pages/Overview';
import Telemetry from './pages/Telemetry';
import Events from './pages/Events';

const PAGES = ['overview', 'telemetry', 'events'];

function formatDate(value) {
  if (!value) return '--';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium' });
}

function isDeviceOnline(device) {
  if (!device?.last_seen) return false;
  const age = Date.now() - new Date(device.last_seen).getTime();
  return age >= 0 && age < 4000;
}

export default function App() {
  const dashboard = useDashboard();
  const { device, setSelectedId } = useSelectedDevice(dashboard.devices);
  const [page, setPage] = useState(() => PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const online = isDeviceOnline(device);
  const deviceId = device?.device_id || 'ESP32-001';

  const navigate = useCallback((nextPage) => {
    if (!PAGES.includes(nextPage)) return;
    setPage(nextPage);
    setMenuOpen(false);
    history.replaceState(null, '', `#${nextPage}`);
  }, []);

  useEffect(() => {
    const handleHash = () => {
      const next = location.hash.slice(1);
      if (PAGES.includes(next)) setPage(next);
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    if (!dashboard.error) return;
    setToast({ message: 'Não foi possível atualizar os dados do servidor.', type: 'error' });
  }, [dashboard.error]);

  const handleCommand = useCallback(async (command) => {
    const ok = await dashboard.sendCommand(device?.device_id, command);
    setToast({ message: ok ? `Comando de ${command === 'open' ? 'abertura' : 'fechamento'} enviado.` : 'Falha ao enviar o comando. Verifique a conexão.', type: ok ? 'success' : 'error' });
  }, [dashboard, device]);

  const pageTitle = useMemo(() => ({ overview: 'Visão geral', telemetry: 'Telemetria', events: 'Eventos' }[page]), [page]);

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-overlay" onClick={() => setMenuOpen(false)} aria-label="Fechar menu" />}
      <div className={menuOpen ? 'sidebar-wrap open' : 'sidebar-wrap'}><Sidebar page={page} onNavigate={navigate} mqttConnected={dashboard.mqttConnected} /></div>
      <main className="main-content">
        <Header deviceId={deviceId} online={online} onRefresh={dashboard.refresh} onMenu={() => setMenuOpen(true)} refreshing={dashboard.loading} />
        <div className="page-container">
          {dashboard.loading && !dashboard.devices.length && <div className="loading-banner"><span className="loading-spinner" />Conectando ao servidor e carregando dados...</div>}
          {!dashboard.serverConnected && !dashboard.loading && <div className="connection-warning">Não foi possível estabelecer conexão com o servidor. O painel tentará se reconectar automaticamente.</div>}
          {page === 'overview' && <Overview device={device} online={online} readings={dashboard.readings} events={dashboard.events} formatDate={formatDate} onCommand={handleCommand} commandState={dashboard.commandState} />}
          {page === 'telemetry' && <Telemetry readings={dashboard.readings} device={device} />}
          {page === 'events' && <Events events={dashboard.events} />}
          <footer className="app-footer"><span>ESP32 · HC-SR04 · Servo SG90 · LCD 16x2</span><span>Recivox <b>·</b> {pageTitle}</span></footer>
        </div>
      </main>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
