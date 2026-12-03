(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var params = new URLSearchParams(window.location.search);
    var folio = params.get('folio');
    var hash = params.get('hash');

    var estadoEl = document.querySelector('[data-role="verify-estado"]');
    var folioEl = document.querySelector('[data-role="verify-folio"]');
    var periodoEl = document.querySelector('[data-role="verify-periodo"]');
    var montoEl = document.querySelector('[data-role="verify-monto"]');
    var fechaEl = document.querySelector('[data-role="verify-fecha"]');
    var socioEl = document.querySelector('[data-role="verify-socio"]');
    var hashEl = document.querySelector('[data-role="verify-hash"]');

    function estado(texto, tipo) {
      if (!estadoEl) return;
      estadoEl.textContent = texto;
      estadoEl.className = 'verify__estado verify__estado--' + tipo;
    }

    function texto(elemento, valor) {
      if (elemento) elemento.textContent = valor;
    }

    if (!folio || !hash) {
      estado('El enlace no contiene folio y hash de verificación.', 'invalido');
      return;
    }

    texto(folioEl, folio);
    texto(hashEl, hash);
    estado('Verificando el comprobante...', 'pendiente');

    Api.request(
      '/cuotas/verificar?folio=' +
        encodeURIComponent(folio) +
        '&hash=' +
        encodeURIComponent(hash)
    )
      .then(function (data) {
        texto(folioEl, data.folio);
        texto(periodoEl, data.periodo || '-');
        texto(
          montoEl,
          new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP',
            maximumFractionDigits: 0
          }).format(Number(data.monto || 0))
        );
        texto(
          fechaEl,
          data.fecha_pago
            ? new Intl.DateTimeFormat('es-CL', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }).format(new Date(data.fecha_pago))
            : '-'
        );
        texto(socioEl, data.socio_rut || '-');
        texto(hashEl, data.hash_sha256 || hash);

        if (data.valido) {
          estado('Comprobante válido y registrado en el club.', 'valido');
          return;
        }

        estado(
          data.motivo === 'FOLIO_NO_ENCONTRADO'
            ? 'El folio no existe en los registros del club.'
            : 'El hash no coincide con el comprobante registrado.',
          'invalido'
        );
      })
      .catch(function (error) {
        estado(error.message || 'No fue posible verificar el comprobante.', 'invalido');
      });
  });
})();
