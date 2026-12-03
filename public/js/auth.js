(function () {
  'use strict';

  var ROLES = {
    ADMIN: 1,
    DIRECCION: 2,
    ENTRENADOR: 3,
    CUERPO_TECNICO: 4,
    JUGADOR: 5,
    SOCIO: 6,
    TESORERO: 7
  };

  async function login(identificador, password) {
    var data = await Api.request('/auth/login', {
      method: 'POST',
      body: { identificador: identificador, password: password }
    });

    Api.setSession(data.token, data.usuario);
    return data;
  }

  function logout(target) {
    Api.clearSession();
    window.location.replace(target || '/login.html');
  }

  function requireAuth(rolesPermitidos) {
    var token = Api.getToken();
    var user = Api.getUser();

    if (!token || !user) {
      var next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace('/login.html?next=' + next);
      return null;
    }

    if (Array.isArray(rolesPermitidos) && rolesPermitidos.length > 0) {
      var permitidos = rolesPermitidos.map(Number);
      if (permitidos.indexOf(Number(user.id_rol)) === -1) {
        return { denegado: true, user: user };
      }
    }

    return user;
  }

  function rutaInicial(user) {
    if (!user) return '/login.html';
    return [ROLES.JUGADOR, ROLES.SOCIO].indexOf(Number(user.id_rol)) >= 0
      ? '/'
      : '/admin';
  }

  window.Auth = {
    login: login,
    logout: logout,
    requireAuth: requireAuth,
    rutaInicial: rutaInicial,
    ROLES: ROLES
  };
})();
