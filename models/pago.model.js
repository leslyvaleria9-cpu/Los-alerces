function toPublic(row) {
  if (!row) return null;

  return {
    id_pago: row.id_pago,
    id_socio: row.id_socio,
    mes: row.mes,
    anio: row.anio,
    periodo: `${String(row.mes).padStart(2, '0')}/${row.anio}`,
    monto: Number(row.monto || 0),
    folio_comprobante: row.folio_comprobante,
    url_pdf: row.url_pdf || null,
    hash_sha256: row.hash_sha256 || null,
    fecha_pago: row.fecha_pago,
    comprobante: row.url_pdf ? 'DISPONIBLE' : 'PENDIENTE'
  };
}

module.exports = { toPublic };
