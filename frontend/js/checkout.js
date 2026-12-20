/* ==========================================================================
   Checkout Page Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.Auth.requireAuthPage()) return;

  const params = new URLSearchParams(window.location.search);
  let activeCouponCode = params.get('coupon') || '';
  const summaryEl = document.getElementById('checkoutSummary');
  const savedAddressesEl = document.getElementById('savedAddressesBar');
  const form = document.getElementById('checkoutForm');
  const cardFields = document.getElementById('simulatedCardFields');
  const user = window.Auth.getUser();

  if (user) {
    document.getElementById('fullName').value = user.full_name || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = user.phone || '';
  }

  // Toggle simulated payment fields
  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      cardFields.classList.toggle('hidden', radio.value !== 'simulated_card' || !radio.checked);
    });
  });

  // Load saved addresses
  try {
    const addrRes = await window.API.get('/users/addresses');
    const addresses = addrRes.data.addresses || [];
    if (addresses.length) {
      savedAddressesEl.innerHTML = `
        <p class="form-label mb-1">Use a saved address:</p>
        <div class="d-flex gap-1" style="flex-wrap:wrap;margin-bottom:18px;">
          ${addresses.map((a) => `
            <button type="button" class="btn btn-outline btn-sm" data-addr='${window.UI.escapeHtml(JSON.stringify(a))}'>
              ${window.UI.escapeHtml(a.label)}: ${window.UI.escapeHtml(a.city)}
            </button>
          `).join('')}
        </div>
      `;
      savedAddressesEl.querySelectorAll('[data-addr]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const a = JSON.parse(btn.dataset.addr);
          document.getElementById('fullName').value = a.full_name;
          document.getElementById('phone').value = a.phone;
          document.getElementById('streetAddress').value = a.street_address;
          document.getElementById('city').value = a.city;
          document.getElementById('state').value = a.state;
          document.getElementById('postalCode').value = a.postal_code;
          document.getElementById('country').value = a.country;
          window.UI.toast(`Loaded "${a.label}" address.`, 'info');
        });
      });
    }
  } catch {
    // Ignore address load errors
  }

  async function renderSummary() {
    const cartRes = await window.API.get('/cart');
    const { items } = cartRes.data;
    let { summary } = cartRes.data;
    if (!items.length) {
      window.location.href = 'cart.html';
      return;
    }

    if (activeCouponCode) {
      try {
        const cRes = await window.API.post('/cart/apply-coupon', { code: activeCouponCode });
        summary = cRes.data.summary;
      } catch {
        activeCouponCode = '';
      }
    }

    summaryEl.innerHTML = `
      <h3 class="mb-2">Order Summary (${summary.itemCount} items)</h3>
      <div style="max-height:260px;overflow-y:auto;margin-bottom:12px;">
        ${items.map((item) => `
          <div class="d-flex align-center gap-2" style="padding:10px 0;border-bottom:1px solid var(--border-color);">
            <img src="${window.UI.escapeHtml(item.image_url || window.UI.FALLBACK_IMG)}" alt="${window.UI.escapeHtml(item.name)}" style="width:52px;height:52px;border-radius:8px;object-fit:cover;" />
            <div style="flex:1;min-width:0;">
              <div class="fw-600" style="font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${window.UI.escapeHtml(item.name)}</div>
              <div class="text-muted" style="font-size:0.8rem;">Qty: ${item.quantity} × ${window.UI.formatCurrency(item.unit_price)}</div>
            </div>
            <strong style="font-size:0.9rem;">${window.UI.formatCurrency(item.line_total)}</strong>
          </div>
        `).join('')}
      </div>
      <div class="summary-row"><span>Subtotal</span><span>${window.UI.formatCurrency(summary.subtotal)}</span></div>
      ${summary.discountAmount > 0 ? `<div class="summary-row text-success"><span>Coupon (${window.UI.escapeHtml(activeCouponCode.toUpperCase())})</span><span>−${window.UI.formatCurrency(summary.discountAmount)}</span></div>` : ''}
      <div class="summary-row"><span>Delivery</span><span>${summary.deliveryCharge === 0 ? '<strong class="text-success">FREE</strong>' : window.UI.formatCurrency(summary.deliveryCharge)}</span></div>
      <div class="coupon-row">
        <input type="text" id="checkoutCoupon" class="form-control" placeholder="Promo code" value="${window.UI.escapeHtml(activeCouponCode)}" />
        <button type="button" class="btn btn-outline btn-sm" id="applyCheckoutCoupon">Apply</button>
      </div>
      <div class="summary-row total"><span>Total</span><span>${window.UI.formatCurrency(summary.totalAmount)}</span></div>
    `;

    document.getElementById('applyCheckoutCoupon')?.addEventListener('click', async () => {
      const code = document.getElementById('checkoutCoupon').value.trim();
      if (!code) {
        activeCouponCode = '';
        await renderSummary();
        return;
      }
      try {
        const res = await window.API.post('/cart/apply-coupon', { code });
        activeCouponCode = res.data.coupon.code;
        window.UI.toast(res.message, 'success');
        await renderSummary();
      } catch (err) {
        window.UI.toast(err.message, 'error');
      }
    });
  }

  await renderSummary();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Placing Order...';

    const paymentMethod = form.querySelector('input[name="paymentMethod"]:checked')?.value || 'cod';
    const payload = {
      fullName: document.getElementById('fullName').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      email: document.getElementById('email').value.trim(),
      streetAddress: document.getElementById('streetAddress').value.trim(),
      city: document.getElementById('city').value.trim(),
      state: document.getElementById('state').value.trim(),
      postalCode: document.getElementById('postalCode').value.trim(),
      country: document.getElementById('country').value.trim() || 'United States',
      notes: document.getElementById('notes').value.trim(),
      paymentMethod,
      couponCode: activeCouponCode || null,
    };

    try {
      const res = await window.API.post('/orders', payload);
      window.CartService.updateBadge(0);
      window.location.href = `order-confirmation.html?id=${res.data.order.id}`;
    } catch (err) {
      window.UI.toast(err.message || 'Could not place order.', 'error');
      btn.disabled = false;
      btn.textContent = 'Place Order';
    }
  });
});
