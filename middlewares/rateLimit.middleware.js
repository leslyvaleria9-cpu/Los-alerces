const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: 'DEMASIADAS_SOLICITUDES',
      message: 'Demasiados intentos de inicio de sesión. Intente nuevamente más tarde.'
    }
  }
});

module.exports = { loginLimiter };
