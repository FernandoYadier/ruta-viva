const itinerarios = require('../models/itinerarios');
const { asincrono } = require('../utils/errores');
const { entero } = require('../utils/validar');

exports.porRuta = asincrono(async (req, res) => {
  res.json({ datos: await itinerarios.porRuta(entero(req.query.ruta, 'ruta')) });
});
