const db = require('../db');

const COLUMNAS = 'id_usuario, nombre, correo, rol';

exports.crear = async ({ nombre, correo, hash }) => {
  const { rows } = await db.query(
    `INSERT INTO usuarios (nombre, correo, contrasena_hash) VALUES ($1, $2, $3) RETURNING ${COLUMNAS}`,
    [nombre, correo, hash]
  );
  return rows[0];
};

exports.porCorreo = async (correo) => {
  const { rows } = await db.query(`SELECT ${COLUMNAS}, contrasena_hash FROM usuarios WHERE correo = $1`, [correo]);
  return rows[0];
};
