USE los_alerces;

DROP PROCEDURE IF EXISTS sp_registrar_pago_cuota;
DROP PROCEDURE IF EXISTS sp_procesar_venta_jugador;

DELIMITER $$

CREATE PROCEDURE sp_registrar_pago_cuota(
  IN p_id_socio INT UNSIGNED,
  IN p_mes TINYINT UNSIGNED,
  IN p_anio SMALLINT UNSIGNED,
  IN p_monto DECIMAL(12,2)
)
BEGIN
  DECLARE v_estado VARCHAR(20) DEFAULT NULL;
  DECLARE v_existe INT DEFAULT 0;
  DECLARE v_ultimo BIGINT DEFAULT 0;
  DECLARE v_folio VARCHAR(32);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_monto IS NULL OR p_monto <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Monto de cuota invalido';
  END IF;

  IF p_mes IS NULL OR p_mes < 1 OR p_mes > 12 OR p_anio IS NULL OR p_anio < 2000 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Periodo de cuota invalido';
  END IF;

  START TRANSACTION;

  SELECT estado_cuota INTO v_estado
    FROM socio
   WHERE id_socio = p_id_socio
   FOR UPDATE;

  IF v_estado IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Socio no encontrado';
  END IF;

  SELECT COUNT(*) INTO v_existe
    FROM pago_cuota
   WHERE id_socio = p_id_socio
     AND mes = p_mes
     AND anio = p_anio;

  IF v_existe > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El periodo ya se encuentra cancelado para este socio';
  END IF;

  INSERT INTO secuencia_folio (anio, ultimo)
  VALUES (p_anio, 1)
  ON DUPLICATE KEY UPDATE ultimo = ultimo + 1;

  SELECT ultimo INTO v_ultimo
    FROM secuencia_folio
   WHERE anio = p_anio
   FOR UPDATE;

  SET v_folio = CONCAT('ALC-', p_anio, '-', LPAD(v_ultimo, 6, '0'));

  INSERT INTO pago_cuota (id_socio, mes, anio, monto, folio_comprobante, fecha_pago)
  VALUES (p_id_socio, p_mes, p_anio, p_monto, v_folio, NOW());

  UPDATE socio
     SET estado_cuota = 'AL DÍA'
   WHERE id_socio = p_id_socio;

  COMMIT;
END$$

CREATE PROCEDURE sp_procesar_venta_jugador(
  IN p_id_jugador INT UNSIGNED,
  IN p_tipo_operacion VARCHAR(30),
  IN p_club_contraparte VARCHAR(120),
  IN p_monto_total DECIMAL(14,2)
)
BEGIN
  DECLARE v_existe INT DEFAULT 0;
  DECLARE v_monto_club DECIMAL(14,2);
  DECLARE v_monto_asociacion DECIMAL(14,2);
  DECLARE v_monto_anfa DECIMAL(14,2);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_monto_total IS NULL OR p_monto_total <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Monto total de la operacion invalido';
  END IF;

  IF p_tipo_operacion IS NULL OR p_tipo_operacion NOT IN ('VENTA', 'PRESTAMO', 'TRANSFERENCIA') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Tipo de operacion invalido';
  END IF;

  START TRANSACTION;

  SELECT id_jugador INTO v_existe
    FROM jugador
   WHERE id_jugador = p_id_jugador
   FOR UPDATE;

  IF v_existe = 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Jugador no encontrado';
  END IF;

  SET v_monto_club = ROUND(p_monto_total * 0.50, 2);
  SET v_monto_asociacion = ROUND(p_monto_total * 0.25, 2);
  SET v_monto_anfa = ROUND(p_monto_total * 0.25, 2);

  INSERT INTO traspaso (
    id_jugador,
    tipo_operacion,
    club_contraparte,
    monto_total,
    monto_club,
    monto_asociacion_biobio,
    monto_anfa,
    fecha_traspaso
  ) VALUES (
    p_id_jugador,
    p_tipo_operacion,
    p_club_contraparte,
    p_monto_total,
    v_monto_club,
    v_monto_asociacion,
    v_monto_anfa,
    NOW()
  );

  COMMIT;
END$$

DELIMITER ;
