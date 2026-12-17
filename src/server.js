require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { isMqttConnected } = require('./services/mqtt');
require('./services/mqtt');

const app = express();
app.disable('x-powered-by');
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mqtt: isMqttConnected() });
});

app.use('/api/devices', require('./routes/devices'));
app.use('/api/dashboard', require('./routes/dashboard'));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Rota não encontrada' });
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => console.log(`Servidor em http://localhost:${PORT}`));
