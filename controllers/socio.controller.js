const asyncHandler = require('../utils/asyncHandler');
const socioService = require('../services/socio.service');
const auditService = require('../services/audit.service');
const AppError = require('../utils/AppError');
const { normalizarRut } = require('../utils/rut');

const historialCuotas = asyncHandler(async (req, res) => {
  const { rut } = req.params;

  if (Number(req.user.id_rol) === 6 && normalizarRut(req.user.run) !== normalizarRut(rut)) {
    void auditService.registrar({
      ip: req.ip,
      id_usuario: req.user.id_usuario,
      rol: req.user.rol,
      endpoint: req.originalUrl,
      metodo_http: req.method,
      status: 403,
      evento: 'SOCIOS_FORBIDDEN'
    });

    throw AppError.forbidden('Un socio solo puede consultar su propio historial de cuotas');
  }

  const data = await socioService.historialCuotas(rut);
  res.status(200).json({ ok: true, data });
});

const listar = asyncHandler(async (req, res) => {
  const data = await socioService.listar();
  res.status(200).json({ ok: true, data });
});

module.exports = { historialCuotas, listar };
