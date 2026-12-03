function toDateOnly(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
}

function toPublic(row) {
  if (!row) return null;

  return {
    id_jugador: row.id_jugador,
    id_usuario: row.id_usuario,
    run: row.run,
    correo: row.correo,
    fecha_nacimiento: toDateOnly(row.fecha_nacimiento),
    tipo_jugador: row.tipo_jugador,
    sueldo_ayuda: Number(row.sueldo_ayuda || 0),
    estado_habilitacion: row.estado_habilitacion,
    id_categoria: row.id_categoria,
    nombre_categoria: row.nombre_categoria || null,
    url_foto: row.url_foto || null
  };
}

module.exports = { toPublic, toDateOnly };
