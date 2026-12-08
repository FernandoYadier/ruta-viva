const app = require('./app');
const config = require('./config');

app.listen(config.puerto, '0.0.0.0', () => {
  console.log(`RutaViva API en http://localhost:${config.puerto}/api`);
});
