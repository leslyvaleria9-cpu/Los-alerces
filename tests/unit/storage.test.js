const test = require('node:test');
const assert = require('node:assert/strict');
const storage = require('../../services/storage.service');

test('la URL local firmada valida y caduca correctamente', () => {
  const url = new URL(storage.urlLocalFirmada('comprobantes', 'ALC-2026-000001.pdf'));
  const exp = url.searchParams.get('exp');
  const sig = url.searchParams.get('sig');

  assert.equal(url.pathname, '/storage/comprobantes/ALC-2026-000001.pdf');
  assert.equal(storage.verificarFirma('comprobantes', 'ALC-2026-000001.pdf', exp, sig), true);
  assert.equal(storage.verificarFirma('comprobantes', 'otro.pdf', exp, sig), false);
  assert.equal(storage.verificarFirma('comprobantes', 'ALC-2026-000001.pdf', '1', sig), false);
});

test('rutaLocal neutraliza intentos de traversal', () => {
  const ruta = storage.rutaLocal('comprobantes', '../../evil.pdf');

  assert.ok(ruta.endsWith('evil.pdf'));
  assert.equal(ruta.includes('..'), false);
  assert.equal(ruta.includes('comprobantes'), true);
});
