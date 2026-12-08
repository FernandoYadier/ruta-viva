const db = require('../db');

exports.porRuta = async (idRuta) => {
  const { rows } = await db.query(
    `SELECT id_itinerario, id_ruta, tipo_dia,
            to_char(hora_inicio, 'HH24:MI') AS hora_inicio,
            to_char(hora_fin, 'HH24:MI') AS hora_fin,
            frecuencia_min
       FROM itinerarios WHERE id_ruta = $1
      ORDER BY array_position(ARRAY['lun_vie','sabado','domingo'], tipo_dia::text)`,
    [idRuta]
  );
  return rows;
};
