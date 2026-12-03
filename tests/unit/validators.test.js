const test = require('node:test');
const assert = require('node:assert/strict');
const { schemas } = require('../../middlewares/validate.middleware');

test('login acepta correo y contraseña válidos', () => {
  const resultado = schemas.login.safeParse({
    correo: 'socio@losalerces.cl',
    password: 'Socio123!'
  });

  assert.equal(resultado.success, true);
});

test('login exige identificador y contraseña mínima', () => {
  assert.equal(schemas.login.safeParse({ password: 'Socio123!' }).success, false);
  assert.equal(schemas.login.safeParse({ run: '12345678-5', password: '123' }).success, false);
});

test('jugador convierte id_categoria y valida fecha ISO', () => {
  const valido = schemas.jugadorCrear.safeParse({
    run: '20123456-7',
    correo: 'nuevo@losalerces.cl',
    fecha_nacimiento: '2008-05-10',
    id_categoria: '3'
  });

  assert.equal(valido.success, true);
  assert.equal(valido.data.id_categoria, 3);

  const invalido = schemas.jugadorCrear.safeParse({
    run: '20123456-7',
    correo: 'nuevo@losalerces.cl',
    fecha_nacimiento: '10-05-2008',
    id_categoria: 3
  });

  assert.equal(invalido.success, false);
});

test('pago de cuota rechaza meses fuera de rango', () => {
  const resultado = schemas.pagoCuota.safeParse({
    rut: '12345678-5',
    mes: 13,
    anio: 2026,
    monto: 15000
  });

  assert.equal(resultado.success, false);
});

test('traspaso exige tipo de operación permitido', () => {
  const resultado = schemas.traspaso.safeParse({
    id_jugador: 1,
    tipo_operacion: 'DONACION',
    club_contraparte: 'Club X',
    monto_total: 100000
  });

  assert.equal(resultado.success, false);
});
