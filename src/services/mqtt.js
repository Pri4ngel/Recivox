const mqtt = require('mqtt');
const db = require('../db');
const { telemetrySchema, eventSchema } = require('../validators');

const MQTT_URL = process.env.MQTT_URL || 'mqtt://broker.hivemq.com:1883';
const TELEMETRY_TOPIC = process.env.MQTT_TOPIC || 'recivox/+/telemetry';
const EVENT_TOPIC = process.env.MQTT_EVENT_TOPIC || 'recivox/+/event';
const COMMAND_BASE = process.env.MQTT_COMMAND_BASE || 'recivox';

const client = mqtt.connect(MQTT_URL, {
  reconnectPeriod: 2000,
  connectTimeout: 10000,
  keepalive: 30,
  clean: true
});

let mqttConnected = false;
const listeners = new Set();

function notify(type, payload) {
  const message = JSON.stringify({ type, payload, at: new Date().toISOString() });
  for (const response of listeners) {
    try { response.write(`data: ${message}\n\n`); } catch { listeners.delete(response); }
  }
}

function addStreamClient(response) {
  listeners.add(response);
  response.on('close', () => listeners.delete(response));
}

client.on('connect', () => {
  mqttConnected = true;
  console.log('MQTT conectado:', MQTT_URL);
  client.subscribe([TELEMETRY_TOPIC, EVENT_TOPIC], { qos: 0 }, (err) => {
    if (err) console.error('Erro ao assinar MQTT:', err.message);
    else console.log('MQTT inscrito em:', TELEMETRY_TOPIC, EVENT_TOPIC);
  });
  notify('mqtt_status', { connected: true });
});

client.on('reconnect', () => {
  mqttConnected = false;
  console.log('Reconectando MQTT...');
  notify('mqtt_status', { connected: false });
});

client.on('offline', () => {
  mqttConnected = false;
  notify('mqtt_status', { connected: false });
});

client.on('close', () => {
  mqttConnected = false;
  notify('mqtt_status', { connected: false });
});

client.on('error', (err) => console.error('MQTT erro:', err.message));

client.on('message', (topic, message) => {
  let data;
  try {
    data = JSON.parse(message.toString());
  } catch {
    console.error('Payload MQTT inválido:', message.toString());
    return;
  }

  const now = new Date().toISOString();

  if (topic.endsWith('/telemetry')) {
    const result = telemetrySchema.safeParse(data);
    if (!result.success) {
      console.error('Telemetry inválida:', result.error.flatten());
      return;
    }

    const value = result.data;
    const existing = db.prepare('SELECT points FROM devices WHERE device_id=?').get(value.device_id);
    const serverPoints = existing?.points ?? 0;
    const devicePoints = value.pontos ?? 0;
    const totalPoints = Math.max(serverPoints, devicePoints);

    db.prepare(`INSERT INTO readings(device_id,distance_cm,lid_open,wifi_rssi,created_at) VALUES(?,?,?,?,?)`)
      .run(value.device_id, value.distancia_cm, value.tampa_aberta ? 1 : 0, value.wifi_rssi ?? null, now);

    db.prepare(`INSERT INTO devices(device_id,last_seen,last_distance,lid_open,wifi_rssi,points)
      VALUES(?,?,?,?,?,?)
      ON CONFLICT(device_id) DO UPDATE SET
        last_seen=excluded.last_seen,
        last_distance=excluded.last_distance,
        lid_open=excluded.lid_open,
        wifi_rssi=excluded.wifi_rssi,
        points=excluded.points`)
      .run(value.device_id, now, value.distancia_cm, value.tampa_aberta ? 1 : 0, value.wifi_rssi ?? null, totalPoints);

    if (devicePoints < serverPoints) {
      publishPointsSync(value.device_id, serverPoints);
    }

    notify('telemetry', { ...value, pontos: totalPoints, created_at: now });
  }

  if (topic.endsWith('/event')) {
    const result = eventSchema.safeParse(data);
    if (!result.success) {
      console.error('Evento inválido:', result.error.flatten());
      return;
    }

    const value = result.data;
    const eventPoints = value.pontos ?? db.prepare('SELECT points FROM devices WHERE device_id=?').get(value.device_id)?.points ?? 0;

    db.prepare(`INSERT INTO events(device_id,event,points,created_at) VALUES(?,?,?,?)`)
      .run(value.device_id, value.event, eventPoints, now);

    if (value.event === 'ponto_registrado') {
      db.prepare('UPDATE devices SET points = MAX(points, ?) WHERE device_id=?').run(eventPoints, value.device_id);
    }

    notify('event', { ...value, pontos: eventPoints, created_at: now });
  }
});

function publishPointsSync(deviceId, points) {
  if (!mqttConnected || !client.connected) return;
  const topic = `${COMMAND_BASE}/${deviceId}/command`;
  client.publish(topic, JSON.stringify({ command: 'sync_points', pontos: points }), { qos: 1 }, (err) => {
    if (err) console.error('Erro ao sincronizar pontos:', err.message);
  });
}

function sendCommand(deviceId, command) {
  if (!mqttConnected || !client.connected) {
    return Promise.reject(new Error('MQTT não está conectado ao broker.'));
  }

  const topic = `${COMMAND_BASE}/${deviceId}/command`;
  return new Promise((resolve, reject) => {
    client.publish(topic, JSON.stringify({ command }), { qos: 1 }, err => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function isMqttConnected() {
  return mqttConnected && client.connected;
}

module.exports = { client, sendCommand, isMqttConnected, addStreamClient };
