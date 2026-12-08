const reportes = require('../models/reportes');
const { HttpError, asincrono } = require('../utils/errores');
const { texto, entero, opcion, paginacion } = require('../utils/validar');

const TIPOS = ['congestion', 'retraso', 'unidad_no_paso', 'inseguridad', 'otro'];
const ESTADOS = ['pendiente', 'en_revision', 'atendido'];

exports.crear = asincrono(async (req, res) => {
  const reporte = await reportes.crear({
    idUsuario: req.usuario.id,
    idRuta: entero(req.body.id_ruta, 'id_ruta'),
    idParada: entero(req.body.id_parada, 'id_parada', { opcional: true }),
    tipo: opcion(req.body.tipo, 'tipo', TIPOS),
    descripcion: texto(req.body.descripcion, 'descripcion', { max: 280, opcional: true }),
  });
  res.status(201).json(reporte);
});

exports.listar = asincrono(async (req, res) => {
  const { estado, tipo, ruta } = req.query;
  res.json(
    await reportes.listar({
      estado: estado ? opcion(estado, 'estado', ESTADOS) : null,
      tipo: tipo ? opcion(tipo, 'tipo', TIPOS) : null,
      ruta: ruta ? entero(ruta, 'ruta') : null,
      ...paginacion(req.query),
    })
  );
});

exports.actualizarEstado = asincrono(async (req, res) => {
  const reporte = await reportes.actualizarEstado(
    entero(req.params.id, 'id'),
    opcion(req.body.estado, 'estado', ESTADOS)
  );
  if (!reporte) throw new HttpError(404, 'El reporte no existe');
  res.json(reporte);
});
