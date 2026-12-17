import { useCallback, useEffect, useMemo, useState } from 'react';
import { createDashboardStream, getDashboard, postDeviceCommand } from '../services/api';

const EMPTY_STATE = { devices: [], readings: [], events: [], mqttConnected: false };

export function useDashboard() {
  const [data, setData] = useState(EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const [serverConnected, setServerConnected] = useState(false);
  const [error, setError] = useState('');
  const [commandState, setCommandState] = useState({ busy: false, message: '', type: 'neutral' });

  const refresh = useCallback(async () => {
    try {
      const snapshot = await getDashboard();
      setData({
        devices: snapshot.devices || [],
        readings: snapshot.readings || [],
        events: snapshot.events || [],
        mqttConnected: Boolean(snapshot.mqttConnected)
      });
      setError('');
      setServerConnected(true);
    } catch (err) {
      setError(err.message || 'Não foi possível carregar o painel.');
      setServerConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    refresh();
    const stream = createDashboardStream({
      onOpen: () => mounted && setServerConnected(true),
      onError: () => mounted && setServerConnected(false),
      onMessage: (message) => {
        if (!mounted) return;
        if (message.type === 'snapshot') {
          const p = message.payload || {};
          setData({ devices: p.devices || [], readings: p.readings || [], events: p.events || [], mqttConnected: Boolean(p.mqttConnected) });
          setLoading(false);
          setError('');
          return;
        }
        if (message.type === 'mqtt_status') {
          setData(current => ({ ...current, mqttConnected: Boolean(message.payload?.connected) }));
          return;
        }
        if (message.type === 'telemetry') {
          const t = message.payload;
          if (!t) return;
          setData(current => {
            const previous = current.devices.find(d => d.device_id === t.device_id);
            const updatedDevice = {
              ...(previous || { device_id: t.device_id }),
              last_seen: t.created_at,
              last_distance: t.distancia_cm,
              lid_open: t.tampa_aberta ? 1 : 0,
              wifi_rssi: t.wifi_rssi ?? null,
              points: t.pontos ?? previous?.points ?? 0
            };
            const devices = previous
              ? current.devices.map(d => d.device_id === t.device_id ? updatedDevice : d)
              : [...current.devices, updatedDevice];
            const reading = {
              device_id: t.device_id,
              distance_cm: t.distancia_cm,
              lid_open: t.tampa_aberta ? 1 : 0,
              wifi_rssi: t.wifi_rssi ?? null,
              pontos: t.pontos ?? 0,
              created_at: t.created_at
            };
            return { ...current, devices, readings: [reading, ...current.readings].slice(0, 30) };
          });
          return;
        }
        if (message.type === 'event') {
          setData(current => {
            const event = message.payload;
            const events = [event, ...current.events].slice(0, 30);
            let devices = current.devices;
            if (event?.event === 'ponto_registrado') {
              devices = current.devices.map(device => device.device_id === event.device_id
                ? { ...device, points: event.points ?? (Number(device.points || 0) + 1) }
                : device);
            }
            return { ...current, events, devices };
          });
        }
      }
    });

    return () => {
      mounted = false;
      stream.close();
    };
  }, [refresh]);

  const sendCommand = useCallback(async (deviceId, command) => {
    if (!deviceId) {
      setCommandState({ busy: false, message: 'Aguardando a primeira telemetria do ESP32.', type: 'error' });
      return false;
    }
    setCommandState({ busy: true, message: 'Enviando comando pelo MQTT...', type: 'loading' });
    try {
      await postDeviceCommand(deviceId, command);
      setCommandState({ busy: false, message: `Comando para ${command === 'open' ? 'abrir' : 'fechar'} a tampa enviado ao ESP32.`, type: 'success' });
      return true;
    } catch (err) {
      setCommandState({ busy: false, message: 'Não foi possível enviar o comando.', type: 'error' });
      return false;
    }
  }, []);

  return { ...data, loading, serverConnected, error, refresh, sendCommand, commandState };
}

export function useSelectedDevice(devices) {
  const [selectedId, setSelectedId] = useState('ESP32-001');
  const device = useMemo(
    () => devices.find(item => item.device_id === selectedId) || devices[0] || null,
    [devices, selectedId]
  );
  return { device, selectedId: device?.device_id || selectedId, setSelectedId };
}
