// Las pruebas usan una base de datos aparte (rutaviva_test) para no tocar los datos reales.
require('dotenv').config({ quiet: true });

const original = process.env.DATABASE_URL;
if (!original) throw new Error('Falta DATABASE_URL en el archivo .env');

const url = new URL(original);
const nombre = url.pathname.slice(1);
url.pathname = `/${nombre}_test`;

module.exports = { urlOriginal: original, urlPrueba: url.toString(), nombrePrueba: `${nombre}_test` };
