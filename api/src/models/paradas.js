const db = require('../db');

const RADIO_TIERRA_M = 6371000;

// Paradas dentro de un radio (m). El rectángulo previo aprovecha el índice (latitud, longitud);
// después se calcula la distancia exacta con la fórmula de Haversine.
exports.cercanas = async ({ lat, lng, radio, limite }) => {
  const dLat = radio / 111320;
  const dLng = radio / (111320 * Math.max(Math.cos((lat * Math.PI) / 180), 0.01));
  const { rows } = await db.query(
    `SELECT t.id_parada, t.nombre, t.referencia, t.latitud, t.longitud,
            ROUND(t.distancia_m)::int AS distancia_m,
            COALESCE(r.rutas, '[]'::json) AS rutas
       FROM (
         SELECT id_parada, nombre, referencia, latitud, longitud,
                2 * $6::float8 * asin(LEAST(1, sqrt(
                  power(sin(radians(latitud - $1::float8) / 2), 2) +
                  cos(radians($1::float8)) * cos(radians(latitud)) *
                  power(sin(radians(longitud - $2::float8) / 2), 2)))) AS distancia_m
           FROM paradas
          WHERE latitud  BETWEEN $1::float8 - $3::float8 AND $1::float8 + $3::float8
            AND longitud BETWEEN $2::float8 - $4::float8 AND $2::float8 + $4::float8
       ) t
       LEFT JOIN LATERAL (
         SELECT json_agg(json_build_object('id_ruta', ru.id_ruta, 'clave', ru.clave, 'color', ru.color)
                         ORDER BY ru.clave) AS rutas
           FROM ruta_parada rp JOIN rutas ru ON ru.id_ruta = rp.id_ruta AND ru.activa
          WHERE rp.id_parada = t.id_parada
       ) r ON TRUE
      WHERE t.distancia_m <= $5::float8
      ORDER BY t.distancia_m
      LIMIT $7`,
    [lat, lng, dLat, dLng, radio, RADIO_TIERRA_M, limite]
  );
  return rows;
};
