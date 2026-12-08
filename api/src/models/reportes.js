const db = require('../db');

exports.crear = async ({ idUsuario, idRuta, idParada, tipo, descripcion }) => {
  const { rows } = await db.query(
    `INSERT INTO reportes (id_usuario, id_ruta, id_parada, tipo, descripcion)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id_reporte, id_ruta, id_parada, tipo, descripcion, estado, fecha_hora`,
    [idUsuario, idRuta, idParada, tipo, descripcion]
  );
  return rows[0];
};

exports.listar = async ({ estado, ruta, tipo, limit, offset }) => {
  const filtros = [];
  const valores = [];
  const agregar = (sql, v) => { valores.push(v); filtros.push(sql.replace('?', `$${valores.length}`)); };
  if (estado) agregar('r.estado = ?', estado);
  if (ruta) agregar('r.id_ruta = ?', ruta);
  if (tipo) agregar('r.tipo = ?', tipo);
  valores.push(limit, offset);
  const { rows } = await db.query(
    `SELECT r.id_reporte, r.tipo, r.descripcion, r.estado, r.fecha_hora,
            ru.clave AS ruta, p.nombre AS parada, u.nombre AS usuario,
            COUNT(*) OVER()::int AS total
       FROM reportes r
       JOIN rutas ru ON ru.id_ruta = r.id_ruta
       JOIN usuarios u ON u.id_usuario = r.id_usuario
       LEFT JOIN paradas p ON p.id_parada = r.id_parada
      ${filtros.length ? 'WHERE ' + filtros.join(' AND ') : ''}
      ORDER BY r.fecha_hora DESC
      LIMIT $${valores.length - 1} OFFSET $${valores.length}`,
    valores
  );
  return { datos: rows.map(({ total, ...r }) => r), total: rows[0]?.total ?? 0 };
};

exports.actualizarEstado = async (id, estado) => {
  const { rows } = await db.query(
    `UPDATE reportes SET estado = $2 WHERE id_reporte = $1
     RETURNING id_reporte, id_ruta, id_parada, tipo, descripcion, estado, fecha_hora`,
    [id, estado]
  );
  return rows[0];
};
