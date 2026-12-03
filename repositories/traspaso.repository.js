const { pool } = require('../config/mysql');

async function procesar(db, { idJugador, tipoOperacion, clubContraparte, montoTotal }) {
  await db.query('CALL sp_procesar_venta_jugador(?, ?, ?, ?)', [
    idJugador,
    tipoOperacion,
    clubContraparte,
    montoTotal
  ]);

  const [last] = await db.query('SELECT LAST_INSERT_ID() AS id_traspaso');
  const idTraspaso = last[0].id_traspaso;

  return findById(idTraspaso, db);
}

async function findById(idTraspaso, db = pool) {
  const [rows] = await db.execute(
    `SELECT id_traspaso, id_jugador, tipo_operacion, club_contraparte, monto_total,
            monto_club, monto_asociacion_biobio, monto_anfa, fecha_traspaso
       FROM traspaso
      WHERE id_traspaso = ?`,
    [idTraspaso]
  );
  return rows[0] || null;
}

async function list(db = pool) {
  const [rows] = await db.query(
    `SELECT id_traspaso, id_jugador, tipo_operacion, club_contraparte, monto_total,
            monto_club, monto_asociacion_biobio, monto_anfa, fecha_traspaso
       FROM traspaso
      ORDER BY fecha_traspaso DESC`
  );
  return rows;
}

module.exports = { procesar, findById, list };
