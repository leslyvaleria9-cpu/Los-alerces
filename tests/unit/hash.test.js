const test = require('node:test');
const assert = require('node:assert/strict');
const { canonicalPayment, sha256Hex, hashPago } = require('../../utils/hash');

test('canonicalPayment normaliza RUN, mes, monto y fecha', () => {
  const canonico = canonicalPayment({
    folio: 'ALC-2026-000001',
    rut: '12.345.678-5',
    mes: 3,
    anio: 2026,
    monto: 15000,
    fechaPago: '2026-03-10T12:00:00.000Z'
  });

  assert.equal(
    canonico,
    'ALC-2026-000001|12345678-5|03|2026|15000.00|2026-03-10T12:00:00.000Z'
  );
});

test('hashPago es determinista y entrega 64 caracteres hexadecimales', () => {
  const datos = {
    folio: 'ALC-2026-000002',
    rut: '12345678-5',
    mes: 4,
    anio: 2026,
    monto: 15000,
    fechaPago: '2026-04-05T15:30:00.000Z'
  };

  const primero = hashPago(datos);
  const segundo = hashPago(datos);

  assert.equal(primero, segundo);
  assert.match(primero, /^[a-f0-9]{64}$/);
});

test('hashPago cambia cuando cambia el monto', () => {
  const base = {
    folio: 'ALC-2026-000003',
    rut: '12345678-5',
    mes: 5,
    anio: 2026,
    monto: 15000,
    fechaPago: '2026-05-05T15:30:00.000Z'
  };

  assert.notEqual(hashPago(base), hashPago({ ...base, monto: 16000 }));
});

test('sha256Hex coincide con el vector conocido de "abc"', () => {
  assert.equal(
    sha256Hex('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  );
});
