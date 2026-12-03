CREATE DATABASE IF NOT EXISTS los_alerces
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE los_alerces;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS incidencia_partido;
DROP TABLE IF EXISTS partido;
DROP TABLE IF EXISTS tabla_posiciones;
DROP TABLE IF EXISTS traspaso;
DROP TABLE IF EXISTS pago_cuota;
DROP TABLE IF EXISTS secuencia_folio;
DROP TABLE IF EXISTS egreso;
DROP TABLE IF EXISTS socio;
DROP TABLE IF EXISTS jugador;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS usuario;
DROP TABLE IF EXISTS rol;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE rol (
  id_rol TINYINT UNSIGNED NOT NULL,
  nombre_rol VARCHAR(40) NOT NULL,
  PRIMARY KEY (id_rol),
  UNIQUE KEY uq_rol_nombre (nombre_rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario (
  id_usuario INT UNSIGNED NOT NULL AUTO_INCREMENT,
  run VARCHAR(12) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  id_rol TINYINT UNSIGNED NOT NULL,
  cambio_clave_obligatorio TINYINT(1) NOT NULL DEFAULT 1,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  UNIQUE KEY uq_usuario_run (run),
  UNIQUE KEY uq_usuario_correo (correo),
  KEY idx_usuario_rol (id_rol),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (id_rol) REFERENCES rol (id_rol)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categoria (
  id_categoria TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre_categoria VARCHAR(60) NOT NULL,
  edad_maxima TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (id_categoria),
  UNIQUE KEY uq_categoria_nombre (nombre_categoria),
  CONSTRAINT chk_categoria_edad CHECK (edad_maxima BETWEEN 1 AND 99)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE jugador (
  id_jugador INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario INT UNSIGNED NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  tipo_jugador ENUM('FORMATIVO', 'PROFESIONAL', 'HONORARIO') NOT NULL DEFAULT 'FORMATIVO',
  sueldo_ayuda DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  estado_habilitacion ENUM('HABILITADO', 'INHABILITADO', 'SUSPENDIDO') NOT NULL DEFAULT 'HABILITADO',
  id_categoria TINYINT UNSIGNED NOT NULL,
  url_foto VARCHAR(512) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_jugador),
  UNIQUE KEY uq_jugador_usuario (id_usuario),
  KEY idx_jugador_categoria (id_categoria),
  KEY idx_jugador_habilitacion (estado_habilitacion),
  CONSTRAINT fk_jugador_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_jugador_categoria FOREIGN KEY (id_categoria) REFERENCES categoria (id_categoria)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_jugador_sueldo CHECK (sueldo_ayuda >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE socio (
  id_socio INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_usuario INT UNSIGNED NOT NULL,
  estado_cuota ENUM('AL DÍA', 'PENDIENTE') NOT NULL DEFAULT 'PENDIENTE',
  direccion VARCHAR(160) NULL,
  telefono VARCHAR(30) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_socio),
  UNIQUE KEY uq_socio_usuario (id_usuario),
  KEY idx_socio_estado (estado_cuota),
  CONSTRAINT fk_socio_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE secuencia_folio (
  anio SMALLINT UNSIGNED NOT NULL,
  ultimo BIGINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (anio),
  CONSTRAINT chk_folio_anio CHECK (anio BETWEEN 2000 AND 2100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pago_cuota (
  id_pago BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_socio INT UNSIGNED NOT NULL,
  mes TINYINT UNSIGNED NOT NULL,
  anio SMALLINT UNSIGNED NOT NULL,
  monto DECIMAL(12,2) NOT NULL,
  folio_comprobante VARCHAR(32) NOT NULL,
  url_pdf VARCHAR(512) NULL,
  hash_sha256 CHAR(64) NULL,
  fecha_pago DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pago),
  UNIQUE KEY uq_pago_folio (folio_comprobante),
  UNIQUE KEY uq_pago_periodo (id_socio, mes, anio),
  KEY idx_pago_socio_periodo (id_socio, anio, mes),
  KEY idx_pago_fecha (fecha_pago),
  CONSTRAINT fk_pago_socio FOREIGN KEY (id_socio) REFERENCES socio (id_socio)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_pago_mes CHECK (mes BETWEEN 1 AND 12),
  CONSTRAINT chk_pago_anio CHECK (anio BETWEEN 2000 AND 2100),
  CONSTRAINT chk_pago_monto CHECK (monto > 0),
  CONSTRAINT chk_pago_hash CHECK (hash_sha256 IS NULL OR CHAR_LENGTH(hash_sha256) = 64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE traspaso (
  id_traspaso BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_jugador INT UNSIGNED NOT NULL,
  tipo_operacion ENUM('VENTA', 'PRESTAMO', 'TRANSFERENCIA') NOT NULL,
  club_contraparte VARCHAR(120) NOT NULL,
  monto_total DECIMAL(14,2) NOT NULL,
  monto_club DECIMAL(14,2) NOT NULL,
  monto_asociacion_biobio DECIMAL(14,2) NOT NULL,
  monto_anfa DECIMAL(14,2) NOT NULL,
  fecha_traspaso DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_traspaso),
  KEY idx_traspaso_jugador (id_jugador),
  KEY idx_traspaso_fecha (fecha_traspaso),
  CONSTRAINT fk_traspaso_jugador FOREIGN KEY (id_jugador) REFERENCES jugador (id_jugador)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_traspaso_monto CHECK (monto_total > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE partido (
  id_partido INT UNSIGNED NOT NULL AUTO_INCREMENT,
  rival VARCHAR(120) NOT NULL,
  fecha DATETIME NOT NULL,
  goles_favor TINYINT UNSIGNED NOT NULL DEFAULT 0,
  goles_contra TINYINT UNSIGNED NOT NULL DEFAULT 0,
  estado ENUM('PROGRAMADO', 'JUGADO', 'SUSPENDIDO') NOT NULL DEFAULT 'PROGRAMADO',
  PRIMARY KEY (id_partido),
  KEY idx_partido_fecha (fecha),
  KEY idx_partido_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE incidencia_partido (
  id_incidencia BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_partido INT UNSIGNED NOT NULL,
  id_jugador INT UNSIGNED NOT NULL,
  minuto TINYINT UNSIGNED NOT NULL,
  tipo_incidencia ENUM('GOL', 'TARJETA_AMARILLA', 'TARJETA_ROJA', 'CAMBIO', 'LESION') NOT NULL,
  PRIMARY KEY (id_incidencia),
  KEY idx_incidencia_partido (id_partido),
  KEY idx_incidencia_jugador (id_jugador),
  KEY idx_incidencia_tipo (tipo_incidencia),
  CONSTRAINT fk_incidencia_partido FOREIGN KEY (id_partido) REFERENCES partido (id_partido)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_incidencia_jugador FOREIGN KEY (id_jugador) REFERENCES jugador (id_jugador)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_incidencia_minuto CHECK (minuto BETWEEN 1 AND 130)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tabla_posiciones (
  id_posicion INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre_club VARCHAR(120) NOT NULL,
  pj TINYINT UNSIGNED NOT NULL DEFAULT 0,
  pg TINYINT UNSIGNED NOT NULL DEFAULT 0,
  pe TINYINT UNSIGNED NOT NULL DEFAULT 0,
  pp TINYINT UNSIGNED NOT NULL DEFAULT 0,
  gf SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  gc SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  dg INT GENERATED ALWAYS AS (CAST(gf AS SIGNED) - CAST(gc AS SIGNED)) STORED,
  puntos INT GENERATED ALWAYS AS (CAST(pg AS SIGNED) * 3 + CAST(pe AS SIGNED)) STORED,
  PRIMARY KEY (id_posicion),
  UNIQUE KEY uq_posicion_club (nombre_club),
  KEY idx_posicion_puntos (puntos DESC, dg DESC, gf DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE egreso (
  id_egreso BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipo_egreso VARCHAR(60) NOT NULL,
  monto DECIMAL(14,2) NOT NULL,
  valor_utm DECIMAL(12,2) NOT NULL,
  fecha_egreso DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  url_comprobante VARCHAR(512) NULL,
  hash_sha256 CHAR(64) NULL,
  PRIMARY KEY (id_egreso),
  KEY idx_egreso_fecha (fecha_egreso),
  KEY idx_egreso_tipo (tipo_egreso),
  CONSTRAINT chk_egreso_monto CHECK (monto > 0),
  CONSTRAINT chk_egreso_utm CHECK (valor_utm >= 0),
  CONSTRAINT chk_egreso_hash CHECK (hash_sha256 IS NULL OR CHAR_LENGTH(hash_sha256) = 64)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
