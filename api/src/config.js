require('dotenv').config();

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  throw new Error('Faltan JWT_SECRET o DATABASE_URL en el archivo .env');
}

module.exports = {
  puerto: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpira: process.env.JWT_EXPIRES || '7d',
  corsOrigen: process.env.CORS_ORIGIN || '*',
};
