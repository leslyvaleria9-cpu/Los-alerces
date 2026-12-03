function toPublic(row) {
  if (!row) return null;

  return {
    id_traspaso: row.id_traspaso,
    id_jugador: row.id_jugador,
    tipo_operacion: row.tipo_operacion,
    club_contraparte: row.club_contraparte,
    monto_total: Number(row.monto_total || 0),
    monto_club: Number(row.monto_club || 0),
    monto_asociacion_biobio: Number(row.monto_asociacion_biobio || 0),
    monto_anfa: Number(row.monto_anfa || 0),
    fecha_traspaso: row.fecha_traspaso
  };
}

module.exports = { toPublic };
