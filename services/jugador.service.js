const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { withTransaction } = require('../config/mysql');
const usuarioRepository = require('../repositories/usuario.repository');
const jugadorRepository = require('../repositories/jugador.repository');
const jugadorModel = require('../models/jugador.model');
const AppError = require('../utils/AppError');
const { normalizarRut } = require('../utils/rut');

function esErrorDeRegla(error) {
  return error && (error.code === 'ER_SIGNAL_EXCEPTION' || error.errno === 1644);
}

async function crear(datos) {
  const password = datos.password || 'Alerces2026!';
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  try {
    const row = await withTransaction(async (connection) => {
      const idUsuario = await usuarioRepository.create(connection, {
        run: normalizarRut(datos.run),
        correo: String(datos.correo).toLowerCase(),
        passwordHash,
        idRol: 5,
        cambioClaveObligatorio: datos.password ? 0 : 1
      });

      const idJugador = await jugadorRepository.create(connection, {
        idUsuario,
        fechaNacimiento: datos.fecha_nacimiento,
        tipoJugador: datos.tipo_jugador,
        sueldoAyuda: datos.sueldo_ayuda,
        estadoHabilitacion: datos.estado_habilitacion,
        idCategoria: datos.id_categoria,
        urlFoto: datos.url_foto || null
      });

      return jugadorRepository.findById(idJugador, connection);
    });

    return jugadorModel.toPublic(row);
  } catch (error) {
    if (esErrorDeRegla(error)) {
      throw AppError.unprocessable(error.sqlMessage || 'Inscripción rechazada');
    }

    if (error.code === 'ER_DUP_ENTRY') {
      throw AppError.conflict('Ya existe un usuario registrado con ese RUN o correo');
    }

    throw error;
  }
}

async function listar() {
  const rows = await jugadorRepository.list();
  return rows.map((row) => jugadorModel.toPublic(row));
}

module.exports = { crear, listar };
