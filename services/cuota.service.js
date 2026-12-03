const { pool } = require('../config/mysql');
const socioRepository = require('../repositories/socio.repository');
const pagoRepository = require('../repositories/pago.repository');
const pagoModel = require('../models/pago.model');
const pdfService = require('./pdf.service');
const storageService = require('./storage.service');
const { hashPago } = require('../utils/hash');
const { formatearRut } = require('../utils/rut');
const AppError = require('../utils/AppError');

function esErrorDeRegla(error) {
  return error && (error.code === 'ER_SIGNAL_EXCEPTION' || error.errno === 1644);
}

async function registrarPago({ rut, mes, anio, monto }) {
  const socio = await socioRepository.findByRut(rut);

  if (!socio) {
    throw AppError.notFound('Socio no encontrado para el RUN indicado');
  }

  let pago;

  try {
    pago = await pagoRepository.registrar(pool, {
      idSocio: socio.id_socio,
      mes,
      anio,
      monto
    });
  } catch (error) {
    if (esErrorDeRegla(error)) {
      const mensaje = error.sqlMessage || 'No fue posible registrar el pago de la cuota';
      const periodoCancelado = /ya se encuentra cancelado/i.test(mensaje);
      throw new AppError(
        periodoCancelado ? 409 : 422,
        periodoCancelado ? 'PERIODO_CANCELADO' : 'REGLA_DE_NEGOCIO',
        mensaje
      );
    }
    throw error;
  }

  const hash = hashPago({
    folio: pago.folio_comprobante,
    rut: socio.run,
    mes,
    anio,
    monto: pago.monto,
    fechaPago: pago.fecha_pago
  });

  let comprobanteUrl = null;
  let advertencia = null;

  try {
    const buffer = await pdfService.generarComprobante({
      folio: pago.folio_comprobante,
      rut: socio.run,
      nombreSocio: `Socio ${socio.run}`,
      mes,
      anio,
      monto: pago.monto,
      fechaPago: pago.fecha_pago,
      hash
    });

    comprobanteUrl = await storageService.subirComprobante(buffer, pago.folio_comprobante);
    await pagoRepository.updateComprobante(pago.id_pago, comprobanteUrl, hash);
  } catch (error) {
    advertencia = 'El pago fue registrado, pero el comprobante PDF no pudo generarse. Reintente la emisión.';
    await pagoRepository
      .updateComprobante(pago.id_pago, null, hash)
      .catch(() => undefined);
    void error;
  }

  const actualizado = await pagoRepository.findById(pago.id_pago);

  return {
    pago: pagoModel.toPublic(actualizado),
    estado_cuota: 'AL DÍA',
    comprobante_url: actualizado.url_pdf,
    hash_sha256: hash,
    advertencia
  };
}

function enmascararRut(rut) {
  const partes = formatearRut(rut).split('-');

  if (partes.length !== 2) return formatearRut(rut);

  return `**.***.${partes[0].slice(-2)}-${partes[1]}`;
}

async function verificarComprobante({ folio, hash }) {
  const pago = await pagoRepository.findByFolio(folio);

  if (!pago) {
    return {
      valido: false,
      motivo: 'FOLIO_NO_ENCONTRADO',
      folio
    };
  }

  const hashNormalizado = String(hash || '').toLowerCase();
  const hashCalculado = hashPago({
    folio: pago.folio_comprobante,
    rut: pago.run_socio,
    mes: pago.mes,
    anio: pago.anio,
    monto: pago.monto,
    fechaPago: pago.fecha_pago
  });

  const valido =
    Boolean(pago.hash_sha256) &&
    pago.hash_sha256.toLowerCase() === hashNormalizado &&
    hashCalculado === hashNormalizado;

  return {
    valido,
    motivo: valido ? null : 'HASH_NO_COINCIDE',
    folio: pago.folio_comprobante,
    periodo: `${String(pago.mes).padStart(2, '0')}/${pago.anio}`,
    monto: Number(pago.monto),
    fecha_pago: pago.fecha_pago,
    socio_rut: enmascararRut(pago.run_socio),
    hash_sha256: pago.hash_sha256,
    comprobante: pago.url_pdf ? 'DISPONIBLE' : 'PENDIENTE'
  };
}

module.exports = { registrarPago, verificarComprobante };
