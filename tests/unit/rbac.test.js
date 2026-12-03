process.env.AUDIT_DISABLED = '1';

const test = require('node:test');
const assert = require('node:assert/strict');
const rbacMiddleware = require('../../middlewares/rbac.middleware');

function ejecutar(middleware, req) {
  return new Promise((resolve) => {
    middleware(req, {}, (error) => resolve(error));
  });
}

test('rbac permite un rol autorizado', async () => {
  const middleware = rbacMiddleware([1, 2, 3]);
  const error = await ejecutar(middleware, {
    user: { id_usuario: 10, id_rol: 2, rol: 'Dirección' },
    originalUrl: '/api/v1/jugadores',
    method: 'POST',
    ip: '127.0.0.1'
  });

  assert.equal(error, undefined);
});

test('rbac deniega con 403 un rol no autorizado', async () => {
  const middleware = rbacMiddleware([1, 2]);
  const error = await ejecutar(middleware, {
    user: { id_usuario: 11, id_rol: 6, rol: 'Socio' },
    originalUrl: '/api/v1/traspasos',
    method: 'POST',
    ip: '127.0.0.1'
  });

  assert.ok(error);
  assert.equal(error.status, 403);
  assert.equal(error.code, 'PROHIBIDO');
});

test('rbac exige autenticación previa', async () => {
  const middleware = rbacMiddleware([1]);
  const error = await ejecutar(middleware, {
    originalUrl: '/api/v1/egresos',
    method: 'GET',
    ip: '127.0.0.1'
  });

  assert.ok(error);
  assert.equal(error.status, 401);
});
