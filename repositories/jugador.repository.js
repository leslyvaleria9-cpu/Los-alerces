const { pool } = require('../config/mysql');

const SELECT_BASE = `
  SELECT j.id_jugador, j.id_usuario, j.fecha_nacimiento, j.tipo_jugador, j.sueldo_ayuda,
         j.estado_habilitacion, j.id_categoria, j.url_foto,
         u.run, u.correo, c.nombre_categoria
    FROM jugador j
    JOIN usuario u ON u.id_usuario = j.id_usuario
    JOIN categoria c ON c.id_categoria = j.id_categoria
`;

async function create(db, data) {
  const [resultado] = await db.execute(
    `INSERT INTO jugador
       (id_usuario, fecha_nacimiento, tipo_jugador, sueldo_ayuda, estado_habilitacion, id_categoria, url_foto)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.idUsuario,
      data.fechaNacimiento,
      data.tipoJugador || 'FORMATIVO',
      data.sueldoAyuda || 0,
      data.estadoHabilitacion || 'HABILITADO',
      data.idCategoria,
      data.urlFoto || null
    ]
  );

  return resultado.insertId;
}

async function findById(idJugador, db = pool) {
  const [rows] = await db.execute(`${SELECT_BASE} WHERE j.id_jugador = ?`, [idJugador]);
  return rows[0] || null;
}

async function findByUsuarioId(idUsuario, db = pool) {
  const [rows] = await db.execute(`${SELECT_BASE} WHERE j.id_usuario = ?`, [idUsuario]);
  return rows[0] || null;
}

async function list(db = pool) {
  const [rows] = await db.query(
    `${SELECT_BASE} ORDER BY c.id_categoria ASC, u.run ASC`
  );
  return rows;
}

async function updateFoto(idJugador, urlFoto, db = pool) {
  await db.execute('UPDATE jugador SET url_foto = ? WHERE id_jugador = ?', [urlFoto, idJugador]);
}

module.exports = { create, findById, findByUsuarioId, list, updateFoto };
