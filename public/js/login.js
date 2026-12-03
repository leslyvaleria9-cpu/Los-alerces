(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.querySelector('[data-login-form]');
    if (!form) return;

    var alerta = document.querySelector('[data-role="login-error"]');
    var boton = document.querySelector('[data-role="login-submit"]');
    var params = new URLSearchParams(window.location.search);
    var next = params.get('next');

    if (next && (next.charAt(0) !== '/' || next.charAt(1) === '/' || next.indexOf('\\') !== -1)) {
      next = null;
    }

    function mostrarError(mensaje) {
      if (!alerta) {
        UI.toast(mensaje, 'error');
        return;
      }
      alerta.hidden = false;
      alerta.textContent = mensaje;
    }

    form.addEventListener('submit', async function (event) {
      event.preventDefault();

      if (alerta) alerta.hidden = true;

      var identificador = form.identificador.value.trim();
      var password = form.password.value;

      if (!identificador || !password) {
        mostrarError('Ingrese su RUN o correo electrónico y su contraseña.');
        return;
      }

      boton.disabled = true;
      boton.textContent = 'Ingresando…';

      try {
        var data = await Auth.login(identificador, password);
        var destino = next;

        if (!destino) {
          destino = Auth.rutaInicial(data.usuario);
        }

        window.location.replace(destino);
      } catch (error) {
        mostrarError(error.message || 'No fue posible iniciar sesión.');
        boton.disabled = false;
        boton.textContent = 'Ingresar';
      }
    });

    document.querySelectorAll('[data-demo]').forEach(function (item) {
      item.addEventListener('click', function () {
        var datos = item.getAttribute('data-demo').split('|');
        form.identificador.value = datos[0];
        form.password.value = datos[1];
        form.password.focus();
      });
    });
  });
})();
