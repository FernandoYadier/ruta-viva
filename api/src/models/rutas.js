const db = require('../db');

exports.listar = async ({ limit, offset }) => {
  const { rows } = await db.query(
    `SELECT r.id_ruta, r.clave, r.nombre, r.descripcion, r.color,
            (SELECT COUNT(*)::int FROM ruta_parada rp WHERE rp.id_ruta = r.id_ruta) AS num_paradas,
            COUNT(*) OVER()::int AS total
       FROM rutas r WHERE r.activa
      ORDER BY length(r.clave), r.clave LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  return { datos: rows.map(({ total, ...r }) => r), total: rows[0]?.total ?? 0 };
};

exports.detalle = async (id) => {
  const { rows } = await db.query(
    `SELECT id_ruta, clave, nombre, descripcion, color FROM rutas WHERE id_ruta = $1 AND activa`,
    [id]
  );
  if (!rows[0]) return null;
  const paradas = await db.query(
    `SELECT p.id_parada, p.nombre, p.referencia, p.latitud, p.longitud, rp.orden
       FROM ruta_parada rp JOIN paradas p ON p.id_parada = rp.id_parada
      WHERE rp.id_ruta = $1 ORDER BY rp.orden`,
    [id]
  );
  return { ...rows[0], paradas: paradas.rows };
};
