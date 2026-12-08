const { HttpError } = require('./errores');

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor, campo, { min = 1, max = 255, opcional = false } = {}) {
  if (valor === undefined || valor === null || valor === '') {
    if (opcional) return null;
    throw new HttpError(400, `El campo "${campo}" es obligatorio`);
  }
  if (typeof valor !== 'string') throw new HttpError(400, `El campo "${campo}" debe ser texto`);
  const limpio = valor.trim();
  if (limpio.length < min || limpio.length > max) {
    throw new HttpError(400, `El campo "${campo}" debe tener entre ${min} y ${max} caracteres`);
  }
  return limpio;
}

function correo(valor) {
  const c = texto(valor, 'correo', { max: 120 }).toLowerCase();
  if (!REGEX_CORREO.test(c)) throw new HttpError(400, 'El correo no tiene un formato válido');
  return c;
}

function entero(valor, campo, { min = 1, max = 2147483647, opcional = false } = {}) {
  if (valor === undefined || valor === null || valor === '') {
    if (opcional) return null;
    throw new HttpError(400, `El campo "${campo}" es obligatorio`);
  }
  const n = Number(valor);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new HttpError(400, `El campo "${campo}" no es válido`);
  }
  return n;
}

function decimal(valor, campo, min, max) {
  const n = Number(valor);
  if (valor === undefined || valor === '' || !Number.isFinite(n) || n < min || n > max) {
    throw new HttpError(400, `El campo "${campo}" debe ser un número entre ${min} y ${max}`);
  }
  return n;
}

function opcion(valor, campo, permitidos) {
  if (!permitidos.includes(valor)) {
    throw new HttpError(400, `El campo "${campo}" debe ser uno de: ${permitidos.join(', ')}`);
  }
  return valor;
}

// Paginación: ?limit= (máx. 100) y ?offset=
function paginacion(query) {
  return {
    limit: entero(query.limit ?? 50, 'limit', { min: 1, max: 100 }),
    offset: entero(query.offset ?? 0, 'offset', { min: 0 }),
  };
}

module.exports = { texto, correo, entero, decimal, opcion, paginacion };
