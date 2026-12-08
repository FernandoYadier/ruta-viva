// Agrega más datos para pruebas SIN borrar nada:
//   1) 5 rutas y 12 paradas más (db/mas-datos.sql, se puede repetir sin duplicar)
//   2) 20 usuarios de prueba (prueba1@correo.com … prueba20@correo.com, contraseña: prueba1234)
//   3) N reportes aleatorios (por defecto 100; cada ejecución agrega N más)
// Uso:  npm run db:mas          (100 reportes)      npm run db:mas -- 400
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const N = Math.max(0, parseInt(process.argv[2], 10) || 100);
const TIPOS = ['congestion', 'retraso', 'unidad_no_paso', 'inseguridad', 'otro'];
const DESCRIPCIONES = [null, null, 'Tardó más de 20 minutos', 'Unidad muy llena', 'No pasó en el horario', 'Hay tráfico por obras', 'Parada sin techo ni luz'];
const ESTADOS = ['pendiente', 'pendiente', 'pendiente', 'en_revision', 'atendido'];
const al = (lista) => lista[Math.floor(Math.random() * lista.length)];

(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    await c.query(fs.readFileSync(path.join(__dirname, '..', 'db', 'mas-datos.sql'), 'utf8'));
    console.log('✔ rutas, paradas e itinerarios adicionales');

    const hash = await bcrypt.hash('prueba1234', 10);
    for (let i = 1; i <= 20; i++) {
      await c.query(
        `INSERT INTO usuarios (nombre, correo, contrasena_hash) VALUES ($1, $2, $3) ON CONFLICT (correo) DO NOTHING`,
        [`Usuario Prueba ${i}`, `prueba${i}@correo.com`, hash]
      );
    }
    console.log('✔ 20 usuarios de prueba (contraseña: prueba1234)');

    const usuarios = (await c.query(`SELECT id_usuario FROM usuarios WHERE correo LIKE 'prueba%@correo.com'`)).rows;
    const pares = (await c.query('SELECT id_ruta, id_parada FROM ruta_parada')).rows;
    for (let i = 0; i < N; i++) {
      const par = al(pares);
      await c.query(
        `INSERT INTO reportes (id_usuario, id_ruta, id_parada, tipo, descripcion, estado, fecha_hora)
         VALUES ($1, $2, $3, $4, $5, $6, now() - random() * interval '30 days')`,
        [al(usuarios).id_usuario, par.id_ruta, Math.random() < 0.6 ? par.id_parada : null, al(TIPOS), al(DESCRIPCIONES), al(ESTADOS)]
      );
    }
    console.log(`✔ ${N} reportes aleatorios`);
  } finally {
    await c.end();
  }
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
