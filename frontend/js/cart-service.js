/* ==========================================================================
   Cart Service (MySQL-backed for signed-in users, guest localStorage fallback)
   ========================================================================== */

(function () {
  const GUEST_KEY = 'nm_guest_cart';

  function getGuestCart() {
    try {
      return JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function setGuestCart(items) {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items));
  }

  function updateBadge(count) {
    const num = Math.max(Number(count) || 0, 0);
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = String(num);
      el.classList.toggle('empty', num === 0);
    });
  }

  async function refreshBadge() {
    if (window.Auth.isLoggedIn()) {
      try {
        const res = await window.API.get('/cart');
        updateBadge(res.data.summary.itemCount);
        return res.data;
      } catch {
        updateBadge(0);
        return null;
      }
    }
    const guest = getGuestCart();
    updateBadge(guest.reduce((sum, i) => sum + Number(i.quantity || 1), 0));
    return null;
  }

  async function add(productId, quantity = 1) {
    if (window.Auth.isLoggedIn()) {
      const res = await window.API.post('/cart/items', { productId, quantity });
      updateBadge(res.data.summary.itemCount);
      return res.data;
    }
    // Guest fallback: verify stock via public product API
    const prodRes = await window.API.get(`/products/${productId}`);
    const p = prodRes.data.product;
    if (p.stock_quantity <= 0) throw new Error('This product is out of stock.');
    const cart = getGuestCart();
    const existing = cart.find((i) => i.product_id === p.id);
    const nextQty = (existing ? existing.quantity : 0) + quantity;
    if (nextQty > p.stock_quantity) {
      throw new Error(`Only ${p.stock_quantity} unit(s) available in stock.`);
    }
    if (existing) existing.quantity = nextQty;
    else {
      cart.push({
        product_id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        discount_price: p.discount_price,
        unit_price: p.effective_price,
        stock_quantity: p.stock_quantity,
        image_url: p.primary_image,
        quantity,
      });
    }
    setGuestCart(cart);
    updateBadge(cart.reduce((sum, i) => sum + i.quantity, 0));
    return { items: cart };
  }

  async function syncGuestToServer() {
    if (!window.Auth.isLoggedIn()) return;
    const guest = getGuestCart();
    if (!guest.length) return;
    for (const item of guest) {
      try {
        await window.API.post('/cart/items', { productId: item.product_id, quantity: item.quantity });
      } catch {
        // Ignore items that exceed stock
      }
    }
    localStorage.removeItem(GUEST_KEY);
    await refreshBadge();
  }

  window.CartService = {
    getGuestCart,
    setGuestCart,
    updateBadge,
    refreshBadge,
    add,
    syncGuestToServer,
  };
})();
