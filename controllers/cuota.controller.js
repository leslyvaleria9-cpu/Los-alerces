const asyncHandler = require('../utils/asyncHandler');
const cuotaService = require('../services/cuota.service');

const registrarPago = asyncHandler(async (req, res) => {
  const data = await cuotaService.registrarPago(req.body);
  res.status(201).json({ ok: true, data });
});

const verificar = asyncHandler(async (req, res) => {
  const data = await cuotaService.verificarComprobante(req.query);
  res.status(200).json({ ok: true, data });
});

module.exports = { registrarPago, verificar };
