// Recrea el esquema, carga los datos de ejemplo y crea el usuario administrador.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

(async () => {
  const cliente = new Client({ connectionString: process.env.DATABASE_URL });
  await cliente.connect();
  try {
    for (const archivo of ['schema.sql', 'seed.sql']) {
      await cliente.query(fs.readFileSync(path.join(__dirname, '..', 'db', archivo), 'utf8'));
      console.log(`✔ ${archivo}`);
    }
    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await cliente.query(
        `INSERT INTO usuarios (nombre, correo, contrasena_hash, rol) VALUES ('Administrador', $1, $2, 'admin')`,
        [ADMIN_EMAIL.toLowerCase(), hash]
      );
      console.log(`✔ administrador: ${ADMIN_EMAIL}`);
    }
  } finally {
    await cliente.end();
  }
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
