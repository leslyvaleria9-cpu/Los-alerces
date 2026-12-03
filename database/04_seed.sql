USE los_alerces;

INSERT INTO rol (id_rol, nombre_rol) VALUES
  (1, 'Administrador'),
  (2, 'Dirección'),
  (3, 'Entrenador'),
  (4, 'Cuerpo Técnico'),
  (5, 'Jugador'),
  (6, 'Socio'),
  (7, 'Tesorero')
ON DUPLICATE KEY UPDATE nombre_rol = VALUES(nombre_rol);

INSERT INTO categoria (id_categoria, nombre_categoria, edad_maxima) VALUES
  (1, 'Sub-15', 15),
  (2, 'Sub-17', 17),
  (3, 'Sub-19', 19),
  (4, 'Adulto', 99)
ON DUPLICATE KEY UPDATE
  nombre_categoria = VALUES(nombre_categoria),
  edad_maxima = VALUES(edad_maxima);

INSERT INTO tabla_posiciones (nombre_club, pj, pg, pe, pp, gf, gc) VALUES
  ('Los Alerces F.C.', 12, 9, 2, 1, 28, 10),
  ('Deportivo Coronel', 12, 8, 3, 1, 24, 11),
  ('Estrella del Biobío', 12, 7, 2, 3, 21, 15),
  ('Unión Lota', 12, 6, 3, 3, 19, 16),
  ('Naval de Talcahuano', 12, 5, 4, 3, 18, 17),
  ('Sporting Talcahuano', 12, 4, 3, 5, 15, 19),
  ('Independiente de Hualqui', 12, 3, 2, 7, 13, 24),
  ('Atlético Arauco', 12, 1, 2, 9, 9, 27)
ON DUPLICATE KEY UPDATE
  pj = VALUES(pj),
  pg = VALUES(pg),
  pe = VALUES(pe),
  pp = VALUES(pp),
  gf = VALUES(gf),
  gc = VALUES(gc);

INSERT INTO partido (rival, fecha, goles_favor, goles_contra, estado) VALUES
  ('Deportivo Coronel', DATE_ADD(CURDATE(), INTERVAL 7 DAY), 0, 0, 'PROGRAMADO'),
  ('Unión Lota', DATE_ADD(CURDATE(), INTERVAL 14 DAY), 0, 0, 'PROGRAMADO'),
  ('Estrella del Biobío', DATE_SUB(CURDATE(), INTERVAL 7 DAY), 3, 1, 'JUGADO'),
  ('Naval de Talcahuano', DATE_SUB(CURDATE(), INTERVAL 14 DAY), 2, 2, 'JUGADO');

INSERT INTO egreso (tipo_egreso, monto, valor_utm, fecha_egreso) VALUES
  ('Arbitraje', 120000.00, 68000.00, DATE_SUB(NOW(), INTERVAL 10 DAY)),
  ('Transporte delegación', 85000.00, 68000.00, DATE_SUB(NOW(), INTERVAL 5 DAY));
