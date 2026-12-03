const asyncHandler = require('../utils/asyncHandler');
const egresoService = require('../services/egreso.service');

const crear = asyncHandler(async (req, res) => {
  const data = await egresoService.crear(req.body);
  res.status(201).json({ ok: true, data });
});

const listar = asyncHandler(async (req, res) => {
  const data = await egresoService.listar();
  res.status(200).json({ ok: true, data });
});

module.exports = { crear, listar };
