(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var user = Auth.requireAuth();

    if (!user) return;
    if (user.denegado) {
      window.location.replace('/');
      return;
    }

    var saludo = document.querySelector('[data-role="saludo"]');
    if (saludo) {
      var nombreRol = UI.ROLES[user.id_rol] || 'socio';
      saludo.textContent = 'Hola, ' + (Number(user.id_rol) === 6 ? 'socio' : nombreRol.toLowerCase());
    }

    var botonSalir = document.querySelector('[data-action="logout"]');
    if (botonSalir) {
      botonSalir.addEventListener('click', function () {
        Auth.logout('/login.html');
      });
    }

    function manejarError(error, contenedor, mensaje, colspan) {
      if (error.status === 401) {
        Auth.logout('/login.html');
        return;
      }
      UI.renderError(contenedor, error.message || mensaje, colspan);
    }

    function aplicarEstadoCuota(estado) {
      var hero = document.querySelector('[data-role="hero-cuota"]');
      var badge = document.querySelector('[data-role="cuota-badge"]');
      var nav = document.querySelector('[data-role="nav-cuota-badge"]');

      var clase = estado === 'AL DÍA'
        ? 'badge badge--ok'
        : estado === 'PENDIENTE'
          ? 'badge badge--pending'
          : 'badge badge--info';

      var texto = estado || 'Sin registro';

      [hero, badge].forEach(function (el) {
        if (!el) return;
        el.className = clase;
        el.textContent = texto;
      });

      if (nav) {
        if (estado) {
          nav.hidden = false;
          nav.textContent = estado === 'AL DÍA' ? 'Al día' : 'Pendiente';
          nav.className = 'app-nav__badge' + (estado === 'AL DÍA' ? ' app-nav__badge--ok' : '');
        } else {
          nav.hidden = true;
        }
      }
    }

    function cargarCuota() {
      var contenedor = document.querySelector('[data-role="historial"]');
      var periodo = document.querySelector('[data-role="cuota-periodo"]');
      var nota = document.querySelector('[data-role="cuota-nota"]');

      Api.request('/socios/' + encodeURIComponent(user.run) + '/cuotas')
        .then(function (data) {
          aplicarEstadoCuota(data.estado_cuota);

          if (periodo) {
            periodo.textContent = data.pagos.length
              ? data.pagos[0].periodo
              : 'Sin pagos registrados';
          }

          if (nota) {
            nota.textContent = 'Total pagado: ' + UI.formatClp(data.total_pagado);
          }

          if (!contenedor) return;

          if (!data.pagos.length) {
            contenedor.innerHTML = '<p class="empty">Aún no registra pagos de cuota.</p>';
            return;
          }

          contenedor.innerHTML = data.pagos
            .map(function (pago) {
              var enlace = pago.url_pdf
                ? '<a class="pago__link" href="' +
                  UI.escapeHtml(pago.url_pdf) +
                  '" target="_blank" rel="noopener">Ver comprobante</a>'
                : '<span class="pago__link text-suave">Sin PDF</span>';

              var hash = pago.hash_sha256
                ? '<span class="pago__hash">SHA-256: ' + UI.escapeHtml(pago.hash_sha256) + '</span>'
                : '';

              return (
                '<article class="pago">' +
                '<span class="pago__periodo">' +
                UI.escapeHtml(UI.mesNombre(pago.mes) + ' ' + pago.anio) +
                '</span>' +
                '<span class="pago__monto">' +
                UI.escapeHtml(UI.formatClp(pago.monto)) +
                '</span>' +
                '<span class="pago__meta">Folio ' +
                UI.escapeHtml(pago.folio_comprobante) +
                ' · ' +
                UI.escapeHtml(UI.formatFecha(pago.fecha_pago)) +
                '</span>' +
                enlace +
                hash +
                '</article>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          if (error.status === 404) {
            aplicarEstadoCuota(null);
            if (periodo) periodo.textContent = 'No aplica';
            if (nota) nota.textContent = 'Tu perfil no registra cuota de socio.';
            if (contenedor) {
              contenedor.innerHTML = '<p class="empty">No hay cuotas de socio asociadas a este usuario.</p>';
            }
            return;
          }
          manejarError(error, contenedor, 'No fue posible cargar el estado de la cuota.');
        });
    }

    function cargarTabla() {
      var tbody = document.querySelector('[data-role="tabla-body"]');

      Api.request('/campeonato/tabla')
        .then(function (rows) {
          if (!tbody) return;

          if (!rows.length) {
            UI.renderError(tbody, 'Sin datos de tabla disponibles.', 5);
            return;
          }

          tbody.innerHTML = rows
            .map(function (equipo) {
              var dg = equipo.dg > 0 ? '+' + equipo.dg : String(equipo.dg);
              return (
                '<tr class="' + (equipo.es_local ? 'fila-local' : '') + '">' +
                '<td>' + equipo.posicion + '</td>' +
                '<td class="table__club">' + UI.escapeHtml(equipo.nombre_club) + '</td>' +
                '<td>' + equipo.pj + '</td>' +
                '<td>' + dg + '</td>' +
                '<td><strong>' + equipo.puntos + '</strong></td>' +
                '</tr>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          manejarError(error, tbody, 'No fue posible cargar la tabla de posiciones.', 5);
        });
    }

    function cargarPartidos() {
      var contenedor = document.querySelector('[data-role="lista-partidos"]');

      Api.request('/campeonato/partidos')
        .then(function (partidos) {
          if (!contenedor) return;

          if (!partidos.length) {
            UI.renderError(contenedor, 'Sin partidos programados.');
            return;
          }

          var programados = partidos
            .filter(function (partido) { return partido.estado === 'PROGRAMADO'; })
            .sort(function (a, b) { return new Date(a.fecha) - new Date(b.fecha); })
            .slice(0, 4);

          var mostrar = programados.length ? programados : partidos.slice(0, 4);
          contenedor.innerHTML = mostrar.map(function (p) { return UI.partidoHtml(p); }).join('');
        })
        .catch(function (error) {
          manejarError(error, contenedor, 'No fue posible cargar el calendario.');
        });
    }

    function cargarEstadisticas() {
      Api.request('/campeonato/estadisticas')
        .then(function (data) {
          var resumen = data.resumen_equipo;
          var diferencia = resumen.diferencia;

          var campos = {
            'stat-gf': resumen.goles_favor,
            'stat-gc': resumen.goles_contra,
            'stat-dg': diferencia > 0 ? '+' + diferencia : String(diferencia),
            'stat-partidos': resumen.partidos_jugados,
            'stat-posicion': data.posicion ? data.posicion.posicion + '°' : '-'
          };

          Object.keys(campos).forEach(function (rol) {
            var el = document.querySelector('[data-role="' + rol + '"]');
            if (el) el.textContent = String(campos[rol]);
          });

          var lista = document.querySelector('[data-role="goleadores"]');
          if (!lista) return;

          if (!data.goleadores.length) {
            lista.innerHTML = '<li class="empty">Sin goles registrados en la temporada.</li>';
            return;
          }

          lista.innerHTML = data.goleadores
            .map(function (jugador, indice) {
              return (
                '<li class="scorer">' +
                '<span class="scorer__pos">' + (indice + 1) + '</span>' +
                '<span class="scorer__nombre">Jugador ' + UI.escapeHtml(jugador.run) + '</span>' +
                '<span class="scorer__goles">' + jugador.goles + ' <span>goles</span></span>' +
                '</li>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          manejarError(
            error,
            document.querySelector('[data-role="goleadores"]'),
            'No fue posible cargar las estadísticas.'
          );
        });
    }

    function activar(tab) {
      document.querySelectorAll('[data-view]').forEach(function (vista) {
        vista.classList.toggle('view--active', vista.getAttribute('data-view') === tab);
      });

      document.querySelectorAll('[data-tab]').forEach(function (boton) {
        var activo = boton.getAttribute('data-tab') === tab;
        boton.classList.toggle('app-nav__item--active', activo);

        if (activo) {
          boton.setAttribute('aria-current', 'page');
        } else {
          boton.removeAttribute('aria-current');
        }
      });

      if (tab === 'tabla') cargarTabla();
      if (tab === 'cuota') cargarCuota();
      if (tab === 'estadisticas') cargarEstadisticas();

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-tab]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        activar(boton.getAttribute('data-tab'));
      });
    });

    aplicarEstadoCuota(null);
    cargarCuota();
    cargarTabla();
    cargarPartidos();
    cargarEstadisticas();
  });
})();
