/* ==========================================================================
   Auth Session Helper (Customer & Admin)
   ========================================================================== */

(function () {
  const TOKEN_KEY = 'nm_token';
  const USER_KEY = 'nm_user';
  const ADMIN_TOKEN_KEY = 'nm_admin_token';
  const ADMIN_USER_KEY = 'nm_admin_user';

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
    } catch {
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

  function isLoggedIn() {
    return Boolean(localStorage.getItem(TOKEN_KEY));
  }

  function requireAuthPage() {
    if (!isLoggedIn()) {
      const next = encodeURIComponent(window.location.href);
      window.location.href = `${window.UI.pageHref('login.html')}?redirect=${next}`;
      return false;
    }
    return true;
  }

  function getAdmin() {
    try {
      return JSON.parse(localStorage.getItem(ADMIN_USER_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function setAdminSession(token, admin) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
  }

  function clearAdminSession() {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  }

  function isAdminLoggedIn() {
    return Boolean(localStorage.getItem(ADMIN_TOKEN_KEY));
  }

  function logout() {
    clearSession();
    window.CartService?.updateBadge(0);
    window.location.href = window.UI.pageHref('index.html');
  }

  async function fetchWishlistIds() {
    if (!isLoggedIn()) return new Set();
    try {
      const res = await window.API.get('/wishlist');
      return new Set(res.data.ids || []);
    } catch {
      return new Set();
    }
  }

  window.Auth = {
    getUser,
    setSession,
    clearSession,
    isLoggedIn,
    requireAuthPage,
    logout,
    getAdmin,
    setAdminSession,
    clearAdminSession,
    isAdminLoggedIn,
    fetchWishlistIds,
  };
})();
