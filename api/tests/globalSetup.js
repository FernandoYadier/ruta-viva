// Crea (si no existe) la base de pruebas y la deja con el esquema y los datos de ejemplo.
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const { urlOriginal, urlPrueba, nombrePrueba } = require('./urlPrueba');

module.exports = async () => {
  const admin = new Client({ connectionString: urlOriginal });
  await admin.connect();
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [nombrePrueba]);
  if (!rowCount) await admin.query(`CREATE DATABASE "${nombrePrueba}"`);
  await admin.end();

  const cliente = new Client({ connectionString: urlPrueba });
  await cliente.connect();
  for (const archivo of ['schema.sql', 'seed.sql']) {
    await cliente.query(fs.readFileSync(path.join(__dirname, '..', 'db', archivo), 'utf8'));
  }
  await cliente.end();
};
