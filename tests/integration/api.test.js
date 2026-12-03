process.env.AUDIT_DISABLED = '1';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../../app');
const { pool } = require('../../config/mysql');

after(async () => {
  await pool.end();
});

test('GET /api/v1/health responde operativo', async () => {
  const respuesta = await request(app).get('/api/v1/health');

  assert.equal(respuesta.status, 200);
  assert.equal(respuesta.body.ok, true);
  assert.equal(respuesta.body.data.estado, 'operativo');
});

test('endpoint protegido sin token responde 401', async () => {
  const respuesta = await request(app).post('/api/v1/cuotas/pago').send({
    rut: '12345678-5',
    mes: 3,
    anio: 2026,
    monto: 15000
  });

  assert.equal(respuesta.status, 401);
  assert.equal(respuesta.body.ok, false);
  assert.equal(respuesta.body.error.code, 'NO_AUTENTICADO');
});

test('login valida el cuerpo antes de consultar la base', async () => {
  const respuesta = await request(app)
    .post('/api/v1/auth/login')
    .send({ password: 'Socio123!' });

  assert.equal(respuesta.status, 400);
  assert.equal(respuesta.body.error.code, 'SOLICITUD_INVALIDA');
});

test('verificación valida formato de folio y hash', async () => {
  const respuesta = await request(app).get(
    '/api/v1/cuotas/verificar?folio=ALC-2026-1&hash=abc'
  );

  assert.equal(respuesta.status, 400);
  assert.equal(respuesta.body.error.code, 'SOLICITUD_INVALIDA');
  assert.ok(Array.isArray(respuesta.body.error.details));
});

test('ruta inexistente responde 404 estandarizado', async () => {
  const respuesta = await request(app).get('/api/v1/no-existe');

  assert.equal(respuesta.status, 404);
  assert.equal(respuesta.body.error.code, 'NO_ENCONTRADO');
});

test('tabla de posiciones pública con MySQL disponible', async (t) => {
  let disponible = false;

  try {
    await pool.query('SELECT 1');
    disponible = true;
  } catch (error) {
    disponible = false;
  }

  if (!disponible) {
    t.skip('MySQL no disponible en este entorno');
    return;
  }

  const respuesta = await request(app).get('/api/v1/campeonato/tabla');

  assert.equal(respuesta.status, 200);
  assert.equal(respuesta.body.ok, true);
  assert.ok(Array.isArray(respuesta.body.data));
});
