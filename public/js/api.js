(function () {
  'use strict';

  var TOKEN_KEY = 'alerces.token';
  var USER_KEY = 'alerces.user';
  var BASE = '/api/v1';

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch (error) {
      return null;
    }
  }

  function setSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  async function request(path, options) {
    var config = options || {};
    var headers = Object.assign(
      { 'Content-Type': 'application/json' },
      config.headers || {}
    );
    var token = getToken();

    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }

    var response;

    try {
      response = await fetch(BASE + path, {
        method: config.method || 'GET',
        headers: headers,
        body: config.body === undefined ? undefined : JSON.stringify(config.body)
      });
    } catch (error) {
      var networkError = new Error('No fue posible conectar con el servidor');
      networkError.code = 'RED';
      throw networkError;
    }

    var payload = null;

    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }

    if (!response.ok) {
      var apiError = new Error(
        (payload && payload.error && payload.error.message) || 'Error ' + response.status
      );
      apiError.status = response.status;
      apiError.code = (payload && payload.error && payload.error.code) || 'ERROR';
      apiError.details = (payload && payload.error && payload.error.details) || null;

      if (response.status === 401 && path.indexOf('/auth/login') !== 0) {
        clearSession();
      }

      throw apiError;
    }

    return payload ? payload.data : null;
  }

  window.Api = {
    request: request,
    getToken: getToken,
    getUser: getUser,
    setSession: setSession,
    clearSession: clearSession
  };
})();
