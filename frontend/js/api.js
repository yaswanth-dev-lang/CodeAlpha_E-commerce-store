/* ==========================================================================
   NovaMart REST API Client
   ========================================================================== */

(function () {
  const BASE_URL = window.location.protocol === 'file:'
    ? 'http://localhost:5000/api'
    : `${window.location.origin}/api`;

  function getToken(isAdmin = false) {
    return localStorage.getItem(isAdmin ? 'nm_admin_token' : 'nm_token');
  }

  async function request(endpoint, options = {}) {
    const { method = 'GET', body = null, isAdmin = false, headers = {} } = options;
    const token = getToken(isAdmin);
    const reqHeaders = { ...headers };

    if (!(body instanceof FormData)) {
      reqHeaders['Content-Type'] = 'application/json';
    }
    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
      response = await fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers: reqHeaders,
        body: body instanceof FormData ? body : body !== null ? JSON.stringify(body) : undefined,
      });
    } catch {
      const err = new Error('Unable to reach server. Make sure the backend is running on port 5000.');
      err.status = 0;
      throw err;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = { success: false, message: 'Unexpected server response.' };
    }

    if (!response.ok || payload.success === false) {
      const err = new Error(payload.message || `Request failed (${response.status})`);
      err.status = response.status;
      err.payload = payload;
      throw err;
    }

    return payload;
  }

  window.API = {
    BASE_URL,
    request,
    get: (url, opts = {}) => request(url, { ...opts, method: 'GET' }),
    post: (url, body, opts = {}) => request(url, { ...opts, method: 'POST', body }),
    put: (url, body, opts = {}) => request(url, { ...opts, method: 'PUT', body }),
    patch: (url, body, opts = {}) => request(url, { ...opts, method: 'PATCH', body }),
    delete: (url, opts = {}) => request(url, { ...opts, method: 'DELETE' }),
  };
})();
