const { ZodError } = require('zod');
const env = require('../config/env');

const CODIGOS_BD = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_SEQUENCE_TIMEOUT',
  'ER_ACCESS_DENIED_ERROR',
  'ER_NOT_SUPPORTED_AUTH_MODE',
  'AUTH_SWITCH_PLUGIN_ERROR',
  'ER_BAD_DB_ERROR',
  'ER_NO_SUCH_TABLE',
  'ER_NO_DEFAULT_FOR_FIELD',
  'ER_CON_COUNT_ERROR',
  'ER_SERVER_SHUTDOWN'
]);

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || 500;
  let code = err.code || 'ERROR_INTERNO';
  let message = err.message || 'Error interno del servidor';
  let details = err.details || null;

  if (err instanceof ZodError) {
    status = 400;
    code = 'SOLICITUD_INVALIDA';
    message = 'Datos de entrada inválidos';
    details = err.issues.map((issue) => ({
      campo: issue.path.join('.'),
      mensaje: issue.message
    }));
  } else if (err.code === 'ER_SIGNAL_EXCEPTION' || err.errno === 1644) {
    status = 422;
    code = 'REGLA_DE_NEGOCIO';
    message = err.sqlMessage || message;
  } else if (err.code === 'ER_DUP_ENTRY') {
    status = 409;
    code = 'REGISTRO_DUPLICADO';
    message = 'El registro ya existe o entra en conflicto con un valor único';
  } else if (CODIGOS_BD.has(err.code)) {
    status = 503;
    code = 'BASE_DE_DATOS_NO_DISPONIBLE';
    message = 'No fue posible comunicarse con la base de datos';
  } else if (status >= 500) {
    code = 'ERROR_INTERNO';
    message = err.expose ? message : 'Error interno del servidor';
  }

  if (status >= 500 && !env.isProduction) {
    console.error('[error]', err);
  }

  return res.status(status).json({
    ok: false,
    error: { code, message, details }
  });
}

module.exports = errorHandler;
