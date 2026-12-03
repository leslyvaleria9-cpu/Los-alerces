function toPublic(row) {
  if (!row) return null;

  return {
    id_egreso: row.id_egreso,
    tipo_egreso: row.tipo_egreso,
    monto: Number(row.monto || 0),
    valor_utm: Number(row.valor_utm || 0),
    fecha_egreso: row.fecha_egreso,
    url_comprobante: row.url_comprobante || null,
    hash_sha256: row.hash_sha256 || null
  };
}

module.exports = { toPublic };
