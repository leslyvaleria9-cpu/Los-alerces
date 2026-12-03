const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizarRut, formatearRut } = require('../../utils/rut');

test('normalizarRut elimina puntos y espacios y conserva el guion', () => {
  assert.equal(normalizarRut('12.345.678-5'), '12345678-5');
  assert.equal(normalizarRut(' 12345678-5 '), '12345678-5');
  assert.equal(normalizarRut('12.345.678-K'), '12345678-K');
});

test('formatearRut no duplica el guion en RUN ya formateados', () => {
  assert.equal(formatearRut('12345678-5'), '12.345.678-5');
  assert.equal(formatearRut('12.345.678-5'), '12.345.678-5');
  assert.equal(formatearRut('123456785'), '12.345.678-5');
});

test('formatearRut maneja RUN cortos sin fallar', () => {
  assert.equal(formatearRut('5'), '5');
  assert.equal(formatearRut(''), '');
});
