(function () {
  'use strict';

  var ROLES_ADMIN = [1, 2, 3, 4, 7];

  function qs(selector) {
    return document.querySelector(selector);
  }

  function qsa(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function esc(value) {
    return UI.escapeHtml(value);
  }

  function numero(valor) {
    if (valor === '' || valor === null || valor === undefined) return undefined;
    var n = Number(valor);
    return Number.isFinite(n) ? n : undefined;
  }

  function datosFormulario(form) {
    var datos = {};
    new FormData(form).forEach(function (valor, clave) {
      datos[clave] = typeof valor === 'string' ? valor.trim() : valor;
    });
    return datos;
  }

  function cambiarBoton(boton, deshabilitado, texto) {
    if (!boton) return;
    boton.disabled = deshabilitado;
    if (texto) boton.textContent = texto;
  }

  function manejarError(error, contenedor, mensaje, colspan) {
    if (error.status === 401) {
      Auth.logout('/login.html');
      return;
    }
    UI.renderError(contenedor, error.message || mensaje, colspan);
  }

  document.addEventListener('DOMContentLoaded', function () {
    var user = Auth.requireAuth();

    if (!user) return;

    var rol = Number(user.id_rol);
    var rolNombre = UI.ROLES[rol] || 'Usuario';

    var rolEl = qs('[data-role="admin-user-rol"]');
    var runEl = qs('[data-role="admin-user-run"]');
    if (rolEl) rolEl.textContent = rolNombre;
    if (runEl) runEl.textContent = user.run;

    qsa('[data-action="logout"]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        Auth.logout('/login.html');
      });
    });

    var denegado = user.denegado || ROLES_ADMIN.indexOf(rol) === -1;

    if (denegado) {
      var cajaDenegado = qs('[data-role="admin-denied"]');
      if (cajaDenegado) cajaDenegado.hidden = false;
      qsa('[data-admin-view]').forEach(function (seccion) {
        seccion.classList.remove('admin__section--active');
      });
      return;
    }

    qsa('[data-require-roles]').forEach(function (elemento) {
      var permitidos = (elemento.getAttribute('data-require-roles') || '')
        .split(',')
        .map(Number);
      if (permitidos.indexOf(rol) === -1) {
        elemento.hidden = true;
      }
    });

    function activar(tab) {
      qsa('[data-admin-tab]').forEach(function (boton) {
        boton.classList.toggle('admin__nav-item--active', boton.getAttribute('data-admin-tab') === tab);
      });

      qsa('[data-admin-view]').forEach(function (seccion) {
        seccion.classList.toggle('admin__section--active', seccion.getAttribute('data-admin-view') === tab);
      });

      if (tab === 'jugadores') cargarJugadores();
      if (tab === 'traspasos') cargarTraspasos();
      if (tab === 'campeonato') cargarCampeonato();
      if (tab === 'egresos') cargarEgresos();

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cargarJugadores() {
      var tbody = qs('#tabla-jugadores');
      if (!tbody) return;

      Api.request('/jugadores')
        .then(function (jugadores) {
          if (!jugadores.length) {
            UI.renderError(tbody, 'Aún no hay jugadores registrados.', 5);
            return;
          }

          tbody.innerHTML = jugadores
            .map(function (jugador) {
              var clase = jugador.estado_habilitacion === 'HABILITADO'
                ? 'badge--ok'
                : jugador.estado_habilitacion === 'SUSPENDIDO'
                  ? 'badge--pending'
                  : 'badge--danger';

              return (
                '<tr>' +
                '<td class="mono">' + esc(jugador.run) + '</td>' +
                '<td>' + esc(jugador.nombre_categoria || '-') + '</td>' +
                '<td>' + esc(UI.formatFecha(jugador.fecha_nacimiento)) + '</td>' +
                '<td>' + esc(jugador.tipo_jugador) + '</td>' +
                '<td><span class="badge ' + clase + '">' + esc(jugador.estado_habilitacion) + '</span></td>' +
                '</tr>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          manejarError(error, tbody, 'No fue posible cargar el plantel.', 5);
        });
    }

    function cargarTraspasos() {
      var tbody = qs('#tabla-traspasos');
      if (!tbody) return;

      Api.request('/traspasos')
        .then(function (traspasos) {
          if (!traspasos.length) {
            UI.renderError(tbody, 'Sin operaciones registradas.', 7);
            return;
          }

          tbody.innerHTML = traspasos
            .map(function (traspaso) {
              return (
                '<tr>' +
                '<td>' + traspaso.id_jugador + '</td>' +
                '<td>' + esc(traspaso.tipo_operacion) + '</td>' +
                '<td>' + esc(traspaso.club_contraparte) + '</td>' +
                '<td>' + esc(UI.formatClp(traspaso.monto_total)) + '</td>' +
                '<td>' + esc(UI.formatClp(traspaso.monto_club)) + '</td>' +
                '<td>' + esc(UI.formatClp(traspaso.monto_asociacion_biobio)) + '</td>' +
                '<td>' + esc(UI.formatClp(traspaso.monto_anfa)) + '</td>' +
                '</tr>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          manejarError(error, tbody, 'No fue posible cargar los traspasos.', 7);
        });
    }

    function cargarEgresos() {
      var tbody = qs('#tabla-egresos');
      if (!tbody) return;

      Api.request('/egresos')
        .then(function (egresos) {
          if (!egresos.length) {
            UI.renderError(tbody, 'Sin egresos registrados.', 5);
            return;
          }

          tbody.innerHTML = egresos
            .map(function (egreso) {
              var hash = egreso.hash_sha256 ? egreso.hash_sha256.slice(0, 14) + '…' : '-';
              return (
                '<tr>' +
                '<td>' + esc(egreso.tipo_egreso) + '</td>' +
                '<td>' + esc(UI.formatClp(egreso.monto)) + '</td>' +
                '<td>' + esc(UI.formatClp(egreso.valor_utm)) + '</td>' +
                '<td>' + esc(UI.formatFecha(egreso.fecha_egreso)) + '</td>' +
                '<td class="mono">' + esc(hash) + '</td>' +
                '</tr>'
              );
            })
            .join('');
        })
        .catch(function (error) {
          manejarError(error, tbody, 'No fue posible cargar los egresos.', 5);
        });
    }

    function cargarCampeonato() {
      var tbody = qs('#tabla-campeonato');
      var lista = qs('[data-role="admin-partidos"]');

      Promise.all([Api.request('/campeonato/tabla'), Api.request('/campeonato/partidos')])
        .then(function (resultados) {
          var tabla = resultados[0];
          var partidos = resultados[1];

          if (tbody) {
            if (!tabla.length) {
              UI.renderError(tbody, 'Sin datos de tabla.', 5);
            } else {
              tbody.innerHTML = tabla
                .map(function (equipo) {
                  var dg = equipo.dg > 0 ? '+' + equipo.dg : String(equipo.dg);
                  return (
                    '<tr class="' + (equipo.es_local ? 'fila-local' : '') + '">' +
                    '<td>' + equipo.posicion + '</td>' +
                    '<td class="table__club">' + esc(equipo.nombre_club) + '</td>' +
                    '<td>' + equipo.pj + '</td>' +
                    '<td>' + dg + '</td>' +
                    '<td><strong>' + equipo.puntos + '</strong></td>' +
                    '</tr>'
                  );
                })
                .join('');
            }
          }

          if (lista) {
            if (!partidos.length) {
              UI.renderError(lista, 'Sin partidos registrados.');
            } else {
              lista.innerHTML = partidos
                .slice(0, 6)
                .map(function (partido) { return UI.partidoHtml(partido); })
                .join('');
            }
          }
        })
        .catch(function (error) {
          if (error.status === 401) {
            Auth.logout('/login.html');
            return;
          }
          if (tbody) UI.renderError(tbody, error.message, 5);
          if (lista) UI.renderError(lista, error.message);
        });
    }

    function renderReparto(contenedor, monto) {
      if (!contenedor) return;

      if (!(monto > 0)) {
        contenedor.innerHTML = '<p class="empty">Ingrese un monto para ver el reparto.</p>';
        return;
      }

      var club = Math.round(monto * 0.5 * 100) / 100;
      var asociacion = Math.round(monto * 0.25 * 100) / 100;
      var anfa = Math.round(monto * 0.25 * 100) / 100;

      contenedor.innerHTML =
        '<div class="reparto-preview">' +
        '<div><span>Club 50%</span><strong>' + esc(UI.formatClp(club)) + '</strong></div>' +
        '<div><span>Asociación Biobío 25%</span><strong>' + esc(UI.formatClp(asociacion)) + '</strong></div>' +
        '<div><span>ANFA 25%</span><strong>' + esc(UI.formatClp(anfa)) + '</strong></div>' +
        '</div>';
    }

    function renderCuota(data) {
      var contenedor = qs('[data-role="cuota-resultado"]');
      if (!contenedor) return;

      var pago = data.pago;
      var filas = [
        ['Folio', pago.folio_comprobante],
        ['Periodo', UI.mesNombre(pago.mes) + ' ' + pago.anio],
        ['Monto', UI.formatClp(pago.monto)],
        ['Fecha de pago', UI.formatFechaHora(pago.fecha_pago)],
        ['Estado del socio', data.estado_cuota]
      ];

      var html =
        '<p class="result__confirmacion"><span class="result__check">OK</span>Pago registrado</p>';

      html += filas
        .map(function (fila) {
          return (
            '<dl class="result__fila"><dt>' +
            esc(fila[0]) +
            '</dt><dd>' +
            esc(fila[1]) +
            '</dd></dl>'
          );
        })
        .join('');

      html += '<p class="result__hash">SHA-256: ' + esc(data.hash_sha256) + '</p>';

      if (data.comprobante_url) {
        var verificarUrl =
          '/verificar?folio=' +
          encodeURIComponent(pago.folio_comprobante) +
          '&hash=' +
          encodeURIComponent(data.hash_sha256);

        html +=
          '<div class="result__acciones">' +
          '<a class="btn btn--primary btn--small" href="' + esc(data.comprobante_url) + '" target="_blank" rel="noopener">Descargar comprobante PDF</a>' +
          '<a class="btn btn--ghost btn--small" href="' + esc(verificarUrl) + '" target="_blank" rel="noopener">Verificar documento</a>' +
          '</div>';
      }

      if (data.advertencia) {
        html += '<p class="result__aviso">' + esc(data.advertencia) + '</p>';
      }

      contenedor.innerHTML = html;
    }

    function configurarFormularios() {
      var formJugador = qs('#form-jugador');

      if (formJugador) {
        formJugador.addEventListener('submit', async function (event) {
          event.preventDefault();
          var boton = event.submitter || formJugador.querySelector('button[type="submit"]');
          var datos = datosFormulario(formJugador);

          var payload = {
            run: datos.run,
            correo: datos.correo,
            fecha_nacimiento: datos.fecha_nacimiento,
            id_categoria: numero(datos.id_categoria),
            tipo_jugador: datos.tipo_jugador,
            estado_habilitacion: datos.estado_habilitacion,
            sueldo_ayuda: numero(datos.sueldo_ayuda)
          };

          if (datos.password) payload.password = datos.password;

          cambiarBoton(boton, true, 'Registrando…');

          try {
            var jugador = await Api.request('/jugadores', { method: 'POST', body: payload });
            UI.toast('Jugador ' + jugador.run + ' registrado correctamente.', 'success');
            formJugador.reset();
            await cargarJugadores();
          } catch (error) {
            UI.toast(error.message || 'No fue posible registrar el jugador.', 'error', 8000);
          } finally {
            cambiarBoton(boton, false, 'Registrar jugador');
          }
        });
      }

      var formCuota = qs('#form-cuota');

      if (formCuota) {
        var anioInput = formCuota.querySelector('[name="anio"]');
        if (anioInput) anioInput.value = new Date().getFullYear();

        formCuota.addEventListener('submit', async function (event) {
          event.preventDefault();
          var boton = event.submitter || formCuota.querySelector('button[type="submit"]');
          var datos = datosFormulario(formCuota);

          cambiarBoton(boton, true, 'Registrando…');

          try {
            var data = await Api.request('/cuotas/pago', {
              method: 'POST',
              body: {
                rut: datos.rut,
                mes: numero(datos.mes),
                anio: numero(datos.anio),
                monto: numero(datos.monto)
              }
            });

            renderCuota(data);
            UI.toast('Pago registrado. Folio ' + data.pago.folio_comprobante, 'success', 6000);
            formCuota.reset();
            if (anioInput) anioInput.value = new Date().getFullYear();
          } catch (error) {
            contenedorCuotaError(error);
            UI.toast(error.message || 'No fue posible registrar el pago.', 'error', 8000);
          } finally {
            cambiarBoton(boton, false, 'Registrar y emitir comprobante');
          }
        });
      }

      var formTraspaso = qs('#form-traspaso');
      var preview = qs('[data-role="traspaso-preview"]');

      if (formTraspaso) {
        var montoTraspaso = formTraspaso.querySelector('[name="monto_total"]');

        if (montoTraspaso) {
          montoTraspaso.addEventListener('input', function () {
            renderReparto(preview, Number(montoTraspaso.value));
          });
        }

        formTraspaso.addEventListener('submit', async function (event) {
          event.preventDefault();
          var boton = event.submitter || formTraspaso.querySelector('button[type="submit"]');
          var datos = datosFormulario(formTraspaso);

          cambiarBoton(boton, true, 'Procesando…');

          try {
            var traspaso = await Api.request('/traspasos', {
              method: 'POST',
              body: {
                id_jugador: numero(datos.id_jugador),
                tipo_operacion: datos.tipo_operacion,
                club_contraparte: datos.club_contraparte,
                monto_total: numero(datos.monto_total)
              }
            });

            UI.toast(
              'Traspaso registrado. Club ' +
                UI.formatClp(traspaso.monto_club) +
                ' · Biobío ' +
                UI.formatClp(traspaso.monto_asociacion_biobio) +
                ' · ANFA ' +
                UI.formatClp(traspaso.monto_anfa),
              'success',
              8000
            );

            formTraspaso.reset();
            renderReparto(preview, 0);
            await cargarTraspasos();
          } catch (error) {
            UI.toast(error.message || 'No fue posible procesar el traspaso.', 'error', 8000);
          } finally {
            cambiarBoton(boton, false, 'Procesar traspaso');
          }
        });
      }

      var formEgreso = qs('#form-egreso');

      if (formEgreso) {
        formEgreso.addEventListener('submit', async function (event) {
          event.preventDefault();
          var boton = event.submitter || formEgreso.querySelector('button[type="submit"]');
          var datos = datosFormulario(formEgreso);

          cambiarBoton(boton, true, 'Registrando…');

          try {
            var egreso = await Api.request('/egresos', {
              method: 'POST',
              body: {
                tipo_egreso: datos.tipo_egreso,
                monto: numero(datos.monto),
                valor_utm: numero(datos.valor_utm)
              }
            });

            UI.toast('Egreso registrado por ' + UI.formatClp(egreso.monto), 'success');
            formEgreso.reset();
            await cargarEgresos();
          } catch (error) {
            UI.toast(error.message || 'No fue posible registrar el egreso.', 'error', 8000);
          } finally {
            cambiarBoton(boton, false, 'Registrar egreso');
          }
        });
      }
    }

    function contenedorCuotaError(error) {
      var contenedor = qs('[data-role="cuota-resultado"]');
      if (!contenedor) return;
      contenedor.innerHTML =
        '<p class="result__error">' + esc(error.message || 'No fue posible registrar el pago.') + '</p>';
    }

    qsa('[data-admin-tab]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        activar(boton.getAttribute('data-admin-tab'));
      });
    });

    qsa('[data-refresh]').forEach(function (boton) {
      boton.addEventListener('click', function () {
        var destino = boton.getAttribute('data-refresh');
        if (destino === 'jugadores') cargarJugadores();
        if (destino === 'traspasos') cargarTraspasos();
        if (destino === 'campeonato') cargarCampeonato();
        if (destino === 'egresos') cargarEgresos();
      });
    });

    configurarFormularios();

    var visibles = qsa('[data-admin-tab]').filter(function (boton) {
      return !boton.hidden;
    });

    activar(visibles.length ? visibles[0].getAttribute('data-admin-tab') : 'campeonato');
  });
})();
