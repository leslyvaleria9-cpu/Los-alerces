(function () {
  'use strict';

  var MESES = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
  ];

  var MESES_CORTOS = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic'
  ];

  var ROLES = {
    1: 'Administrador',
    2: 'Dirección',
    3: 'Entrenador',
    4: 'Cuerpo Técnico',
    5: 'Jugador',
    6: 'Socio',
    7: 'Tesorero'
  };

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function toDate(value) {
    if (!value) return null;
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return new Date(value + 'T12:00:00');
    }
    var fecha = new Date(value);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }

  function formatClp(value) {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(Number(value || 0));
  }

  function formatFecha(value) {
    var fecha = toDate(value);
    if (!fecha) return '-';
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(fecha);
  }

  function formatFechaHora(value) {
    var fecha = toDate(value);
    if (!fecha) return '-';
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(fecha);
  }

  function partesFecha(value) {
    var fecha = toDate(value);
    if (!fecha) return { dia: '--', mes: '---' };
    return {
      dia: new Intl.DateTimeFormat('es-CL', { day: '2-digit' }).format(fecha),
      mes: MESES_CORTOS[fecha.getMonth()]
    };
  }

  function mesNombre(mes) {
    return MESES[Number(mes) - 1] || String(mes);
  }

  function badgeEstadoCuota(estado) {
    return estado === 'AL DÍA' ? 'badge--ok' : 'badge--pending';
  }

  function toast(message, type, duration) {
    var elemento = document.querySelector('[data-role="toast"]');

    if (!elemento) {
      elemento = document.createElement('div');
      elemento.className = 'toast';
      elemento.setAttribute('data-role', 'toast');
      elemento.setAttribute('role', 'status');
      elemento.setAttribute('aria-live', 'polite');
      document.body.appendChild(elemento);
    }

    elemento.textContent = String(message);
    elemento.className = 'toast toast--' + (type || 'info') + ' toast--visible';

    window.clearTimeout(toast._timer);
    toast._timer = window.setTimeout(function () {
      elemento.classList.remove('toast--visible');
    }, duration || 4200);
  }

  function partidoHtml(partido) {
    var partes = partesFecha(partido.fecha);
    var jugado = partido.estado === 'JUGADO';
    var marcador = jugado
      ? '<span class="match__marcador">' +
        escapeHtml(partido.goles_favor) +
        ' - ' +
        escapeHtml(partido.goles_contra) +
        '</span>'
      : '<span class="match__marcador match__marcador--programado">' +
        escapeHtml(partido.estado) +
        '</span>';

    return (
      '<article class="match">' +
      '<div class="match__fecha"><span class="match__dia">' +
      escapeHtml(partes.dia) +
      '</span><span class="match__mes">' +
      escapeHtml(partes.mes) +
      '</span></div>' +
      '<div class="match__info"><p class="match__rival">vs. ' +
      escapeHtml(partido.rival) +
      '</p><p class="match__meta">' +
      escapeHtml(formatFecha(partido.fecha)) +
      '</p></div>' +
      marcador +
      '</article>'
    );
  }

  function renderError(contenedor, mensaje, colspan) {
    if (!contenedor) return;
    if (contenedor.tagName === 'TBODY') {
      contenedor.innerHTML =
        '<tr><td colspan="' +
        (colspan || 5) +
        '" class="empty">' +
        escapeHtml(mensaje) +
        '</td></tr>';
      return;
    }
    contenedor.innerHTML = '<p class="empty">' + escapeHtml(mensaje) + '</p>';
  }

  window.UI = {
    escapeHtml: escapeHtml,
    formatClp: formatClp,
    formatFecha: formatFecha,
    formatFechaHora: formatFechaHora,
    mesNombre: mesNombre,
    badgeEstadoCuota: badgeEstadoCuota,
    toast: toast,
    partidoHtml: partidoHtml,
    renderError: renderError,
    ROLES: ROLES
  };
})();
