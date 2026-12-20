/* ==========================================================================
   Shared UI Utilities: Formatting, Toasts, Skeletons, Product Cards, Icons
   ========================================================================== */

(function () {
  const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80';

  function formatCurrency(value) {
    const num = Number(value) || 0;
    return `$${num.toFixed(2)}`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pageHref(page) {
    const inPages = window.location.pathname.includes('/pages/');
    if (page === 'index.html') return inPages ? '../index.html' : 'index.html';
    return inPages ? page : `pages/${page}`;
  }

  function ensureToastContainer() {
    let el = document.querySelector('.toast-container');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-container';
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, type = 'info', duration = 3400) {
    const container = ensureToastContainer();
    const item = document.createElement('div');
    item.className = `toast ${type}`;
    item.textContent = message;
    container.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(8px)';
      item.style.transition = 'all 200ms ease';
      setTimeout(() => item.remove(), 220);
    }, duration);
  }

  function renderStars(rating) {
    const rounded = Math.round(Number(rating) || 0);
    let html = '';
    for (let i = 1; i <= 5; i += 1) {
      html += `<span class="star-icon" style="opacity:${i <= rounded ? 1 : 0.25}"><svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>`;
    }
    return html;
  }

  function statusBadge(status) {
    const s = String(status || '').toLowerCase();
    const map = {
      pending: 'badge-warning',
      confirmed: 'badge-info',
      processing: 'badge-info',
      shipped: 'badge-new',
      delivered: 'badge-success',
      paid: 'badge-success',
      cancelled: 'badge-danger',
      failed: 'badge-danger',
      refunded: 'badge-neutral',
    };
    return `<span class="badge ${map[s] || 'badge-neutral'}">${escapeHtml(s.toUpperCase())}</span>`;
  }

  function renderSkeletonCards(count = 4) {
    return Array.from({ length: count })
      .map(
        () => `
        <div class="skeleton-card">
          <div class="skeleton skeleton-media"></div>
          <div class="skeleton skeleton-line short"></div>
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line short"></div>
          <div class="skeleton skeleton-line btn-line"></div>
        </div>`
      )
      .join('');
  }

  function renderProductCard(product, wishlistIds = new Set()) {
    const img = product.primary_image || FALLBACK_IMG;
    const isWish = wishlistIds.has(product.id);
    const hasSale = product.discount_price !== null && product.discount_price < product.price;
    const displayPrice = hasSale ? product.discount_price : product.price;
    const outOfStock = Number(product.stock_quantity) <= 0;
    const detailUrl = `${pageHref('product.html')}?slug=${encodeURIComponent(product.slug)}`;

    const badges = [];
    if (outOfStock) badges.push('<span class="badge badge-danger">Out of stock</span>');
    else if (hasSale && product.discount_percent > 0) badges.push(`<span class="badge badge-sale">-${product.discount_percent}%</span>`);
    if (product.is_new_arrival) badges.push('<span class="badge badge-new">New</span>');
    else if (product.is_trending) badges.push('<span class="badge badge-trending">Trending</span>');

    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-card-media">
          <a href="${detailUrl}">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(product.name)}" loading="lazy" onerror="this.src='${FALLBACK_IMG}'" />
          </a>
          <div class="product-badges">${badges.slice(0, 2).join('')}</div>
          <button type="button" class="wishlist-toggle ${isWish ? 'active' : ''}" data-wishlist-btn="${product.id}" aria-label="Toggle wishlist" title="Save to wishlist">
            <svg viewBox="0 0 24 24" fill="${isWish ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
        </div>
        <div class="product-card-body">
          <div class="product-card-meta">
            <span class="product-card-cat">${escapeHtml(product.category_name || '')}</span>
            <span class="product-rating">
              <span class="star-icon"><svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></span>
              ${Number(product.rating_avg || 0).toFixed(1)} (${product.rating_count || 0})
            </span>
          </div>
          <a href="${detailUrl}" class="product-card-title">${escapeHtml(product.name)}</a>
          <div class="product-price-row">
            <span class="price-current">${formatCurrency(displayPrice)}</span>
            ${hasSale ? `<span class="price-original">${formatCurrency(product.price)}</span>` : ''}
          </div>
        </div>
        <div class="product-card-footer">
          <button type="button" class="btn btn-primary btn-block btn-sm" data-add-to-cart="${product.id}" ${outOfStock ? 'disabled' : ''}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            ${outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </article>
    `;
  }

  function bindProductCardActions(root = document) {
    root.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', async () => {
        const productId = Number(btn.dataset.addToCart);
        btn.disabled = true;
        try {
          await window.CartService.add(productId, 1);
          toast('Added to your shopping cart!', 'success');
        } catch (err) {
          toast(err.message || 'Could not add item to cart.', 'error');
        } finally {
          btn.disabled = false;
        }
      });
    });

    root.querySelectorAll('[data-wishlist-btn]').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!window.Auth.isLoggedIn()) {
          toast('Please sign in to save items to your wishlist.', 'warning');
          setTimeout(() => { window.location.href = pageHref('login.html'); }, 900);
          return;
        }
        const productId = Number(btn.dataset.wishlistBtn);
        const active = btn.classList.contains('active');
        try {
          if (active) {
            await window.API.delete(`/wishlist/${productId}`);
            btn.classList.remove('active');
            btn.querySelector('svg').setAttribute('fill', 'none');
            toast('Removed from wishlist.', 'info');
          } else {
            await window.API.post(`/wishlist/${productId}`);
            btn.classList.add('active');
            btn.querySelector('svg').setAttribute('fill', 'currentColor');
            toast('Saved to wishlist!', 'success');
          }
        } catch (err) {
          toast(err.message || 'Wishlist action failed.', 'error');
        }
      });
    });
  }

  window.UI = {
    FALLBACK_IMG,
    formatCurrency,
    formatDate,
    escapeHtml,
    pageHref,
    toast,
    renderStars,
    statusBadge,
    renderSkeletonCards,
    renderProductCard,
    bindProductCardActions,
  };
})();
