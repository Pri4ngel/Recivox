const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Erro HTTP ${response.status}`);
  return data;
}

export const getDashboard = () => request('/dashboard');

export const postDeviceCommand = (deviceId, command) => request(
  `/devices/${encodeURIComponent(deviceId)}/command`,
  { method: 'POST', body: JSON.stringify({ command }) }
);

export function createDashboardStream(handlers = {}) {
  const source = new EventSource(`${API_BASE}/dashboard/stream`);

  source.onopen = () => handlers.onOpen?.();
  source.onerror = () => handlers.onError?.();
  source.onmessage = (event) => {
    try {
      handlers.onMessage?.(JSON.parse(event.data));
    } catch (error) {
      console.warn('Mensagem SSE inválida ignorada:', error);
    }
  };

  return source;
}
