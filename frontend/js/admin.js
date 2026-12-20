/* ==========================================================================
   Admin Panel Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const loginView = document.getElementById('adminLoginView');
  const shell = document.getElementById('adminShell');
  const content = document.getElementById('adminContent');
  const titleEl = document.getElementById('adminSectionTitle');
  const topActions = document.getElementById('adminTopActions');
  const navBtns = document.querySelectorAll('.admin-nav-btn[data-section]');
  const productModal = document.getElementById('productModal');
  let categoriesCache = [];

  function showLogin() {
    loginView.classList.remove('hidden');
    shell.classList.add('hidden');
  }

  function showShell() {
    loginView.classList.add('hidden');
    shell.classList.remove('hidden');
    const admin = window.Auth.getAdmin();
    document.getElementById('adminIdentity').textContent = admin
      ? `Signed in as ${admin.full_name} (${admin.email})`
      : '';
  }

  document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('adminLoginErr');
    errEl.classList.add('hidden');
    try {
      const res = await window.API.post('/auth/admin/login', {
        email: document.getElementById('adminEmail').value.trim(),
        password: document.getElementById('adminPassword').value,
      });
      window.Auth.setAdminSession(res.data.token, res.data.admin);
      window.UI.toast('Welcome to NovaMart Admin Console.', 'success');
      showShell();
      loadSection('overview');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    window.Auth.clearAdminSession();
    showLogin();
  });

  document.getElementById('adminThemeBtn')?.addEventListener('click', () => window.Theme.toggle());

  function closeModal() { productModal.classList.remove('open'); }
  document.getElementById('closeProductModal').addEventListener('click', closeModal);
  document.getElementById('cancelProductModal').addEventListener('click', closeModal);

  async function ensureCategories() {
    const res = await window.API.get('/admin/categories', { isAdmin: true });
    categoriesCache = res.data.categories || [];
    const sel = document.getElementById('pmCategory');
    sel.innerHTML = categoriesCache.map((c) => `<option value="${c.id}">${window.UI.escapeHtml(c.name)}</option>`).join('');
  }

  async function openProductModal(product = null) {
    await ensureCategories();
    document.getElementById('productModalTitle').textContent = product ? 'Edit Product' : 'Add New Product';
    document.getElementById('pmId').value = product ? product.id : '';
    document.getElementById('pmName').value = product ? product.name : '';
    document.getElementById('pmCategory').value = product ? product.category_id : (categoriesCache[0]?.id || '');
    document.getElementById('pmSku').value = product ? product.sku : '';
    document.getElementById('pmBrand').value = product ? (product.brand || '') : '';
    document.getElementById('pmPrice').value = product ? product.price : '';
    document.getElementById('pmDiscount').value = product && product.discount_price !== null ? product.discount_price : '';
    document.getElementById('pmStock').value = product ? product.stock_quantity : 20;
    document.getElementById('pmImage').value = product ? (product.primary_image || '') : '';
    document.getElementById('pmShort').value = product ? (product.short_description || '') : '';
    document.getElementById('pmDesc').value = product ? (product.description || '') : '';
    document.getElementById('pmFeatured').checked = Boolean(product?.is_featured);
    document.getElementById('pmTrending').checked = Boolean(product?.is_trending);
    document.getElementById('pmNew').checked = Boolean(product?.is_new_arrival);
    document.getElementById('pmActive').checked = product ? Boolean(product.is_active) : true;
    productModal.classList.add('open');
  }

  document.getElementById('productModalForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('pmId').value;
    const payload = {
      name: document.getElementById('pmName').value.trim(),
      categoryId: Number(document.getElementById('pmCategory').value),
      sku: document.getElementById('pmSku').value.trim() || undefined,
      brand: document.getElementById('pmBrand').value.trim(),
      price: Number(document.getElementById('pmPrice').value),
      discountPrice: document.getElementById('pmDiscount').value === '' ? null : Number(document.getElementById('pmDiscount').value),
      stockQuantity: Number(document.getElementById('pmStock').value),
      imageUrl: document.getElementById('pmImage').value.trim() || undefined,
      shortDescription: document.getElementById('pmShort').value.trim(),
      description: document.getElementById('pmDesc').value.trim(),
      isFeatured: document.getElementById('pmFeatured').checked,
      isTrending: document.getElementById('pmTrending').checked,
      isNewArrival: document.getElementById('pmNew').checked,
      isActive: document.getElementById('pmActive').checked,
    };

    try {
      if (id) {
        await window.API.put(`/admin/products/${id}`, payload, { isAdmin: true });
        window.UI.toast('Product updated!', 'success');
      } else {
        await window.API.post('/admin/products', payload, { isAdmin: true });
        window.UI.toast('Product created!', 'success');
      }
      closeModal();
      loadSection('products');
    } catch (err) {
      window.UI.toast(err.message, 'error');
    }
  });

  async function loadSection(section) {
    navBtns.forEach((b) => b.classList.toggle('active', b.dataset.section === section));
    topActions.innerHTML = '';
    content.innerHTML = '<div class="d-flex align-center justify-center" style="padding:60px 0;"><div class="spinner"></div></div>';

    try {
      if (section === 'overview') {
        titleEl.textContent = 'Dashboard Overview';
        const res = await window.API.get('/admin/stats', { isAdmin: true });
        const s = res.data;
        content.innerHTML = `
          <div class="kpi-grid">
            <div class="kpi-card"><div class="kpi-label">Total Revenue</div><div class="kpi-value">${window.UI.formatCurrency(s.totalRevenue)}</div><div class="kpi-sub">Excludes cancelled orders</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Orders</div><div class="kpi-value">${s.totalOrders}</div><div class="kpi-sub">${s.pendingOrders} pending fulfillment</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Products</div><div class="kpi-value">${s.totalProducts}</div><div class="kpi-sub">${s.lowStockCount} low stock items</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Customers</div><div class="kpi-value">${s.totalCustomers}</div><div class="kpi-sub">${s.totalCategories} categories active</div></div>
          </div>
          <div class="admin-grid-2">
            <div class="card">
              <h3 class="mb-2">Recent Orders</h3>
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    ${s.recentOrders.map((o) => `
                      <tr>
                        <td><strong>${window.UI.escapeHtml(o.order_number)}</strong></td>
                        <td>${window.UI.escapeHtml(o.shipping_full_name)}</td>
                        <td>${window.UI.formatCurrency(o.total_amount)}</td>
                        <td>${window.UI.statusBadge(o.order_status)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
            <div class="card">
              <h3 class="mb-2">Low Stock Alerts</h3>
              ${s.lowStockProducts.length ? s.lowStockProducts.map((p) => `
                <div class="d-flex align-center justify-between gap-1" style="padding:10px 0;border-bottom:1px solid var(--border-color);">
                  <div class="d-flex align-center gap-1">
                    <img class="thumb-sm" src="${window.UI.escapeHtml(p.primary_image || window.UI.FALLBACK_IMG)}" alt="" />
                    <div><div class="fw-600" style="font-size:0.86rem;">${window.UI.escapeHtml(p.name)}</div><div class="text-muted" style="font-size:0.76rem;">${window.UI.escapeHtml(p.sku)}</div></div>
                  </div>
                  <span class="badge ${p.stock_quantity <= 5 ? 'badge-danger' : 'badge-warning'}">${p.stock_quantity} left</span>
                </div>
              `).join('') : '<p class="text-muted">All products are well stocked.</p>'}
            </div>
          </div>
        `;
        return;
      }

      if (section === 'products') {
        titleEl.textContent = 'Manage Products';
        topActions.innerHTML = `<button type="button" class="btn btn-primary" id="addProdBtn">+ Add Product</button>`;
        document.getElementById('addProdBtn').addEventListener('click', () => openProductModal(null));
        const res = await window.API.get('/admin/products?limit=100', { isAdmin: true });
        const products = res.data.products || [];
        content.innerHTML = `
          <div class="card">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  ${products.map((p) => `
                    <tr>
                      <td>
                        <div class="d-flex align-center gap-1">
                          <img class="thumb-sm" src="${window.UI.escapeHtml(p.primary_image || window.UI.FALLBACK_IMG)}" alt="" />
                          <div><div class="fw-600">${window.UI.escapeHtml(p.name)}</div><div class="text-muted" style="font-size:0.78rem;">${window.UI.escapeHtml(p.sku)}</div></div>
                        </div>
                      </td>
                      <td>${window.UI.escapeHtml(p.category_name)}</td>
                      <td><strong>${window.UI.formatCurrency(p.effective_price)}</strong>${p.discount_price ? `<br/><span class="text-muted" style="text-decoration:line-through;font-size:0.78rem;">${window.UI.formatCurrency(p.price)}</span>` : ''}</td>
                      <td><span class="badge ${p.stock_quantity <= 5 ? 'badge-danger' : p.stock_quantity <= 15 ? 'badge-warning' : 'badge-success'}">${p.stock_quantity}</span></td>
                      <td>${p.is_active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-neutral">Hidden</span>'}</td>
                      <td>
                        <div class="d-flex gap-1">
                          <button type="button" class="btn btn-outline btn-sm" data-edit='${window.UI.escapeHtml(JSON.stringify(p))}'>Edit</button>
                          <button type="button" class="btn btn-ghost btn-sm text-danger" data-del="${p.id}">Delete</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        content.querySelectorAll('[data-edit]').forEach((btn) => {
          btn.addEventListener('click', () => openProductModal(JSON.parse(btn.dataset.edit)));
        });
        content.querySelectorAll('[data-del]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Delete this product permanently?')) return;
            try {
              await window.API.delete(`/admin/products/${btn.dataset.del}`, { isAdmin: true });
              window.UI.toast('Product deleted.', 'info');
              loadSection('products');
            } catch (err) {
              window.UI.toast(err.message, 'error');
            }
          });
        });
        return;
      }

      if (section === 'categories') {
        titleEl.textContent = 'Manage Categories';
        const res = await window.API.get('/admin/categories', { isAdmin: true });
        const categories = res.data.categories || [];
        content.innerHTML = `
          <div class="card mb-3">
            <h4 class="mb-2">Add New Category</h4>
            <form id="catAddForm" class="form-row" style="grid-template-columns:1fr 1.5fr auto;align-items:end;">
              <div class="form-group" style="margin:0;"><label class="form-label">Name</label><input id="catName" class="form-control" required placeholder="e.g. Audio" /></div>
              <div class="form-group" style="margin:0;"><label class="form-label">Image URL</label><input id="catImg" class="form-control" placeholder="https://..." /></div>
              <button type="submit" class="btn btn-primary">Add</button>
            </form>
          </div>
          <div class="card">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Category</th><th>Slug</th><th>Products</th><th>Actions</th></tr></thead>
                <tbody>
                  ${categories.map((c) => `
                    <tr>
                      <td><div class="d-flex align-center gap-1"><img class="thumb-sm" src="${window.UI.escapeHtml(c.image_url || window.UI.FALLBACK_IMG)}" alt="" /><strong>${window.UI.escapeHtml(c.name)}</strong></div></td>
                      <td><code>${window.UI.escapeHtml(c.slug)}</code></td>
                      <td>${c.product_count || 0}</td>
                      <td><button type="button" class="btn btn-ghost btn-sm text-danger" data-del-cat="${c.id}">Delete</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        document.getElementById('catAddForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await window.API.post('/admin/categories', {
              name: document.getElementById('catName').value.trim(),
              imageUrl: document.getElementById('catImg').value.trim() || null,
            }, { isAdmin: true });
            window.UI.toast('Category created!', 'success');
            loadSection('categories');
          } catch (err) {
            window.UI.toast(err.message, 'error');
          }
        });
        content.querySelectorAll('[data-del-cat]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            if (!confirm('Delete this category?')) return;
            try {
              await window.API.delete(`/admin/categories/${btn.dataset.delCat}`, { isAdmin: true });
              window.UI.toast('Category deleted.', 'info');
              loadSection('categories');
            } catch (err) {
              window.UI.toast(err.message, 'error');
            }
          });
        });
        return;
      }

      if (section === 'orders') {
        titleEl.textContent = 'Customer Orders';
        const res = await window.API.get('/admin/orders', { isAdmin: true });
        const orders = res.data.orders || [];
        content.innerHTML = `
          <div class="card">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Order #</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead>
                <tbody>
                  ${orders.map((o) => `
                    <tr>
                      <td><strong>${window.UI.escapeHtml(o.order_number)}</strong></td>
                      <td>${window.UI.escapeHtml(o.shipping_full_name)}<br/><span class="text-muted" style="font-size:0.78rem;">${window.UI.escapeHtml(o.shipping_email)}</span></td>
                      <td>${window.UI.formatDate(o.created_at)}</td>
                      <td><strong>${window.UI.formatCurrency(o.total_amount)}</strong></td>
                      <td>${window.UI.statusBadge(o.payment_status)}</td>
                      <td>${window.UI.statusBadge(o.order_status)}</td>
                      <td>
                        <select class="form-control" style="width:auto;padding:6px 10px;font-size:0.84rem;" data-status-order="${o.id}">
                          ${['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((st) => `<option value="${st}" ${o.order_status === st ? 'selected' : ''}>${st}</option>`).join('')}
                        </select>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        content.querySelectorAll('[data-status-order]').forEach((sel) => {
          sel.addEventListener('change', async () => {
            try {
              await window.API.patch(`/admin/orders/${sel.dataset.statusOrder}/status`, { orderStatus: sel.value }, { isAdmin: true });
              window.UI.toast(`Order status updated to ${sel.value}.`, 'success');
              loadSection('orders');
            } catch (err) {
              window.UI.toast(err.message, 'error');
            }
          });
        });
        return;
      }

      if (section === 'users') {
        titleEl.textContent = 'Manage Customers';
        const res = await window.API.get('/admin/users', { isAdmin: true });
        const users = res.data.users || [];
        content.innerHTML = `
          <div class="card">
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Customer</th><th>Email</th><th>Orders</th><th>Total Spent</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${users.map((u) => `
                    <tr>
                      <td><strong>${window.UI.escapeHtml(u.full_name)}</strong></td>
                      <td>${window.UI.escapeHtml(u.email)}</td>
                      <td>${u.order_count || 0}</td>
                      <td>${window.UI.formatCurrency(u.total_spent || 0)}</td>
                      <td>${window.UI.formatDate(u.created_at)}</td>
                      <td>${u.is_active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-danger">Blocked</span>'}</td>
                      <td><button type="button" class="btn btn-outline btn-sm" data-toggle-user="${u.id}" data-next="${u.is_active ? 0 : 1}">${u.is_active ? 'Deactivate' : 'Activate'}</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
        content.querySelectorAll('[data-toggle-user]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              await window.API.patch(`/admin/users/${btn.dataset.toggleUser}/status`, { isActive: btn.dataset.next === '1' }, { isAdmin: true });
              window.UI.toast('Customer status updated.', 'success');
              loadSection('users');
            } catch (err) {
              window.UI.toast(err.message, 'error');
            }
          });
        });
      }
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        window.Auth.clearAdminSession();
        showLogin();
      } else {
        content.innerHTML = `<div class="empty-state"><h3>Unable to load section</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
      }
    }
  }

  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => loadSection(btn.dataset.section));
  });

  if (window.Auth.isAdminLoggedIn()) {
    showShell();
    loadSection('overview');
  } else {
    showLogin();
  }
});
