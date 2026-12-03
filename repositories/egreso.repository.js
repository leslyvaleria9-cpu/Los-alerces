const { pool } = require('../config/mysql');

async function create(db, { tipoEgreso, monto, valorUtm, urlComprobante, hashSha256 }) {
  const [resultado] = await db.execute(
    `INSERT INTO egreso (tipo_egreso, monto, valor_utm, url_comprobante, hash_sha256)
     VALUES (?, ?, ?, ?, ?)`,
    [tipoEgreso, monto, valorUtm, urlComprobante || null, hashSha256 || null]
  );

  return resultado.insertId;
}

async function findById(idEgreso, db = pool) {
  const [rows] = await db.execute(
    `SELECT id_egreso, tipo_egreso, monto, valor_utm, fecha_egreso,
            url_comprobante, hash_sha256
       FROM egreso
      WHERE id_egreso = ?`,
    [idEgreso]
  );
  return rows[0] || null;
}

async function updateHash(idEgreso, hashSha256, db = pool) {
  await db.execute('UPDATE egreso SET hash_sha256 = ? WHERE id_egreso = ?', [hashSha256, idEgreso]);
}

async function list(db = pool) {
  const [rows] = await db.query(
    `SELECT id_egreso, tipo_egreso, monto, valor_utm, fecha_egreso,
            url_comprobante, hash_sha256
       FROM egreso
      ORDER BY fecha_egreso DESC`
  );
  return rows;
}

module.exports = { create, findById, updateHash, list };
