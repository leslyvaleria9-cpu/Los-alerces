const { pool } = require('../config/mysql');
const { normalizarRut } = require('../utils/rut');

const SELECT_BASE = `
  SELECT s.id_socio, s.id_usuario, s.estado_cuota, s.direccion, s.telefono,
         u.run, u.correo
    FROM socio s
    JOIN usuario u ON u.id_usuario = s.id_usuario
`;

async function findByRut(rut, db = pool) {
  const valor = String(rut || '').trim();
  const [rows] = await db.execute(
    `${SELECT_BASE} WHERE u.run = ? OR u.run = ? LIMIT 1`,
    [valor, normalizarRut(valor)]
  );
  return rows[0] || null;
}

async function findById(idSocio, db = pool) {
  const [rows] = await db.execute(`${SELECT_BASE} WHERE s.id_socio = ?`, [idSocio]);
  return rows[0] || null;
}

async function list(db = pool) {
  const [rows] = await db.query(`${SELECT_BASE} ORDER BY u.run ASC`);
  return rows;
}

async function updateEstadoCuota(idSocio, estado, db = pool) {
  await db.execute('UPDATE socio SET estado_cuota = ? WHERE id_socio = ?', [estado, idSocio]);
}

module.exports = { findByRut, findById, list, updateEstadoCuota };
