class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.expose = true;
  }

  static badRequest(message, details = null) {
    return new AppError(400, 'SOLICITUD_INVALIDA', message, details);
  }

  static unauthorized(message = 'Credenciales invalidas') {
    return new AppError(401, 'NO_AUTENTICADO', message);
  }

  static forbidden(message = 'No tiene permisos para ejecutar esta accion') {
    return new AppError(403, 'PROHIBIDO', message);
  }

  static notFound(message = 'Recurso no encontrado') {
    return new AppError(404, 'NO_ENCONTRADO', message);
  }

  static conflict(message, details = null) {
    return new AppError(409, 'CONFLICTO', message, details);
  }

  static unprocessable(message, details = null) {
    return new AppError(422, 'REGLA_DE_NEGOCIO', message, details);
  }

  static serviceUnavailable(message = 'Servicio no disponible') {
    return new AppError(503, 'SERVICIO_NO_DISPONIBLE', message);
  }
}

module.exports = AppError;
