const Database = require('better-sqlite3');
const path = require('path');

const fs = require('fs');
const databaseDir = path.join(__dirname, '..', 'database');
fs.mkdirSync(databaseDir, { recursive: true });
const db = new Database(path.join(databaseDir, 'iot.db'));

db.exec(`
CREATE TABLE IF NOT EXISTS devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT UNIQUE NOT NULL,
  last_seen TEXT,
  last_distance REAL,
  lid_open INTEGER DEFAULT 0,
  wifi_rssi INTEGER,
  points INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  distance_cm REAL NOT NULL,
  lid_open INTEGER NOT NULL,
  wifi_rssi INTEGER,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_id TEXT NOT NULL,
  event TEXT NOT NULL,
  points INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
`);

module.exports = db;


function ensureColumn(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some(c => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

ensureColumn('devices', 'points', 'INTEGER DEFAULT 0');
ensureColumn('events', 'points', 'INTEGER DEFAULT 0');
