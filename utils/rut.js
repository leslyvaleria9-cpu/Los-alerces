function normalizarRut(rut) {
  if (rut === undefined || rut === null) return '';
  return String(rut).replace(/[.\s]/g, '').toUpperCase();
}

function formatearRut(rut) {
  const normalizado = normalizarRut(rut).replace(/-/g, '');
  if (normalizado.length < 2) return normalizado;

  const cuerpo = normalizado.slice(0, -1);
  const dv = normalizado.slice(-1);
  const conPuntos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${conPuntos}-${dv}`;
}

module.exports = { normalizarRut, formatearRut };
