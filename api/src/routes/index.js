const { Router } = require('express');
const { requiereAuth, requiereRol } = require('../middlewares/auth');
const auth = require('../controllers/auth');
const rutas = require('../controllers/rutas');
const paradas = require('../controllers/paradas');
const itinerarios = require('../controllers/itinerarios');
const reportes = require('../controllers/reportes');

const r = Router();
const admin = [requiereAuth, requiereRol('admin')];

r.get('/salud', (_req, res) => res.json({ ok: true }));

r.post('/auth/registro', auth.registro);
r.post('/auth/login', auth.login);

r.get('/rutas', rutas.listar);
r.get('/rutas/:id', rutas.detalle);
r.get('/paradas/cercanas', paradas.cercanas);
r.get('/itinerarios', itinerarios.porRuta);

r.post('/reportes', requiereAuth, reportes.crear);
r.get('/reportes', ...admin, reportes.listar);
r.patch('/reportes/:id', ...admin, reportes.actualizarEstado);

module.exports = r;
