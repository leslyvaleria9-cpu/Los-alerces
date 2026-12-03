const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const usuarioRepository = require('../repositories/usuario.repository');
const usuarioModel = require('../models/usuario.model');
const AppError = require('../utils/AppError');

async function login({ identificador, run, correo, password }) {
  const credencial = identificador || run || correo;
  const usuario = await usuarioRepository.findByCredential(credencial);

  if (!usuario || !usuario.activo) {
    throw AppError.unauthorized('RUN/correo o contraseña incorrectos');
  }

  const passwordValida = await bcrypt.compare(password, usuario.password_hash);

  if (!passwordValida) {
    throw AppError.unauthorized('RUN/correo o contraseña incorrectos');
  }

  const token = jwt.sign(
    {
      run: usuario.run,
      id_rol: usuario.id_rol,
      rol: usuario.nombre_rol
    },
    env.jwtSecret,
    {
      subject: String(usuario.id_usuario),
      expiresIn: env.jwtExpiresIn
    }
  );

  return {
    token,
    token_type: 'Bearer',
    expira_en: env.jwtExpiresIn,
    usuario: usuarioModel.toPublic(usuario)
  };
}

async function perfil(idUsuario) {
  const usuario = await usuarioRepository.findById(idUsuario);

  if (!usuario) {
    throw AppError.notFound('Usuario no encontrado');
  }

  return usuarioModel.toPublic(usuario);
}

module.exports = { login, perfil };
