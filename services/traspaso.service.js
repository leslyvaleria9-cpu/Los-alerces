const { pool } = require('../config/mysql');
const traspasoRepository = require('../repositories/traspaso.repository');
const traspasoModel = require('../models/traspaso.model');
const AppError = require('../utils/AppError');

function calcularReparto(montoTotal) {
  const monto = Number(montoTotal);

  return {
    monto_total: monto,
    monto_club: Math.round(monto * 0.5 * 100) / 100,
    monto_asociacion_biobio: Math.round(monto * 0.25 * 100) / 100,
    monto_anfa: Math.round(monto * 0.25 * 100) / 100
  };
}

async function procesar({ id_jugador, tipo_operacion, club_contraparte, monto_total }) {
  try {
    const row = await traspasoRepository.procesar(pool, {
      idJugador: id_jugador,
      tipoOperacion: tipo_operacion,
      clubContraparte: club_contraparte,
      montoTotal: monto_total
    });

    return traspasoModel.toPublic(row);
  } catch (error) {
    if (error && (error.code === 'ER_SIGNAL_EXCEPTION' || error.errno === 1644)) {
      throw AppError.unprocessable(error.sqlMessage || 'No fue posible procesar el traspaso');
    }
    throw error;
  }
}

async function listar() {
  const rows = await traspasoRepository.list();
  return rows.map((row) => traspasoModel.toPublic(row));
}

module.exports = { procesar, listar, calcularReparto };
