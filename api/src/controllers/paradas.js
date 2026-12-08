const paradas = require('../models/paradas');
const { asincrono } = require('../utils/errores');
const { decimal, entero } = require('../utils/validar');

exports.cercanas = asincrono(async (req, res) => {
  const lat = decimal(req.query.lat, 'lat', -90, 90);
  const lng = decimal(req.query.lng, 'lng', -180, 180);
  const radio = entero(req.query.radio ?? 800, 'radio', { min: 50, max: 5000 });
  const limite = entero(req.query.limite ?? 30, 'limite', { min: 1, max: 100 });
  res.json({ datos: await paradas.cercanas({ lat, lng, radio, limite }) });
});
