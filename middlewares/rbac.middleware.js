const auditService = require('../services/audit.service');
const AppError = require('../utils/AppError');

function rbacMiddleware(rolesPermitidos) {
  const permitidos = rolesPermitidos.map(Number);

  return function rbac(req, res, next) {
    if (!req.user) {
      return next(AppError.unauthorized('Debe autenticarse para acceder a este recurso'));
    }

    if (!permitidos.includes(Number(req.user.id_rol))) {
      void auditService.registrar({
        ip: req.ip,
        id_usuario: req.user.id_usuario,
        rol: req.user.rol,
        endpoint: req.originalUrl,
        metodo_http: req.method,
        status: 403,
        evento: 'RBAC_DENIED'
      });

      return next(AppError.forbidden('Su rol no tiene permisos para ejecutar esta acción'));
    }

    return next();
  };
}

module.exports = rbacMiddleware;
