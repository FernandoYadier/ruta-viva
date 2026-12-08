-- DATOS DE PRUEBA ADICIONALES (coordenadas APROXIMADAS, solo para probar la app).
-- Se puede ejecutar varias veces: no duplica nada. No borra datos existentes.
INSERT INTO rutas (clave, nombre, descripcion, color) VALUES
  ('R6',  'Centro – Aeropuerto',       'Mercado, central de autobuses y aeropuerto', '#0E7C86'),
  ('R7',  'Centro – Universidad',      'Hospital, Parque La Venta y zona universitaria', '#8A4B2A'),
  ('R8',  'Centro – Gaviotas',         'Ciudad Deportiva, Gaviotas y Carrizal',      '#4C6B1F'),
  ('R9',  'Tabasco 2000 – CICOM',      'Altabrisa, CICOM y Atasta',                  '#A3375B'),
  ('R10', 'Central – Ciudad Industrial','Pólvora, Parque Tabasco y zona industrial',  '#3B4A6B')
ON CONFLICT (clave) DO NOTHING;

INSERT INTO paradas (nombre, referencia, latitud, longitud)
SELECT v.nombre, v.referencia, v.latitud, v.longitud
FROM (VALUES
  ('Central de Autobuses',      'Terminal de pasajeros',        17.98850, -92.91200),
  ('Aeropuerto Villahermosa',   'Terminal aérea',               17.99700, -92.81700),
  ('Parque Museo La Venta',     'Zona de museos',               17.99250, -92.93500),
  ('Plaza Altabrisa',           'Zona comercial',               17.98900, -92.94400),
  ('CICOM',                     'Centro cultural',              17.98100, -92.94400),
  ('UJAT Campus Centro',        'Zona universitaria',           17.99850, -92.96300),
  ('Gaviotas Sur',              'Col. Gaviotas',                17.97000, -92.93500),
  ('Col. Carrizal',             'Col. Carrizal',                17.96000, -92.95000),
  ('Ciudad Industrial',         'Zona industrial',              17.97000, -92.89000),
  ('Hospital Juan Graham',      'Zona hospitalaria',            17.99300, -92.92600),
  ('Mercado Pino Suárez',       'Mercado del centro',           17.99100, -92.92400),
  ('Ciudad Deportiva',          'Zona deportiva',               17.98200, -92.93000)
) AS v(nombre, referencia, latitud, longitud)
WHERE NOT EXISTS (SELECT 1 FROM paradas p WHERE p.nombre = v.nombre);

INSERT INTO ruta_parada (id_ruta, id_parada, orden)
SELECT r.id_ruta, p.id_parada, v.orden
FROM (VALUES
  ('R6','Plaza de Armas',1), ('R6','Mercado Pino Suárez',2), ('R6','Central de Autobuses',3), ('R6','Aeropuerto Villahermosa',4),
  ('R7','Plaza de Armas',1), ('R7','Hospital Juan Graham',2), ('R7','Parque Museo La Venta',3), ('R7','Plaza Altabrisa',4), ('R7','UJAT Campus Centro',5),
  ('R8','Parque Juárez',1), ('R8','Ciudad Deportiva',2), ('R8','Gaviotas Sur',3), ('R8','Col. Carrizal',4),
  ('R9','Plaza Revolución',1), ('R9','Plaza Altabrisa',2), ('R9','CICOM',3), ('R9','Parque de Atasta',4),
  ('R10','Central de Autobuses',1), ('R10','Parque La Pólvora',2), ('R10','Parque Tabasco Dora María',3), ('R10','Ciudad Industrial',4)
) AS v(clave, parada, orden)
JOIN rutas r ON r.clave = v.clave
JOIN paradas p ON p.nombre = v.parada
ON CONFLICT DO NOTHING;

INSERT INTO itinerarios (id_ruta, tipo_dia, hora_inicio, hora_fin, frecuencia_min)
SELECT r.id_ruta, d.tipo_dia, d.ini::time, d.fin::time, d.frec + (r.id_ruta % 4) * 2
FROM rutas r
CROSS JOIN (VALUES
  ('lun_vie', '05:30', '21:30', 10),
  ('sabado',  '06:00', '21:00', 15),
  ('domingo', '07:00', '20:00', 25)
) AS d(tipo_dia, ini, fin, frec)
ON CONFLICT (id_ruta, tipo_dia) DO NOTHING;
