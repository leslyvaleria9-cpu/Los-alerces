function posicionToPublic(row, indice) {
  return {
    posicion: indice + 1,
    id_posicion: row.id_posicion,
    nombre_club: row.nombre_club,
    pj: Number(row.pj),
    pg: Number(row.pg),
    pe: Number(row.pe),
    pp: Number(row.pp),
    gf: Number(row.gf),
    gc: Number(row.gc),
    dg: Number(row.dg),
    puntos: Number(row.puntos),
    es_local: row.nombre_club === 'Los Alerces F.C.'
  };
}

function partidoToPublic(row) {
  return {
    id_partido: row.id_partido,
    rival: row.rival,
    fecha: row.fecha,
    goles_favor: Number(row.goles_favor),
    goles_contra: Number(row.goles_contra),
    estado: row.estado
  };
}

module.exports = { posicionToPublic, partidoToPublic };
