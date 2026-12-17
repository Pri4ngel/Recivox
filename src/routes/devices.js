const express = require('express');
const db = require('../db');
const { sendCommand } = require('../services/mqtt');
const router = express.Router();

router.get('/', (req,res) => res.json(db.prepare('SELECT * FROM devices ORDER BY device_id').all()));
router.get('/:deviceId/readings', (req,res) => {
  const rows = db.prepare('SELECT * FROM readings WHERE device_id=? ORDER BY id DESC LIMIT 100').all(req.params.deviceId);
  res.json(rows);
});
router.get('/:deviceId/events', (req,res) => {
  const rows = db.prepare('SELECT * FROM events WHERE device_id=? ORDER BY id DESC LIMIT 100').all(req.params.deviceId);
  res.json(rows);
});
router.post('/:deviceId/command', async (req,res) => {
  const command = req.body?.command;
  if (!['open','close'].includes(command)) return res.status(400).json({error:'Comando deve ser open ou close'});
  try { await sendCommand(req.params.deviceId, command); res.json({ok:true, deviceId:req.params.deviceId, command}); }
  catch (err) { res.status(500).json({error:err.message}); }
});
module.exports = router;
