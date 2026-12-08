const { HttpError } = require('../utils/errores');

const noEncontrada = (_req, _res, next) => next(new HttpError(404, 'Recurso no encontrado'));

// eslint-disable-next-line no-unused-vars
function manejarErrores(err, _req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' });
  if (err.code === '23503') return res.status(400).json({ error: 'La ruta o la parada indicada no existe, o la parada no pertenece a esa ruta' });
  if (err.code === '22P02') return res.status(400).json({ error: 'Algún valor enviado no tiene el formato correcto' });
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = { noEncontrada, manejarErrores };
