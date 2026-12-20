/* ==========================================================================
   Homepage Dynamic Data Loader
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const catGrid = document.getElementById('homeCategories');
  const featuredGrid = document.getElementById('featuredProducts');
  const trendingGrid = document.getElementById('trendingProducts');
  const newGrid = document.getElementById('newArrivals');

  if (featuredGrid) featuredGrid.innerHTML = window.UI.renderSkeletonCards(4);
  if (trendingGrid) trendingGrid.innerHTML = window.UI.renderSkeletonCards(4);
  if (newGrid) newGrid.innerHTML = window.UI.renderSkeletonCards(4);

  const wishlistIds = await window.Auth.fetchWishlistIds();

  // Categories
  try {
    const res = await window.API.get('/categories');
    const categories = res.data.categories || [];
    if (catGrid) {
      catGrid.innerHTML = categories.map((c) => `
        <a href="pages/products.html?category=${encodeURIComponent(c.slug)}" class="category-card">
          <img src="${window.UI.escapeHtml(c.image_url || window.UI.FALLBACK_IMG)}" alt="${window.UI.escapeHtml(c.name)}" loading="lazy" />
          <div class="category-card-content">
            <div class="category-card-name">${window.UI.escapeHtml(c.name)}</div>
            <div class="category-card-count">${c.product_count || 0} products</div>
          </div>
        </a>
      `).join('');
    }
  } catch (err) {
    if (catGrid) catGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Database Connection Required</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
  }

  async function loadSection(endpoint, targetEl, limit = 4) {
    if (!targetEl) return;
    try {
      const res = await window.API.get(endpoint);
      const products = (res.data.products || []).slice(0, limit);
      if (!products.length) {
        targetEl.innerHTML = `<p class="text-muted">No products found.</p>`;
        return;
      }
      targetEl.innerHTML = products.map((p) => window.UI.renderProductCard(p, wishlistIds)).join('');
      window.UI.bindProductCardActions(targetEl);
    } catch {
      targetEl.innerHTML = `<p class="text-muted">Unable to load products. Ensure the backend and MySQL database are running.</p>`;
    }
  }

  await Promise.all([
    loadSection('/products/featured', featuredGrid, 4),
    loadSection('/products/trending', trendingGrid, 4),
    loadSection('/products/new-arrivals', newGrid, 4),
  ]);

  // Newsletter form
  const nlForm = document.getElementById('newsletterForm');
  nlForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById('newsletterEmail');
    const email = emailInput.value.trim();
    const btn = nlForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const res = await window.API.post('/newsletter', { email });
      window.UI.toast(res.message, 'success', 4500);
      emailInput.value = '';
    } catch (err) {
      window.UI.toast(err.message || 'Subscription failed.', 'error');
    } finally {
      btn.disabled = false;
    }
  });
});
