const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Token de acceso ausente o mal formado'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);

    req.user = {
      id_usuario: Number(payload.sub),
      run: payload.run,
      id_rol: Number(payload.id_rol),
      rol: payload.rol
    };

    return next();
  } catch (error) {
    const mensaje = error.name === 'TokenExpiredError'
      ? 'El token de acceso ha expirado'
      : 'Token de acceso inválido';
    return next(AppError.unauthorized(mensaje));
  }
}

module.exports = authMiddleware;
