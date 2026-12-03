const { pool } = require('../config/mysql');

async function registrar(db, { idSocio, mes, anio, monto }) {
  await db.query('CALL sp_registrar_pago_cuota(?, ?, ?, ?)', [idSocio, mes, anio, monto]);
  return findByPeriodo(idSocio, mes, anio, db);
}

async function findById(idPago, db = pool) {
  const [rows] = await db.execute(
    `SELECT id_pago, id_socio, mes, anio, monto, folio_comprobante,
            url_pdf, hash_sha256, fecha_pago
       FROM pago_cuota
      WHERE id_pago = ?`,
    [idPago]
  );
  return rows[0] || null;
}

async function findByFolio(folio, db = pool) {
  const [rows] = await db.execute(
    `SELECT p.id_pago, p.id_socio, p.mes, p.anio, p.monto, p.folio_comprobante,
            p.url_pdf, p.hash_sha256, p.fecha_pago, u.run AS run_socio
       FROM pago_cuota p
       JOIN socio s ON s.id_socio = p.id_socio
       JOIN usuario u ON u.id_usuario = s.id_usuario
      WHERE p.folio_comprobante = ?`,
    [folio]
  );
  return rows[0] || null;
}

async function findByPeriodo(idSocio, mes, anio, db = pool) {
  const [rows] = await db.execute(
    `SELECT id_pago, id_socio, mes, anio, monto, folio_comprobante,
            url_pdf, hash_sha256, fecha_pago
       FROM pago_cuota
      WHERE id_socio = ? AND mes = ? AND anio = ?`,
    [idSocio, mes, anio]
  );
  return rows[0] || null;
}

async function historialBySocio(idSocio, db = pool) {
  const [rows] = await db.execute(
    `SELECT id_pago, id_socio, mes, anio, monto, folio_comprobante,
            url_pdf, hash_sha256, fecha_pago
       FROM pago_cuota
      WHERE id_socio = ?
      ORDER BY anio DESC, mes DESC`,
    [idSocio]
  );
  return rows;
}

async function updateComprobante(idPago, urlPdf, hashSha256, db = pool) {
  await db.execute(
    'UPDATE pago_cuota SET url_pdf = ?, hash_sha256 = ? WHERE id_pago = ?',
    [urlPdf, hashSha256, idPago]
  );
}

module.exports = {
  registrar,
  findById,
  findByFolio,
  findByPeriodo,
  historialBySocio,
  updateComprobante
};
