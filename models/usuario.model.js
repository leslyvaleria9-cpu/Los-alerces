function toPublic(row) {
  if (!row) return null;

  return {
    id_usuario: row.id_usuario,
    run: row.run,
    correo: row.correo,
    id_rol: row.id_rol,
    rol: row.nombre_rol,
    cambio_clave_obligatorio: Boolean(row.cambio_clave_obligatorio),
    activo: row.activo === undefined ? true : Boolean(row.activo)
  };
}

module.exports = { toPublic };
