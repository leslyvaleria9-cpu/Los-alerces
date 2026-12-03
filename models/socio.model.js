function toPublic(row) {
  if (!row) return null;

  return {
    id_socio: row.id_socio,
    id_usuario: row.id_usuario,
    run: row.run,
    correo: row.correo,
    nombre: row.nombre || null,
    estado_cuota: row.estado_cuota,
    direccion: row.direccion || null,
    telefono: row.telefono || null
  };
}

module.exports = { toPublic };
