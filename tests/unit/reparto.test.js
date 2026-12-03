const test = require('node:test');
const assert = require('node:assert/strict');
const { calcularReparto } = require('../../services/traspaso.service');

test('reparto 50/25/25 sobre $1.000.000', () => {
  const reparto = calcularReparto(1000000);

  assert.equal(reparto.monto_club, 500000);
  assert.equal(reparto.monto_asociacion_biobio, 250000);
  assert.equal(reparto.monto_anfa, 250000);
  assert.equal(
    reparto.monto_club + reparto.monto_asociacion_biobio + reparto.monto_anfa,
    1000000
  );
});

test('reparto conserva el total con montos decimales', () => {
  const reparto = calcularReparto(100.01);
  const suma =
    reparto.monto_club + reparto.monto_asociacion_biobio + reparto.monto_anfa;

  assert.equal(Math.round(suma * 100) / 100, 100.01);
  assert.equal(reparto.monto_club, 50.01);
  assert.equal(reparto.monto_asociacion_biobio, 25);
  assert.equal(reparto.monto_anfa, 25);
});

test('monto total se devuelve como número', () => {
  assert.equal(calcularReparto('250000').monto_total, 250000);
});
