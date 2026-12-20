/* ==========================================================================
   Customer Dashboard Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.Auth.requireAuthPage()) return;

  const content = document.getElementById('dashboardContent');
  const tabs = document.querySelectorAll('.dashboard-tab[data-tab]');
  const welcome = document.getElementById('dashWelcome');
  const user = window.Auth.getUser();
  if (user && welcome) welcome.textContent = `Welcome, ${user.full_name.split(' ')[0]}`;

  document.getElementById('dashLogoutBtn')?.addEventListener('click', () => window.Auth.logout());

  async function renderTab(tab) {
    tabs.forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    content.innerHTML = '<div class="d-flex align-center justify-center" style="padding:40px 0;"><div class="spinner"></div></div>';

    if (tab === 'profile') {
      const res = await window.API.get('/users/profile');
      const u = res.data.user;
      content.innerHTML = `
        <h3 class="mb-2">Profile Information</h3>
        <form id="profileForm" style="max-width:540px;">
          <div class="form-group">
            <label class="form-label" for="profName">Full Name</label>
            <input id="profName" class="form-control" value="${window.UI.escapeHtml(u.full_name)}" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="profEmail">Email Address</label>
            <input id="profEmail" class="form-control" value="${window.UI.escapeHtml(u.email)}" disabled />
          </div>
          <div class="form-group">
            <label class="form-label" for="profPhone">Phone Number</label>
            <input id="profPhone" class="form-control" value="${window.UI.escapeHtml(u.phone || '')}" placeholder="+1 (555) 000-0000" />
          </div>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </form>
      `;
      document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const upd = await window.API.put('/users/profile', {
            fullName: document.getElementById('profName').value.trim(),
            phone: document.getElementById('profPhone').value.trim(),
          });
          localStorage.setItem('nm_user', JSON.stringify(upd.data.user));
          welcome.textContent = `Welcome, ${upd.data.user.full_name.split(' ')[0]}`;
          window.UI.toast('Profile updated!', 'success');
        } catch (err) {
          window.UI.toast(err.message, 'error');
        }
      });
      return;
    }

    if (tab === 'orders') {
      const res = await window.API.get('/orders');
      const orders = res.data.orders || [];
      if (!orders.length) {
        content.innerHTML = `<div class="empty-state"><h3>No orders yet</h3><p>When you place an order, it will appear here with live tracking.</p><a href="products.html" class="btn btn-primary">Start Shopping</a></div>`;
        return;
      }
      content.innerHTML = `
        <h3 class="mb-2">My Orders (${orders.length})</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Order #</th><th>Date</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              ${orders.map((o) => `
                <tr>
                  <td><strong>${window.UI.escapeHtml(o.order_number)}</strong></td>
                  <td>${window.UI.formatDate(o.created_at)}</td>
                  <td>${o.item_count}</td>
                  <td><strong>${window.UI.formatCurrency(o.total_amount)}</strong></td>
                  <td>${window.UI.statusBadge(o.payment_status)}</td>
                  <td>${window.UI.statusBadge(o.order_status)}</td>
                  <td><a href="order-confirmation.html?id=${o.id}" class="btn btn-outline btn-sm">Track</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    if (tab === 'addresses') {
      const res = await window.API.get('/users/addresses');
      const addresses = res.data.addresses || [];
      content.innerHTML = `
        <div class="d-flex align-center justify-between mb-2">
          <h3>Saved Addresses</h3>
          <button type="button" class="btn btn-primary btn-sm" id="toggleAddrForm">+ Add Address</button>
        </div>
        <form id="newAddrForm" class="card hidden mb-3" style="background:var(--bg-subtle);">
          <div class="form-row">
            <div class="form-group"><label class="form-label">Label</label><input id="aLabel" class="form-control" value="Home" required /></div>
            <div class="form-group"><label class="form-label">Full Name</label><input id="aName" class="form-control" required /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Phone</label><input id="aPhone" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Street Address</label><input id="aStreet" class="form-control" required /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">City</label><input id="aCity" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">State</label><input id="aState" class="form-control" required /></div>
          </div>
          <div class="form-row">
            <div class="form-group"><label class="form-label">Postal Code</label><input id="aZip" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Country</label><input id="aCountry" class="form-control" value="United States" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">Save Address</button>
        </form>
        <div class="address-grid">
          ${addresses.length ? addresses.map((a) => `
            <div class="card" style="padding:18px;">
              <div class="d-flex align-center justify-between mb-1">
                <strong>${window.UI.escapeHtml(a.label)} ${a.is_default ? '<span class="badge badge-info">Default</span>' : ''}</strong>
                <button type="button" class="btn btn-ghost btn-sm text-danger" data-del-addr="${a.id}">Delete</button>
              </div>
              <div class="text-secondary" style="font-size:0.88rem;">
                ${window.UI.escapeHtml(a.full_name)} · ${window.UI.escapeHtml(a.phone)}<br/>
                ${window.UI.escapeHtml(a.street_address)}<br/>
                ${window.UI.escapeHtml(a.city)}, ${window.UI.escapeHtml(a.state)} ${window.UI.escapeHtml(a.postal_code)}<br/>
                ${window.UI.escapeHtml(a.country)}
              </div>
            </div>
          `).join('') : '<p class="text-muted">No saved addresses yet.</p>'}
        </div>
      `;
      document.getElementById('toggleAddrForm').addEventListener('click', () => {
        document.getElementById('newAddrForm').classList.toggle('hidden');
      });
      document.getElementById('newAddrForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.API.post('/users/addresses', {
            label: document.getElementById('aLabel').value.trim(),
            fullName: document.getElementById('aName').value.trim(),
            phone: document.getElementById('aPhone').value.trim(),
            streetAddress: document.getElementById('aStreet').value.trim(),
            city: document.getElementById('aCity').value.trim(),
            state: document.getElementById('aState').value.trim(),
            postalCode: document.getElementById('aZip').value.trim(),
            country: document.getElementById('aCountry').value.trim(),
            isDefault: addresses.length === 0,
          });
          window.UI.toast('Address saved!', 'success');
          renderTab('addresses');
        } catch (err) {
          window.UI.toast(err.message, 'error');
        }
      });
      content.querySelectorAll('[data-del-addr]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          await window.API.delete(`/users/addresses/${btn.dataset.delAddr}`);
          window.UI.toast('Address deleted.', 'info');
          renderTab('addresses');
        });
      });
      return;
    }

    if (tab === 'wishlist') {
      const res = await window.API.get('/wishlist');
      const items = res.data.items || [];
      if (!items.length) {
        content.innerHTML = `<div class="empty-state"><h3>Your wishlist is empty</h3><p>Save your favorite products to revisit them anytime.</p><a href="products.html" class="btn btn-primary">Explore Products</a></div>`;
        return;
      }
      const ids = new Set(items.map((i) => i.id));
      content.innerHTML = `
        <h3 class="mb-2">My Wishlist (${items.length})</h3>
        <div class="product-grid" style="grid-template-columns:repeat(3,1fr);">
          ${items.map((p) => window.UI.renderProductCard(p, ids)).join('')}
        </div>
      `;
      window.UI.bindProductCardActions(content);
      return;
    }

    if (tab === 'settings') {
      content.innerHTML = `
        <h3 class="mb-2">Change Password</h3>
        <form id="pwForm" style="max-width:460px;">
          <div class="form-group">
            <label class="form-label" for="curPw">Current Password</label>
            <input id="curPw" type="password" class="form-control" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="newPw">New Password</label>
            <input id="newPw" type="password" class="form-control" required minlength="6" />
          </div>
          <button type="submit" class="btn btn-primary">Update Password</button>
        </form>
      `;
      document.getElementById('pwForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await window.API.put('/users/password', {
            currentPassword: document.getElementById('curPw').value,
            newPassword: document.getElementById('newPw').value,
          });
          window.UI.toast('Password updated successfully!', 'success');
          e.target.reset();
        } catch (err) {
          window.UI.toast(err.message, 'error');
        }
      });
    }
  }

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      window.history.replaceState({}, '', `?tab=${tab}`);
      renderTab(tab).catch((err) => {
        content.innerHTML = `<div class="empty-state"><h3>Error</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
      });
    });
  });

  const initialTab = new URLSearchParams(window.location.search).get('tab') || 'profile';
  renderTab(initialTab).catch((err) => {
    content.innerHTML = `<div class="empty-state"><h3>Unable to load dashboard</h3><p>${window.UI.escapeHtml(err.message)}</p></div>`;
  });
});
