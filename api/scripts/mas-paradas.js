// Agrega 40 paradas de prueba a las rutas existentes (db/mas-paradas.sql). No borra nada y se puede repetir.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    await c.query(fs.readFileSync(path.join(__dirname, '..', 'db', 'mas-paradas.sql'), 'utf8'));
    const { rows } = await c.query('SELECT (SELECT COUNT(*) FROM paradas)::int AS paradas, (SELECT COUNT(*) FROM rutas)::int AS rutas');
    console.log(`✔ listo: ahora hay ${rows[0].paradas} paradas en ${rows[0].rutas} rutas`);
  } finally {
    await c.end();
  }
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
