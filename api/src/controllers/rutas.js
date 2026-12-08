const rutas = require('../models/rutas');
const { HttpError, asincrono } = require('../utils/errores');
const { entero, paginacion } = require('../utils/validar');

exports.listar = asincrono(async (req, res) => {
  res.json(await rutas.listar(paginacion(req.query)));
});

exports.detalle = asincrono(async (req, res) => {
  const ruta = await rutas.detalle(entero(req.params.id, 'id'));
  if (!ruta) throw new HttpError(404, 'La ruta no existe');
  res.json(ruta);
});
