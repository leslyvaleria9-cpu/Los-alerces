const campeonatoRepository = require('../repositories/campeonato.repository');
const campeonatoModel = require('../models/campeonato.model');

async function tabla() {
  const rows = await campeonatoRepository.tabla();
  return rows.map((row, indice) => campeonatoModel.posicionToPublic(row, indice));
}

async function partidos() {
  const rows = await campeonatoRepository.partidos();
  return rows.map((row) => campeonatoModel.partidoToPublic(row));
}

async function estadisticas() {
  const [goleadores, resumen, posicion] = await Promise.all([
    campeonatoRepository.golesPorJugador(),
    campeonatoRepository.resumenEquipo(),
    campeonatoRepository.posicionLocal()
  ]);

  return {
    goleadores: goleadores.map((row) => ({
      id_jugador: row.id_jugador,
      run: row.run,
      goles: Number(row.goles)
    })),
    resumen_equipo: {
      partidos_jugados: Number(resumen.partidos_jugados || 0),
      goles_favor: Number(resumen.goles_favor || 0),
      goles_contra: Number(resumen.goles_contra || 0),
      diferencia: Number(resumen.goles_favor || 0) - Number(resumen.goles_contra || 0)
    },
    posicion: posicion ? campeonatoModel.posicionToPublic(posicion, 0) : null
  };
}

module.exports = { tabla, partidos, estadisticas };
