const asyncHandler = require('../utils/asyncHandler');
const campeonatoService = require('../services/campeonato.service');

const tabla = asyncHandler(async (req, res) => {
  const data = await campeonatoService.tabla();
  res.status(200).json({ ok: true, data });
});

const partidos = asyncHandler(async (req, res) => {
  const data = await campeonatoService.partidos();
  res.status(200).json({ ok: true, data });
});

const estadisticas = asyncHandler(async (req, res) => {
  const data = await campeonatoService.estadisticas();
  res.status(200).json({ ok: true, data });
});

module.exports = { tabla, partidos, estadisticas };
