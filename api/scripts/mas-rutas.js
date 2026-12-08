// Agrega 35 rutas de prueba (R11 a R45) con sus paradas (db/mas-rutas.sql). No borra nada y se puede repetir.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    await c.query(fs.readFileSync(path.join(__dirname, '..', 'db', 'mas-rutas.sql'), 'utf8'));
    const { rows } = await c.query('SELECT (SELECT COUNT(*) FROM paradas)::int AS paradas, (SELECT COUNT(*) FROM rutas)::int AS rutas');
    console.log(`✔ listo: ahora hay ${rows[0].rutas} rutas y ${rows[0].paradas} paradas`);
  } finally {
    await c.end();
  }
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
