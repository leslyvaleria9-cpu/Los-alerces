const { pool } = require('../config/mysql');

async function tabla(db = pool) {
  const [rows] = await db.query(
    `SELECT id_posicion, nombre_club, pj, pg, pe, pp, gf, gc, dg, puntos
       FROM tabla_posiciones
      ORDER BY puntos DESC, dg DESC, gf DESC, nombre_club ASC`
  );
  return rows;
}

async function partidos(db = pool) {
  const [rows] = await db.query(
    `SELECT id_partido, rival, fecha, goles_favor, goles_contra, estado
       FROM partido
      ORDER BY fecha DESC
      LIMIT 12`
  );
  return rows;
}

async function golesPorJugador(db = pool) {
  const [rows] = await db.query(
    `SELECT j.id_jugador, u.run, COUNT(*) AS goles
       FROM incidencia_partido i
       JOIN jugador j ON j.id_jugador = i.id_jugador
       JOIN usuario u ON u.id_usuario = j.id_usuario
      WHERE i.tipo_incidencia = 'GOL'
      GROUP BY j.id_jugador, u.run
      ORDER BY goles DESC
      LIMIT 10`
  );
  return rows;
}

async function resumenEquipo(db = pool) {
  const [rows] = await db.query(
    `SELECT COUNT(*) AS partidos_jugados,
            COALESCE(SUM(goles_favor), 0) AS goles_favor,
            COALESCE(SUM(goles_contra), 0) AS goles_contra
       FROM partido
      WHERE estado = 'JUGADO'`
  );
  return rows[0];
}

async function posicionLocal(db = pool) {
  const [rows] = await db.query(
    `SELECT id_posicion, nombre_club, pj, pg, pe, pp, gf, gc, dg, puntos
       FROM tabla_posiciones
      WHERE nombre_club = 'Los Alerces F.C.'
      LIMIT 1`
  );
  return rows[0] || null;
}

module.exports = { tabla, partidos, golesPorJugador, resumenEquipo, posicionLocal };
