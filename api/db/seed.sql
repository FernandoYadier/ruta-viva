-- DATOS DE EJEMPLO: lugares reales de Villahermosa con coordenadas APROXIMADAS.
-- Sirven para ver la app funcionando; reemplázalos con el levantamiento en campo
-- (mínimo 5 rutas de la zona piloto, como indica el alcance del proyecto).
INSERT INTO rutas (clave, nombre, descripcion, color) VALUES
  ('R1', 'Centro – Tabasco 2000',  'Plaza de Armas, malecón y Paseo Tabasco',        '#B8341E'),
  ('R2', 'Centro – Parque Tabasco','Centro histórico hacia el sur-oriente',           '#1E5B46'),
  ('R3', 'Centro – Atasta',        'Malecón, Av. Ruiz Cortines y Atasta',             '#2F5D8C'),
  ('R4', 'Centro – Tamulté',       'Zona Luz hacia el norte de la ciudad',            '#B07A00'),
  ('R5', 'Circuito Tabasco 2000',  'Vuelta por La Choca, Plaza Revolución y parques', '#6B3E75');

INSERT INTO paradas (nombre, referencia, latitud, longitud) VALUES
  ('Plaza de Armas',               'Centro histórico',              17.98930, -92.92650),
  ('Parque Juárez',                'Av. 27 de Febrero',             17.98960, -92.92280),
  ('Malecón Leandro Rovirosa',     'Frente al río Grijalva',        17.99050, -92.93000),
  ('Parque Tomás Garrido Canabal', 'Paseo Tabasco y Ruiz Cortines', 17.99600, -92.93400),
  ('Plaza Revolución',             'Paseo Tabasco, Tabasco 2000',   17.99850, -92.93950),
  ('Parque La Choca',              'Paseo Tabasco y Periférico',    18.00100, -92.94400),
  ('Av. Los Ríos',                 'Fracc. Los Ríos',               17.99350, -92.94300),
  ('Parque de Atasta',             'Col. Atasta de Serra',          17.98100, -92.93800),
  ('Parque La Pólvora',            'Zona sur del centro',           17.98000, -92.92000),
  ('Parque Tabasco Dora María',    'Sur-oriente de la ciudad',      17.97600, -92.90300),
  ('Parque de Tamulté',            'Col. Tamulté',                  18.01200, -92.90800),
  ('Zona Luz',                     'Calle Madero, Centro',          17.99100, -92.92200);

INSERT INTO ruta_parada (id_ruta, id_parada, orden)
SELECT r.id_ruta, p.id_parada, v.orden
FROM (VALUES
  ('R1','Plaza de Armas',1), ('R1','Malecón Leandro Rovirosa',2), ('R1','Parque Tomás Garrido Canabal',3),
  ('R1','Plaza Revolución',4), ('R1','Parque La Choca',5),
  ('R2','Plaza de Armas',1), ('R2','Parque Juárez',2), ('R2','Parque La Pólvora',3), ('R2','Parque Tabasco Dora María',4),
  ('R3','Plaza de Armas',1), ('R3','Malecón Leandro Rovirosa',2), ('R3','Parque de Atasta',3),
  ('R4','Parque Juárez',1), ('R4','Zona Luz',2), ('R4','Parque de Tamulté',3),
  ('R5','Parque La Choca',1), ('R5','Plaza Revolución',2), ('R5','Av. Los Ríos',3), ('R5','Parque Tomás Garrido Canabal',4)
) AS v(clave, parada, orden)
JOIN rutas r ON r.clave = v.clave
JOIN paradas p ON p.nombre = v.parada;

INSERT INTO itinerarios (id_ruta, tipo_dia, hora_inicio, hora_fin, frecuencia_min)
SELECT r.id_ruta, d.tipo_dia, d.ini::time, d.fin::time, d.frec
FROM rutas r
CROSS JOIN (VALUES
  ('lun_vie', '05:30', '21:30', 10),
  ('sabado',  '06:00', '21:00', 15),
  ('domingo', '07:00', '20:00', 25)
) AS d(tipo_dia, ini, fin, frec);
