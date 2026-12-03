USE los_alerces;

DROP TRIGGER IF EXISTS trg_validar_edad_bi_ins;
DROP TRIGGER IF EXISTS trg_validar_edad_bi_upd;
DROP FUNCTION IF EXISTS fn_calcular_cuota_anfa;

DELIMITER $$

CREATE TRIGGER trg_validar_edad_bi_ins
BEFORE INSERT ON jugador
FOR EACH ROW
BEGIN
  DECLARE v_edad INT DEFAULT 0;
  DECLARE v_edad_maxima INT DEFAULT NULL;

  SELECT edad_maxima INTO v_edad_maxima
    FROM categoria
   WHERE id_categoria = NEW.id_categoria;

  IF v_edad_maxima IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Categoria no encontrada';
  END IF;

  SET v_edad = TIMESTAMPDIFF(
    YEAR,
    NEW.fecha_nacimiento,
    STR_TO_DATE(CONCAT(YEAR(CURDATE()), '-12-31'), '%Y-%m-%d')
  );

  IF v_edad > v_edad_maxima THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Inscripción rechazada: El jugador excede la edad permitida para esta categoría';
  END IF;
END$$

CREATE TRIGGER trg_validar_edad_bi_upd
BEFORE UPDATE ON jugador
FOR EACH ROW
BEGIN
  DECLARE v_edad INT DEFAULT 0;
  DECLARE v_edad_maxima INT DEFAULT NULL;

  SELECT edad_maxima INTO v_edad_maxima
    FROM categoria
   WHERE id_categoria = NEW.id_categoria;

  IF v_edad_maxima IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Categoria no encontrada';
  END IF;

  SET v_edad = TIMESTAMPDIFF(
    YEAR,
    NEW.fecha_nacimiento,
    STR_TO_DATE(CONCAT(YEAR(CURDATE()), '-12-31'), '%Y-%m-%d')
  );

  IF v_edad > v_edad_maxima THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Inscripción rechazada: El jugador excede la edad permitida para esta categoría';
  END IF;
END$$

CREATE FUNCTION fn_calcular_cuota_anfa(p_utm DECIMAL(12,2))
RETURNS DECIMAL(12,2)
DETERMINISTIC
RETURN ROUND(p_utm * 2, 2)$$

DELIMITER ;
