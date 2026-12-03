const asyncHandler = require('../utils/asyncHandler');
const jugadorService = require('../services/jugador.service');

const crear = asyncHandler(async (req, res) => {
  const data = await jugadorService.crear(req.body);
  res.status(201).json({ ok: true, data });
});

const listar = asyncHandler(async (req, res) => {
  const data = await jugadorService.listar();
  res.status(200).json({ ok: true, data });
});

module.exports = { crear, listar };
