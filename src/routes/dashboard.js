const express = require('express');
const db = require('../db');
const { addStreamClient, isMqttConnected } = require('../services/mqtt');

const router = express.Router();

function snapshot() {
  return {
    mqttConnected: isMqttConnected(),
    devices: db.prepare('SELECT * FROM devices ORDER BY device_id').all(),
    readings: db.prepare('SELECT * FROM readings ORDER BY id DESC LIMIT 30').all(),
    events: db.prepare('SELECT * FROM events ORDER BY id DESC LIMIT 30').all()
  };
}

router.get('/', (req, res) => res.json(snapshot()));

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  res.write(`data: ${JSON.stringify({ type: 'snapshot', payload: snapshot() })}\n\n`);
  addStreamClient(res);

  const heartbeat = setInterval(() => {
    try { res.write(': heartbeat\n\n'); } catch { clearInterval(heartbeat); }
  }, 15000);

  req.on('close', () => clearInterval(heartbeat));
});

module.exports = router;
