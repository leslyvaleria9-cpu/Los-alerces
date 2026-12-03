const asyncHandler = require('../utils/asyncHandler');
const traspasoService = require('../services/traspaso.service');

const crear = asyncHandler(async (req, res) => {
  const data = await traspasoService.procesar(req.body);
  res.status(201).json({ ok: true, data });
});

const listar = asyncHandler(async (req, res) => {
  const data = await traspasoService.listar();
  res.status(200).json({ ok: true, data });
});

const preview = asyncHandler(async (req, res) => {
  const monto = Number(req.query.monto || 0);
  const data = traspasoService.calcularReparto(monto);
  res.status(200).json({ ok: true, data });
});

module.exports = { crear, listar, preview };
