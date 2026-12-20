/* ==========================================================================
   Shopping Cart Page Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('cartContainer');
  let appliedCoupon = null;
  let currentSummary = null;

  function renderEmpty() {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></div>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet. Explore our latest products and find something you love.</p>
        <a href="products.html" class="btn btn-primary btn-lg">Start Shopping</a>
      </div>
    `;
  }

  function renderCart(items, summary) {
    if (!items.length) {
      renderEmpty();
      return;
    }
    currentSummary = summary;
    const isAuth = window.Auth.isLoggedIn();

    container.innerHTML = `
      <div class="cart-layout">
        <div class="card">
          <div class="d-flex align-center justify-between mb-2">
            <h3>Cart Items (${summary.itemCount})</h3>
            <button type="button" class="btn btn-ghost btn-sm text-danger" id="clearCartBtn">Clear Cart</button>
          </div>
          ${items.map((item) => `
            <div class="cart-item-row" data-product-id="${item.product_id}">
              <a href="product.html?slug=${encodeURIComponent(item.slug || item.product_id)}">
                <img class="cart-item-img" src="${window.UI.escapeHtml(item.image_url || window.UI.FALLBACK_IMG)}" alt="${window.UI.escapeHtml(item.name)}" />
              </a>
              <div>
                <a href="product.html?slug=${encodeURIComponent(item.slug || item.product_id)}" class="fw-700" style="font-size:0.98rem;">${window.UI.escapeHtml(item.name)}</a>
                <div class="text-muted" style="font-size:0.84rem;">${window.UI.formatCurrency(item.unit_price)} each · ${item.stock_quantity} in stock</div>
                <div class="mt-1">
                  <button type="button" class="btn btn-ghost btn-sm text-danger" data-remove="${item.product_id}" style="padding:4px 0;">Remove</button>
                </div>
              </div>
              <div class="cart-item-actions text-right">
                <div class="qty-control">
                  <button type="button" data-dec="${item.product_id}">−</button>
                  <input type="number" value="${item.quantity}" min="1" max="${item.stock_quantity}" readonly />
                  <button type="button" data-inc="${item.product_id}" data-max="${item.stock_quantity}">+</button>
                </div>
                <div class="fw-700 mt-1">${window.UI.formatCurrency(item.unit_price * item.quantity)}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <aside class="card" style="position:sticky;top:calc(var(--header-height) + 20px);">
          <h3 class="mb-2">Order Summary</h3>
          <div class="summary-row"><span>Subtotal</span><span>${window.UI.formatCurrency(summary.subtotal)}</span></div>
          ${summary.discountAmount > 0 ? `<div class="summary-row text-success"><span>Discount (${window.UI.escapeHtml(appliedCoupon?.code || '')})</span><span>−${window.UI.formatCurrency(summary.discountAmount)}</span></div>` : ''}
          <div class="summary-row"><span>Delivery</span><span>${summary.deliveryCharge === 0 ? '<strong class="text-success">FREE</strong>' : window.UI.formatCurrency(summary.deliveryCharge)}</span></div>
          ${summary.deliveryCharge > 0 ? `<p class="form-hint">Add ${window.UI.formatCurrency(100 - (summary.subtotal - summary.discountAmount))} more for free shipping.</p>` : ''}

          <div class="coupon-row">
            <input type="text" id="couponInput" class="form-control" placeholder="Coupon code (e.g. WELCOME15)" value="${window.UI.escapeHtml(appliedCoupon?.code || '')}" />
            <button type="button" class="btn btn-outline" id="applyCouponBtn">Apply</button>
          </div>

          <div class="summary-row total"><span>Total</span><span>${window.UI.formatCurrency(summary.totalAmount)}</span></div>

          <a href="checkout.html${appliedCoupon ? `?coupon=${encodeURIComponent(appliedCoupon.code)}` : ''}" class="btn btn-primary btn-lg btn-block mt-2">
            ${isAuth ? 'Proceed to Checkout' : 'Sign In to Checkout'}
          </a>
          <p class="form-hint text-center mt-1">Try codes: <strong>WELCOME15</strong> · <strong>SAVE20</strong> · <strong>NOVA10</strong></p>
        </aside>
      </div>
    `;

    // Quantity / Remove / Clear
    container.querySelectorAll('[data-inc]').forEach((btn) => {
      btn.addEventListener('click', () => changeQty(Number(btn.dataset.inc), 1));
    });
    container.querySelectorAll('[data-dec]').forEach((btn) => {
      btn.addEventListener('click', () => changeQty(Number(btn.dataset.dec), -1));
    });
    container.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => removeItem(Number(btn.dataset.remove)));
    });
    document.getElementById('clearCartBtn')?.addEventListener('click', async () => {
      if (window.Auth.isLoggedIn()) {
        await window.API.delete('/cart');
      } else {
        window.CartService.setGuestCart([]);
      }
      appliedCoupon = null;
      window.UI.toast('Cart cleared.', 'info');
      await loadCart();
    });

    document.getElementById('applyCouponBtn')?.addEventListener('click', async () => {
      const code = document.getElementById('couponInput').value.trim();
      if (!window.Auth.isLoggedIn()) {
        window.UI.toast('Please sign in to apply a coupon code.', 'warning');
        return;
      }
      if (!code) return;
      try {
        const res = await window.API.post('/cart/apply-coupon', { code });
        appliedCoupon = res.data.coupon;
        window.UI.toast(res.message, 'success');
        const cartRes = await window.API.get('/cart');
        renderCart(cartRes.data.items, res.data.summary);
      } catch (err) {
        window.UI.toast(err.message, 'error');
      }
    });
  }

  async function changeQty(productId, delta) {
    if (window.Auth.isLoggedIn()) {
      const res = await window.API.get('/cart');
      const item = res.data.items.find((i) => i.product_id === productId);
      if (!item) return;
      const next = item.quantity + delta;
      try {
        const upd = await window.API.put(`/cart/items/${productId}`, { quantity: next });
        window.CartService.updateBadge(upd.data.summary.itemCount);
        appliedCoupon = null;
        renderCart(upd.data.items, upd.data.summary);
      } catch (err) {
        window.UI.toast(err.message, 'error');
      }
    } else {
      const cart = window.CartService.getGuestCart();
      const item = cart.find((i) => i.product_id === productId);
      if (!item) return;
      const next = item.quantity + delta;
      if (next > item.stock_quantity) {
        window.UI.toast(`Only ${item.stock_quantity} unit(s) available.`, 'error');
        return;
      }
      if (next <= 0) {
        window.CartService.setGuestCart(cart.filter((i) => i.product_id !== productId));
      } else {
        item.quantity = next;
        window.CartService.setGuestCart(cart);
      }
      await loadCart();
    }
  }

  async function removeItem(productId) {
    if (window.Auth.isLoggedIn()) {
      const res = await window.API.delete(`/cart/items/${productId}`);
      window.CartService.updateBadge(res.data.summary.itemCount);
      appliedCoupon = null;
      renderCart(res.data.items, res.data.summary);
    } else {
      const cart = window.CartService.getGuestCart().filter((i) => i.product_id !== productId);
      window.CartService.setGuestCart(cart);
      await loadCart();
    }
    window.UI.toast('Item removed from cart.', 'info');
  }

  async function loadCart() {
    if (window.Auth.isLoggedIn()) {
      try {
        const res = await window.API.get('/cart');
        window.CartService.updateBadge(res.data.summary.itemCount);
        renderCart(res.data.items, res.data.summary);
      } catch (err) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load cart</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
      }
    } else {
      const items = window.CartService.getGuestCart();
      const subtotal = Math.round(items.reduce((s, i) => s + i.unit_price * i.quantity, 0) * 100) / 100;
      const deliveryCharge = subtotal === 0 || subtotal >= 100 ? 0 : 9.99;
      const summary = {
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
        subtotal,
        discountAmount: 0,
        deliveryCharge,
        totalAmount: Math.round((subtotal + deliveryCharge) * 100) / 100,
      };
      window.CartService.updateBadge(summary.itemCount);
      renderCart(items, summary);
    }
  }

  loadCart();
});
