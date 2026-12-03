const crypto = require('crypto');
const { normalizarRut } = require('./rut');

function canonicalPayment({ folio, rut, mes, anio, monto, fechaPago }) {
  const fecha = new Date(fechaPago);
  const fechaIso = Number.isNaN(fecha.getTime()) ? String(fechaPago) : fecha.toISOString();

  return [
    String(folio || ''),
    normalizarRut(rut),
    String(Number(mes)).padStart(2, '0'),
    String(anio),
    Number(monto).toFixed(2),
    fechaIso
  ].join('|');
}

function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input), 'utf8').digest('hex');
}

function hashPago(datos) {
  return sha256Hex(canonicalPayment(datos));
}

function hashEgreso({ tipo_egreso, monto, valor_utm, fecha_egreso }) {
  const fecha = new Date(fecha_egreso);
  const fechaIso = Number.isNaN(fecha.getTime()) ? String(fecha_egreso) : fecha.toISOString();
  return sha256Hex([tipo_egreso, Number(monto).toFixed(2), Number(valor_utm).toFixed(2), fechaIso].join('|'));
}

module.exports = { canonicalPayment, sha256Hex, hashPago, hashEgreso };
