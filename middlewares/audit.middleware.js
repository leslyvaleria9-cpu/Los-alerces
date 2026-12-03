const auditService = require('../services/audit.service');

function auditLogger(req, res, next) {
  res.on('finish', () => {
    void auditService.registrar({
      ip: req.ip || (req.socket && req.socket.remoteAddress) || null,
      id_usuario: req.user ? req.user.id_usuario : null,
      rol: req.user ? req.user.rol : null,
      endpoint: req.originalUrl,
      metodo_http: req.method,
      status: res.statusCode,
      evento: 'REQUEST'
    });
  });

  next();
}

module.exports = auditLogger;
