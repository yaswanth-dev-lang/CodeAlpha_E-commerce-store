/* ==========================================================================
   Shared Header, Live Search Suggestions, Mobile Drawer & Footer Injection
   ========================================================================== */

(function () {
  function mountHeader() {
    const host = document.getElementById('site-header-mount');
    if (!host) return;

    const href = window.UI.pageHref;
    const user = window.Auth.isLoggedIn() ? window.Auth.getUser() : null;
    const initials = user?.full_name
      ? user.full_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
      : 'U';

    host.innerHTML = `
      <div class="announcement-bar">
        Free express shipping on orders over $100 &nbsp;·&nbsp; Use code <strong>WELCOME15</strong> for 15% off your first order
      </div>
      <header class="site-header">
        <div class="container navbar">
          <div class="d-flex align-center gap-1">
            <button type="button" class="icon-btn mobile-menu-btn" id="mobileMenuOpen" aria-label="Open menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <a href="${href('index.html')}" class="brand">
              <span class="brand-mark">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V5l7 8 7-8v14"/></svg>
              </span>
              NovaMart
            </a>
          </div>

          <nav class="nav-links" aria-label="Primary navigation">
            <a href="${href('index.html')}" class="nav-link">Home</a>
            <a href="${href('products.html')}" class="nav-link">Shop</a>
            <a href="${href('products.html')}?category=electronics" class="nav-link">Electronics</a>
            <a href="${href('products.html')}?category=fashion" class="nav-link">Fashion</a>
            <a href="${href('products.html')}?onSale=true" class="nav-link">Deals</a>
          </nav>

          <form class="nav-search" id="globalSearchForm" autocomplete="off">
            <span class="nav-search-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input type="search" class="nav-search-input" id="globalSearchInput" placeholder="Search products, brands..." aria-label="Search products" />
            <button type="submit" class="nav-search-submit" aria-label="Submit search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </button>
            <div class="search-suggestions" id="searchSuggestions"></div>
          </form>

          <div class="nav-actions">
            <button type="button" class="icon-btn" data-theme-toggle aria-label="Toggle theme"></button>
            <a href="${href('dashboard.html')}?tab=wishlist" class="icon-btn" aria-label="Wishlist" title="Wishlist">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </a>
            <a href="${href('cart.html')}" class="icon-btn" aria-label="Shopping cart" title="Shopping Cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              <span class="cart-badge empty" data-cart-badge>0</span>
            </a>

            <div class="nav-auth-group">
              ${user
                ? `<a href="${href('dashboard.html')}" class="user-menu-btn">
                     <span class="user-avatar-sm">${window.UI.escapeHtml(initials)}</span>
                     <span class="btn-label-desktop">${window.UI.escapeHtml(user.full_name.split(' ')[0])}</span>
                   </a>`
                : `<a href="${href('login.html')}" class="btn btn-ghost btn-sm btn-label-desktop">Sign In</a>
                   <a href="${href('register.html')}" class="btn btn-primary btn-sm">Sign Up</a>`
              }
            </div>
          </div>
        </div>
      </header>

      <div class="mobile-drawer" id="mobileDrawer">
        <div class="mobile-drawer-panel">
          <div class="d-flex align-center justify-between">
            <a href="${href('index.html')}" class="brand">
              <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 19V5l7 8 7-8v14"/></svg></span>
              NovaMart
            </a>
            <button type="button" class="icon-btn" id="mobileMenuClose" aria-label="Close menu">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <form id="mobileSearchForm">
            <input type="search" class="form-control" id="mobileSearchInput" placeholder="Search products..." />
          </form>
          <div class="mobile-drawer-links">
            <a href="${href('index.html')}">Home</a>
            <a href="${href('products.html')}">All Products</a>
            <a href="${href('products.html')}?category=electronics">Electronics</a>
            <a href="${href('products.html')}?category=fashion">Fashion</a>
            <a href="${href('products.html')}?category=home-living">Home & Living</a>
            <a href="${href('products.html')}?category=footwear">Footwear</a>
            <a href="${href('products.html')}?onSale=true">Special Offers</a>
            <a href="${href('cart.html')}">Shopping Cart</a>
            <a href="${href('dashboard.html')}">My Account</a>
            <a href="${href('admin.html')}">Admin Panel</a>
          </div>
        </div>
      </div>
    `;

    // Re-apply theme icon
    window.Theme.apply(window.Theme.current());
    host.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => window.Theme.toggle());
    });

    // Mobile drawer
    const drawer = document.getElementById('mobileDrawer');
    document.getElementById('mobileMenuOpen')?.addEventListener('click', () => drawer.classList.add('open'));
    document.getElementById('mobileMenuClose')?.addEventListener('click', () => drawer.classList.remove('open'));
    drawer?.addEventListener('click', (e) => {
      if (e.target === drawer) drawer.classList.remove('open');
    });

    // Search form submit
    document.getElementById('globalSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('globalSearchInput').value.trim();
      window.location.href = q ? `${href('products.html')}?search=${encodeURIComponent(q)}` : href('products.html');
    });
    document.getElementById('mobileSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('mobileSearchInput').value.trim();
      window.location.href = q ? `${href('products.html')}?search=${encodeURIComponent(q)}` : href('products.html');
    });

    // Live search suggestions
    const input = document.getElementById('globalSearchInput');
    const box = document.getElementById('searchSuggestions');
    let timer = null;
    input?.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) {
        box.classList.remove('open');
        box.innerHTML = '';
        return;
      }
      timer = setTimeout(async () => {
        try {
          const res = await window.API.get(`/products/suggestions?q=${encodeURIComponent(q)}`);
          const items = res.data.suggestions || [];
          if (!items.length) {
            box.innerHTML = `<div class="suggestion-item"><span class="text-muted" style="font-size:0.86rem;">No matches for "${window.UI.escapeHtml(q)}"</span></div>`;
          } else {
            box.innerHTML = items.map((item) => {
              const price = item.discount_price !== null && item.discount_price < item.price ? item.discount_price : item.price;
              return `
                <a href="${href('product.html')}?slug=${encodeURIComponent(item.slug)}" class="suggestion-item">
                  <img src="${window.UI.escapeHtml(item.primary_image || window.UI.FALLBACK_IMG)}" alt="${window.UI.escapeHtml(item.name)}" />
                  <div class="suggestion-meta">
                    <div class="suggestion-name">${window.UI.escapeHtml(item.name)}</div>
                    <div class="suggestion-cat">${window.UI.escapeHtml(item.category_name)}</div>
                  </div>
                  <span class="suggestion-price">${window.UI.formatCurrency(price)}</span>
                </a>
              `;
            }).join('');
          }
          box.classList.add('open');
        } catch {
          box.classList.remove('open');
        }
      }, 220);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#globalSearchForm')) {
        box?.classList.remove('open');
      }
    });

    window.CartService.refreshBadge();
  }

  function mountFooter() {
    const host = document.getElementById('site-footer-mount');
    if (!host) return;
    const href = window.UI.pageHref;

    host.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="${href('index.html')}" class="brand footer-brand">
                <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 19V5l7 8 7-8v14"/></svg></span>
                NovaMart
              </a>
              <p class="footer-desc">Curated modern essentials across electronics, fashion, home living, and everyday gear — crafted for quality and delivered fast.</p>
            </div>
            <div>
              <h4 class="footer-heading">Shop</h4>
              <div class="footer-links">
                <a href="${href('products.html')}">All Products</a>
                <a href="${href('products.html')}?category=electronics">Electronics</a>
                <a href="${href('products.html')}?category=fashion">Fashion</a>
                <a href="${href('products.html')}?category=home-living">Home & Living</a>
                <a href="${href('products.html')}?onSale=true">Special Deals</a>
              </div>
            </div>
            <div>
              <h4 class="footer-heading">Account</h4>
              <div class="footer-links">
                <a href="${href('dashboard.html')}">My Dashboard</a>
                <a href="${href('dashboard.html')}?tab=orders">Order History</a>
                <a href="${href('dashboard.html')}?tab=wishlist">Wishlist</a>
                <a href="${href('cart.html')}">Shopping Cart</a>
                <a href="${href('admin.html')}">Admin Console</a>
              </div>
            </div>
            <div>
              <h4 class="footer-heading">Contact & Support</h4>
              <div class="footer-links">
                <a href="mailto:support@novamart.com">support@novamart.com</a>
                <a href="tel:+15551234567">+1 (555) 123-4567</a>
                <span style="color:#94a3b8;font-size:0.9rem;">500 Market Street, Suite 400<br/>San Francisco, CA 94105</span>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <span>© ${new Date().getFullYear()} NovaMart Commerce. All rights reserved.</span>
            <span>Built with HTML5, CSS3, Vanilla JS, Node.js, Express & MySQL</span>
          </div>
        </div>
      </footer>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountHeader();
    mountFooter();
  });
})();
