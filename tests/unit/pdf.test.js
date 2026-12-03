const test = require('node:test');
const assert = require('node:assert/strict');
const pdfService = require('../../services/pdf.service');

test('genera un comprobante PDF válido con QR y hash', async () => {
  const buffer = await pdfService.generarComprobante({
    folio: 'ALC-2026-000001',
    rut: '12345678-5',
    nombreSocio: 'Socio 12345678-5',
    mes: 3,
    anio: 2026,
    monto: 15000,
    fechaPago: new Date('2026-03-10T12:00:00.000Z'),
    hash: 'a'.repeat(64)
  });

  assert.ok(Buffer.isBuffer(buffer));
  assert.ok(buffer.length > 2000);
  assert.equal(buffer.subarray(0, 5).toString('utf8'), '%PDF-');
});

test('formatoClp entrega moneda chilena', () => {
  const texto = pdfService.formatoClp(15000).replace(/\s/g, '');
  assert.ok(texto.includes('15.000'));
});
