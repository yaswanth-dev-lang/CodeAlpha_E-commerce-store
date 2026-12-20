/* ==========================================================================
   Catalog / Product Listing Page Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const state = {
    search: params.get('search') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: params.get('sort') || 'newest',
    featured: params.get('featured') === 'true',
    onSale: params.get('onSale') === 'true',
    inStock: params.get('inStock') === 'true',
    page: Number(params.get('page')) || 1,
    limit: 12,
  };

  const grid = document.getElementById('catalogGrid');
  const countEl = document.getElementById('resultsCount');
  const catList = document.getElementById('categoryFilterList');
  const sortSelect = document.getElementById('sortSelect');
  const searchInput = document.getElementById('filterSearch');
  const minInput = document.getElementById('minPrice');
  const maxInput = document.getElementById('maxPrice');
  const saleCheck = document.getElementById('filterOnSale');
  const stockCheck = document.getElementById('filterInStock');
  const paginationEl = document.getElementById('pagination');
  const pageTitle = document.getElementById('catalogTitle');

  if (sortSelect) sortSelect.value = state.sort;
  if (searchInput) searchInput.value = state.search;
  if (minInput) minInput.value = state.minPrice;
  if (maxInput) maxInput.value = state.maxPrice;
  if (saleCheck) saleCheck.checked = state.onSale;
  if (stockCheck) stockCheck.checked = state.inStock;

  const wishlistIds = await window.Auth.fetchWishlistIds();

  async function loadCategories() {
    try {
      const res = await window.API.get('/categories');
      const categories = res.data.categories || [];
      catList.innerHTML = `
        <button type="button" class="filter-option ${!state.category ? 'active' : ''}" data-cat="" style="width:100%;">
          <span>All Categories</span>
        </button>
        ${categories.map((c) => `
          <button type="button" class="filter-option ${state.category === c.slug ? 'active' : ''}" data-cat="${window.UI.escapeHtml(c.slug)}" style="width:100%;">
            <span>${window.UI.escapeHtml(c.name)}</span>
            <span class="badge badge-neutral">${c.product_count || 0}</span>
          </button>
        `).join('')}
      `;
      catList.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.cat;
          state.featured = false;
          state.page = 1;
          catList.querySelectorAll('[data-cat]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          loadProducts();
        });
      });
    } catch {
      catList.innerHTML = '<span class="text-muted">Unable to load categories</span>';
    }
  }

  function updateUrl() {
    const qs = new URLSearchParams();
    if (state.search) qs.set('search', state.search);
    if (state.category) qs.set('category', state.category);
    if (state.minPrice) qs.set('minPrice', state.minPrice);
    if (state.maxPrice) qs.set('maxPrice', state.maxPrice);
    if (state.sort && state.sort !== 'newest') qs.set('sort', state.sort);
    if (state.featured) qs.set('featured', 'true');
    if (state.onSale) qs.set('onSale', 'true');
    if (state.inStock) qs.set('inStock', 'true');
    if (state.page > 1) qs.set('page', String(state.page));
    const newUrl = `${window.location.pathname}${qs.toString() ? `?${qs.toString()}` : ''}`;
    window.history.replaceState({}, '', newUrl);
  }

  function renderPagination(p) {
    if (!p || p.totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }
    let html = `<button type="button" class="page-btn" data-page="${p.page - 1}" ${p.page <= 1 ? 'disabled' : ''}>Prev</button>`;
    for (let i = 1; i <= p.totalPages; i += 1) {
      html += `<button type="button" class="page-btn ${i === p.page ? 'active' : ''}" data-page="${i}">${i}</button>`;
    }
    html += `<button type="button" class="page-btn" data-page="${p.page + 1}" ${p.page >= p.totalPages ? 'disabled' : ''}>Next</button>`;
    paginationEl.innerHTML = html;
    paginationEl.querySelectorAll('[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.page = Number(btn.dataset.page);
        loadProducts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  async function loadProducts() {
    updateUrl();
    grid.innerHTML = window.UI.renderSkeletonCards(8);
    if (state.search) pageTitle.textContent = `Search: "${state.search}"`;
    else if (state.onSale) pageTitle.textContent = 'Special Offers & Deals';
    else if (state.featured) pageTitle.textContent = 'Featured Products';
    else if (state.category) pageTitle.textContent = state.category.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    else pageTitle.textContent = 'All Products';

    const qs = new URLSearchParams({
      page: String(state.page),
      limit: String(state.limit),
      sort: state.sort,
    });
    if (state.search) qs.set('search', state.search);
    if (state.category) qs.set('category', state.category);
    if (state.minPrice) qs.set('minPrice', state.minPrice);
    if (state.maxPrice) qs.set('maxPrice', state.maxPrice);
    if (state.featured) qs.set('featured', 'true');
    if (state.onSale) qs.set('onSale', 'true');
    if (state.inStock) qs.set('inStock', 'true');

    try {
      const res = await window.API.get(`/products?${qs.toString()}`);
      const { products, pagination } = res.data;
      countEl.textContent = `${pagination.total} product${pagination.total === 1 ? '' : 's'} found`;
      if (!products.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1/-1;">
            <div class="empty-state-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
            <h3>No products match your filters</h3>
            <p>Try clearing your search term or widening the price range.</p>
            <button type="button" class="btn btn-primary" id="emptyResetBtn">Reset Filters</button>
          </div>`;
        document.getElementById('emptyResetBtn')?.addEventListener('click', resetFilters);
        paginationEl.innerHTML = '';
        return;
      }
      grid.innerHTML = products.map((p) => window.UI.renderProductCard(p, wishlistIds)).join('');
      window.UI.bindProductCardActions(grid);
      renderPagination(pagination);
    } catch (err) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Failed to load catalog</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
    }
  }

  function resetFilters() {
    state.search = '';
    state.category = '';
    state.minPrice = '';
    state.maxPrice = '';
    state.sort = 'newest';
    state.featured = false;
    state.onSale = false;
    state.inStock = false;
    state.page = 1;
    searchInput.value = '';
    minInput.value = '';
    maxInput.value = '';
    sortSelect.value = 'newest';
    saleCheck.checked = false;
    stockCheck.checked = false;
    loadCategories();
    loadProducts();
  }

  document.getElementById('applyFiltersBtn')?.addEventListener('click', () => {
    state.search = searchInput.value.trim();
    state.minPrice = minInput.value.trim();
    state.maxPrice = maxInput.value.trim();
    state.onSale = saleCheck.checked;
    state.inStock = stockCheck.checked;
    state.page = 1;
    loadProducts();
  });

  document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
  sortSelect?.addEventListener('change', () => {
    state.sort = sortSelect.value;
    state.page = 1;
    loadProducts();
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      state.search = searchInput.value.trim();
      state.page = 1;
      loadProducts();
    }
  });

  await loadCategories();
  await loadProducts();
});
