// Se ejecuta antes de cada archivo de pruebas: apunta la API a la base de pruebas.
const { urlPrueba } = require('./urlPrueba');

process.env.DATABASE_URL = urlPrueba;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'secreto-solo-para-pruebas';
