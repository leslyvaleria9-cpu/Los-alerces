const socioRepository = require('../repositories/socio.repository');
const pagoRepository = require('../repositories/pago.repository');
const socioModel = require('../models/socio.model');
const pagoModel = require('../models/pago.model');
const AppError = require('../utils/AppError');

async function historialCuotas(rut) {
  const socio = await socioRepository.findByRut(rut);

  if (!socio) {
    throw AppError.notFound('Socio no encontrado');
  }

  const pagos = await pagoRepository.historialBySocio(socio.id_socio);

  return {
    socio: socioModel.toPublic(socio),
    estado_cuota: socio.estado_cuota,
    pagos: pagos.map((pago) => pagoModel.toPublic(pago)),
    total_pagado: pagos.reduce((total, pago) => total + Number(pago.monto), 0)
  };
}

async function listar() {
  const rows = await socioRepository.list();
  return rows.map((row) => socioModel.toPublic(row));
}

module.exports = { historialCuotas, listar };
