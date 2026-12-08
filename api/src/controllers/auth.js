const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpira } = require('../config');
const usuarios = require('../models/usuarios');
const { HttpError, asincrono } = require('../utils/errores');
const { texto, correo } = require('../utils/validar');

const firmar = (u) => jwt.sign({ rol: u.rol }, jwtSecret, { subject: String(u.id_usuario), expiresIn: jwtExpira });
const publico = ({ id_usuario, nombre, correo: c, rol }) => ({ id_usuario, nombre, correo: c, rol });

exports.registro = asincrono(async (req, res) => {
  const nombre = texto(req.body.nombre, 'nombre', { min: 2, max: 80 });
  const email = correo(req.body.correo);
  // bcrypt solo considera los primeros 72 bytes de la contraseña
  const contrasena = texto(req.body.contrasena, 'contrasena', { min: 8, max: 72 });

  if (await usuarios.porCorreo(email)) throw new HttpError(409, 'Ese correo ya está registrado');
  const hash = await bcrypt.hash(contrasena, 10);
  const usuario = await usuarios.crear({ nombre, correo: email, hash });
  res.status(201).json({ token: firmar(usuario), usuario: publico(usuario) });
});

exports.login = asincrono(async (req, res) => {
  const email = correo(req.body.correo);
  const contrasena = texto(req.body.contrasena, 'contrasena', { max: 72 });

  const usuario = await usuarios.porCorreo(email);
  const valida = usuario && (await bcrypt.compare(contrasena, usuario.contrasena_hash));
  if (!valida) throw new HttpError(401, 'Correo o contraseña incorrectos');
  res.json({ token: firmar(usuario), usuario: publico(usuario) });
});
