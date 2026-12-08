const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');
const { HttpError } = require('../utils/errores');

// 401 si falta o es inválido el token Bearer.
function requiereAuth(req, _res, next) {
  const [esquema, token] = (req.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token) return next(new HttpError(401, 'Inicia sesión para continuar'));
  try {
    const { sub, rol } = jwt.verify(token, jwtSecret);
    req.usuario = { id: Number(sub), rol };
    next();
  } catch {
    next(new HttpError(401, 'Tu sesión expiró o no es válida. Inicia sesión de nuevo'));
  }
}

// 403 si el rol no tiene permiso (se usa después de requiereAuth).
const requiereRol = (rol) => (req, _res, next) =>
  req.usuario?.rol === rol ? next() : next(new HttpError(403, 'No tienes permiso para esta acción'));

module.exports = { requiereAuth, requiereRol };
