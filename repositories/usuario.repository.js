const { pool } = require('../config/mysql');
const { normalizarRut } = require('../utils/rut');

async function findByCredential(identificador, db = pool) {
  const valor = String(identificador || '').trim();

  const [rows] = await db.execute(
    `SELECT u.id_usuario, u.run, u.correo, u.password_hash, u.id_rol,
            u.cambio_clave_obligatorio, u.activo, r.nombre_rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.correo = ? OR u.run = ? OR u.run = ?
      LIMIT 1`,
    [valor.toLowerCase(), valor, normalizarRut(valor)]
  );

  return rows[0] || null;
}

async function findById(idUsuario, db = pool) {
  const [rows] = await db.execute(
    `SELECT u.id_usuario, u.run, u.correo, u.id_rol, u.cambio_clave_obligatorio,
            u.activo, r.nombre_rol
       FROM usuario u
       JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.id_usuario = ?`,
    [idUsuario]
  );

  return rows[0] || null;
}

async function create(db, { run, correo, passwordHash, idRol, cambioClaveObligatorio = 1, activo = 1 }) {
  const [resultado] = await db.execute(
    `INSERT INTO usuario (run, correo, password_hash, id_rol, cambio_clave_obligatorio, activo)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [run, correo, passwordHash, idRol, cambioClaveObligatorio ? 1 : 0, activo ? 1 : 0]
  );

  return resultado.insertId;
}

async function updatePassword(idUsuario, passwordHash, db = pool) {
  await db.execute(
    'UPDATE usuario SET password_hash = ?, cambio_clave_obligatorio = 0 WHERE id_usuario = ?',
    [passwordHash, idUsuario]
  );
}

module.exports = { findByCredential, findById, create, updatePassword };
