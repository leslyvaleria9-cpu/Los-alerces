const { pool } = require('../config/mysql');
const egresoRepository = require('../repositories/egreso.repository');
const egresoModel = require('../models/egreso.model');
const { hashEgreso } = require('../utils/hash');

async function crear({ tipo_egreso, monto, valor_utm, url_comprobante }) {
  const idEgreso = await egresoRepository.create(pool, {
    tipoEgreso: tipo_egreso,
    monto,
    valorUtm: valor_utm,
    urlComprobante: url_comprobante || null
  });

  const row = await egresoRepository.findById(idEgreso);
  const hash = hashEgreso({
    tipo_egreso: row.tipo_egreso,
    monto: row.monto,
    valor_utm: row.valor_utm,
    fecha_egreso: row.fecha_egreso
  });

  await egresoRepository.updateHash(idEgreso, hash);
  row.hash_sha256 = hash;

  return egresoModel.toPublic(row);
}

async function listar() {
  const rows = await egresoRepository.list();
  return rows.map((row) => egresoModel.toPublic(row));
}

module.exports = { crear, listar };
