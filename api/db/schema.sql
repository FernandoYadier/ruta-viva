-- RutaViva · esquema relacional en 3FN (PostgreSQL).
-- OJO: este script BORRA y recrea las tablas (se usa con `npm run db:init`).
DROP TABLE IF EXISTS reportes, itinerarios, ruta_parada, paradas, rutas, usuarios CASCADE;

CREATE TABLE usuarios (
  id_usuario      SERIAL PRIMARY KEY,
  nombre          VARCHAR(80)  NOT NULL,
  correo          VARCHAR(120) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(100) NOT NULL,
  rol             VARCHAR(10)  NOT NULL DEFAULT 'pasajero' CHECK (rol IN ('pasajero', 'admin')),
  fecha_registro  TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE rutas (
  id_ruta     SERIAL PRIMARY KEY,
  clave       VARCHAR(8)   NOT NULL UNIQUE,
  nombre      VARCHAR(80)  NOT NULL,
  descripcion VARCHAR(255),
  color       CHAR(7)      NOT NULL CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  activa      BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE paradas (
  id_parada  SERIAL PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  referencia VARCHAR(160),
  latitud    DOUBLE PRECISION NOT NULL CHECK (latitud  BETWEEN  -90 AND  90),
  longitud   DOUBLE PRECISION NOT NULL CHECK (longitud BETWEEN -180 AND 180)
);

CREATE TABLE ruta_parada (
  id_ruta   INT      NOT NULL REFERENCES rutas(id_ruta)     ON DELETE CASCADE,
  id_parada INT      NOT NULL REFERENCES paradas(id_parada) ON DELETE CASCADE,
  orden     SMALLINT NOT NULL CHECK (orden > 0),
  PRIMARY KEY (id_ruta, id_parada),
  UNIQUE (id_ruta, orden)
);

CREATE TABLE itinerarios (
  id_itinerario  SERIAL PRIMARY KEY,
  id_ruta        INT         NOT NULL REFERENCES rutas(id_ruta) ON DELETE CASCADE,
  tipo_dia       VARCHAR(10) NOT NULL CHECK (tipo_dia IN ('lun_vie', 'sabado', 'domingo')),
  hora_inicio    TIME        NOT NULL,
  hora_fin       TIME        NOT NULL,
  frecuencia_min SMALLINT    NOT NULL CHECK (frecuencia_min > 0),
  UNIQUE (id_ruta, tipo_dia)
);

CREATE TABLE reportes (
  id_reporte  SERIAL PRIMARY KEY,
  id_usuario  INT          NOT NULL REFERENCES usuarios(id_usuario),
  id_ruta     INT          NOT NULL REFERENCES rutas(id_ruta),
  id_parada   INT          REFERENCES paradas(id_parada),
  tipo        VARCHAR(20)  NOT NULL CHECK (tipo IN ('congestion', 'retraso', 'unidad_no_paso', 'inseguridad', 'otro')),
  descripcion VARCHAR(280),
  estado      VARCHAR(12)  NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'en_revision', 'atendido')),
  fecha_hora  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  -- si se indica parada, debe pertenecer a la ruta reportada (MATCH SIMPLE: ignora la FK si id_parada es NULL)
  FOREIGN KEY (id_ruta, id_parada) REFERENCES ruta_parada (id_ruta, id_parada)
);

CREATE INDEX idx_paradas_lat_lng       ON paradas (latitud, longitud);
CREATE INDEX idx_ruta_parada_parada    ON ruta_parada (id_parada);
CREATE INDEX idx_reportes_ruta         ON reportes (id_ruta);
CREATE INDEX idx_reportes_usuario      ON reportes (id_usuario);
CREATE INDEX idx_reportes_estado_fecha ON reportes (estado, fecha_hora DESC);
