/* ==========================================================================
   Product Detail Page Controller (Gallery, Reviews, Related, Recently Viewed)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const idOrSlug = params.get('slug') || params.get('id');
  const mount = document.getElementById('productDetailMount');

  if (!idOrSlug) {
    mount.innerHTML = `<div class="empty-state"><h3>Product not specified</h3><p>Browse our catalog to find products.</p><a href="products.html" class="btn btn-primary">Go to Shop</a></div>`;
    return;
  }

  const RECENT_KEY = 'nm_recently_viewed';
  function saveRecentlyViewed(product) {
    try {
      const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter((p) => p.id !== product.id);
      list.unshift({
        id: product.id,
        slug: product.slug,
        name: product.name,
        category_name: product.category_name,
        primary_image: product.primary_image,
        price: product.price,
        discount_price: product.discount_price,
        discount_percent: product.discount_percent,
        rating_avg: product.rating_avg,
        rating_count: product.rating_count,
        stock_quantity: product.stock_quantity,
      });
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 4)));
    } catch {
      // Ignore storage errors
    }
  }

  const wishlistIds = await window.Auth.fetchWishlistIds();

  try {
    const res = await window.API.get(`/products/${encodeURIComponent(idOrSlug)}`);
    const product = res.data.product;
    document.title = `${product.name} — NovaMart`;
    saveRecentlyViewed(product);

    const images = product.images?.length
      ? product.images
      : [{ image_url: product.primary_image || window.UI.FALLBACK_IMG, alt_text: product.name }];
    const hasSale = product.discount_price !== null && product.discount_price < product.price;
    const displayPrice = hasSale ? product.discount_price : product.price;
    const inStock = product.stock_quantity > 0;
    const isWish = wishlistIds.has(product.id);

    const bc = document.getElementById('productBreadcrumb');
    if (bc) {
      bc.innerHTML = `
        <a href="../index.html">Home</a> /
        <a href="products.html">Shop</a> /
        <a href="products.html?category=${encodeURIComponent(product.category_slug)}">${window.UI.escapeHtml(product.category_name)}</a> /
        <span>${window.UI.escapeHtml(product.name)}</span>
      `;
    }

    mount.innerHTML = `
      <div class="product-detail-grid">
        <div>
          <div class="gallery-main">
            <img id="mainGalleryImg" src="${window.UI.escapeHtml(images[0].image_url)}" alt="${window.UI.escapeHtml(product.name)}" onerror="this.src='${window.UI.FALLBACK_IMG}'" />
          </div>
          ${images.length > 1 ? `
            <div class="gallery-thumbs">
              ${images.map((im, i) => `
                <button type="button" class="gallery-thumb ${i === 0 ? 'active' : ''}" data-thumb-src="${window.UI.escapeHtml(im.image_url)}">
                  <img src="${window.UI.escapeHtml(im.image_url)}" alt="Thumbnail ${i + 1}" />
                </button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div>
          <div class="d-flex align-center gap-1 mb-1">
            <a href="products.html?category=${encodeURIComponent(product.category_slug)}" class="badge badge-info">${window.UI.escapeHtml(product.category_name)}</a>
            ${hasSale ? `<span class="badge badge-sale">Save ${product.discount_percent}%</span>` : ''}
            ${inStock ? `<span class="badge badge-success">In Stock (${product.stock_quantity})</span>` : `<span class="badge badge-danger">Out of Stock</span>`}
          </div>
          <h1 style="font-size:clamp(1.6rem,3vw,2.25rem);margin-top:8px;">${window.UI.escapeHtml(product.name)}</h1>
          <div class="d-flex align-center gap-2 mt-1">
            <span class="product-rating">${window.UI.renderStars(product.rating_avg)} <strong style="color:var(--text-primary);margin-left:4px;">${Number(product.rating_avg).toFixed(1)}</strong> (${product.rating_count} reviews)</span>
            <span class="text-muted" style="font-size:0.84rem;">· ${product.sold_count} sold</span>
          </div>

          <div class="detail-price-box">
            <span class="detail-price">${window.UI.formatCurrency(displayPrice)}</span>
            ${hasSale ? `<span class="price-original" style="font-size:1.15rem;">${window.UI.formatCurrency(product.price)}</span>` : ''}
          </div>

          <p class="text-secondary" style="font-size:1rem;">${window.UI.escapeHtml(product.short_description || '')}</p>

          <div class="detail-actions">
            <div class="qty-control">
              <button type="button" id="qtyDec" aria-label="Decrease quantity">−</button>
              <input type="number" id="qtyInput" value="1" min="1" max="${Math.max(product.stock_quantity, 1)}" />
              <button type="button" id="qtyInc" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="btn btn-primary btn-lg" id="detailAddCart" ${!inStock ? 'disabled' : ''}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              ${inStock ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button type="button" class="btn btn-outline btn-lg ${isWish ? 'active' : ''}" id="detailWishlist" data-wishlist-btn="${product.id}">
              <svg viewBox="0 0 24 24" fill="${isWish ? '#dc2626' : 'none'}" stroke="${isWish ? '#dc2626' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
              ${isWish ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          <div class="detail-specs">
            <div><span class="text-muted">Brand:</span> <strong>${window.UI.escapeHtml(product.brand || 'NovaMart')}</strong></div>
            <div><span class="text-muted">SKU:</span> <strong>${window.UI.escapeHtml(product.sku)}</strong></div>
            <div><span class="text-muted">Delivery:</span> <strong>Free over $100</strong></div>
            <div><span class="text-muted">Warranty:</span> <strong>2-Year Limited</strong></div>
          </div>

          <div class="mt-3">
            <h4 class="mb-1">Product Description</h4>
            <p class="text-secondary" style="line-height:1.75;">${window.UI.escapeHtml(product.description || product.short_description || '')}</p>
          </div>
        </div>
      </div>
    `;

    // Gallery switcher
    const mainImg = document.getElementById('mainGalleryImg');
    mount.querySelectorAll('[data-thumb-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mainImg.src = btn.dataset.thumbSrc;
        mount.querySelectorAll('[data-thumb-src]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Quantity controls
    const qtyInput = document.getElementById('qtyInput');
    document.getElementById('qtyDec')?.addEventListener('click', () => {
      qtyInput.value = String(Math.max(1, (Number(qtyInput.value) || 1) - 1));
    });
    document.getElementById('qtyInc')?.addEventListener('click', () => {
      qtyInput.value = String(Math.min(Math.max(product.stock_quantity, 1), (Number(qtyInput.value) || 1) + 1));
    });

    // Add to cart
    document.getElementById('detailAddCart')?.addEventListener('click', async () => {
      const qty = Math.max(1, Number.parseInt(qtyInput.value, 10) || 1);
      try {
        await window.CartService.add(product.id, qty);
        window.UI.toast(`Added ${qty} item(s) to your cart!`, 'success');
      } catch (err) {
        window.UI.toast(err.message, 'error');
      }
    });

    window.UI.bindProductCardActions(mount);

    // Reviews
    const reviewsList = document.getElementById('reviewsList');
    const reviewFormWrap = document.getElementById('reviewFormWrap');

    async function loadReviews() {
      const revRes = await window.API.get(`/products/${product.id}/reviews`);
      const reviews = revRes.data.reviews || [];
      if (!reviews.length) {
        reviewsList.innerHTML = '<p class="text-muted">No reviews yet. Be the first to review this product!</p>';
      } else {
        reviewsList.innerHTML = reviews.map((r) => `
          <div class="review-card">
            <div class="d-flex align-center justify-between gap-2 mb-1">
              <div>
                <strong>${window.UI.escapeHtml(r.user_name)}</strong>
                <span class="product-rating" style="margin-left:8px;">${window.UI.renderStars(r.rating)}</span>
              </div>
              <span class="text-muted" style="font-size:0.82rem;">${window.UI.formatDate(r.created_at)}</span>
            </div>
            ${r.title ? `<h4 style="font-size:0.96rem;margin-bottom:4px;">${window.UI.escapeHtml(r.title)}</h4>` : ''}
            <p class="text-secondary" style="font-size:0.92rem;">${window.UI.escapeHtml(r.comment)}</p>
          </div>
        `).join('');
      }
    }

    if (window.Auth.isLoggedIn()) {
      reviewFormWrap.innerHTML = `
        <h4 class="mb-2">Write a Review</h4>
        <form id="reviewForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="reviewRating">Rating</label>
              <select id="reviewRating" class="form-control" required>
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Good</option>
                <option value="3">3 — Average</option>
                <option value="2">2 — Fair</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="reviewTitle">Headline (optional)</label>
              <input id="reviewTitle" class="form-control" placeholder="Summarize your experience" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="reviewComment">Review</label>
            <textarea id="reviewComment" class="form-control" placeholder="Share what you liked or disliked..." required></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Submit Review</button>
        </form>
      `;
      document.getElementById('reviewForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.API.post(`/products/${product.id}/reviews`, {
            rating: Number(document.getElementById('reviewRating').value),
            title: document.getElementById('reviewTitle').value.trim(),
            comment: document.getElementById('reviewComment').value.trim(),
          });
          window.UI.toast('Review submitted!', 'success');
          e.target.reset();
          await loadReviews();
        } catch (err) {
          window.UI.toast(err.message, 'error');
        }
      });
    } else {
      reviewFormWrap.innerHTML = `<p class="text-muted">Please <a href="login.html" class="text-accent fw-600">sign in</a> to leave a customer review.</p>`;
    }

    await loadReviews();

    // Related products
    const relatedEl = document.getElementById('relatedProducts');
    const relRes = await window.API.get(`/products/${product.id}/related`);
    const related = relRes.data.products || [];
    if (related.length) {
      relatedEl.innerHTML = related.map((p) => window.UI.renderProductCard(p, wishlistIds)).join('');
      window.UI.bindProductCardActions(relatedEl);
    } else {
      relatedEl.innerHTML = '<p class="text-muted">No related products yet.</p>';
    }

    // Recently viewed
    const recentEl = document.getElementById('recentlyViewedProducts');
    const recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter((p) => p.id !== product.id);
    if (recent.length && recentEl) {
      document.getElementById('recentlyViewedSection').classList.remove('hidden');
      recentEl.innerHTML = recent.map((p) => window.UI.renderProductCard(p, wishlistIds)).join('');
      window.UI.bindProductCardActions(recentEl);
    }
  } catch (err) {
    mount.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>${window.UI.escapeHtml(err.message)}</p><a href="products.html" class="btn btn-primary">Browse Products</a></div>`;
  }
});
