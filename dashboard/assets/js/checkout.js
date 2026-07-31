document.addEventListener('DOMContentLoaded', async () => {
  let currentCart = null;
  let currentCoupon = null;
  let couponDetails = null;
 
  const fmtPrice = n => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const escHtml = s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
 
  const itemsContainer = document.getElementById('itemsContainer');
  const uiSubtotal = document.getElementById('uiSubtotal');
  const uiDiscount = document.getElementById('uiDiscount');
  const discountRow = document.getElementById('discountRow');
  const uiAddons = document.getElementById('uiAddons');
  const addonsRow = document.getElementById('addonsRow');
  const uiTax = document.getElementById('uiTax');
  const taxRow = document.getElementById('taxRow');
  const uiGrandTotal = document.getElementById('uiGrandTotal');
  const uiGrandTotalOriginal = document.getElementById('uiGrandTotalOriginal');
  const savedRow = document.getElementById('savedRow');
  const uiSaved = document.getElementById('uiSaved');
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  const couponInput = document.getElementById('couponInput');
  const applyCouponBtn = document.getElementById('applyCouponBtn');
  const couponAlert = document.getElementById('couponAlert');
  const orderNotes = document.getElementById('orderNotes');
 
  async function loadCheckout() {
    try {
      currentCart = await api.get(ENDPOINTS.CART);
      if (!currentCart || !currentCart.cartItems || currentCart.cartItems.length === 0) {
        window.location.href = '/dashboard/cart.html';
        return;
      }
      await refreshPreview();
    } catch (err) {
      if (err.status === 401) {
        window.location.href = '/my-account.html';
      } else {
        itemsContainer.innerHTML = `<div class="text-danger">Failed to load cart: ${escHtml(err.message)}</div>`;
      }
    }
  }
 
  // The API (CheckoutSummaryResponseDto) only returns a single aggregate
  // couponDiscount figure — there's no per-item breakdown. The backend
  // applies the coupon to product prices only (never to addons). But
  // item.totalPrice on the cart item includes addon cost too, so we have
  // to strip that out first to get the item's product-only value before
  // splitting the discount proportionally — otherwise addon dollars get
  // counted as if they were discountable product dollars.
  function getItemProductPrice(item) {
    const addonCost = (item.addons || []).reduce(
      (sum, a) => sum + (a.addonPrice || 0) * (a.quantity || 1), 0
    );
    return Math.max(0, (item.totalPrice || 0) - addonCost);
  }
 
  function getItemDiscount(item, preview) {
    const isFreeShipping = preview.discountType === 'FREE_SHIPPING' ||
                           (preview.coupon && preview.coupon.discountType === 'FREE_SHIPPING') ||
                           (couponDetails && couponDetails.discountType === 'FREE_SHIPPING');
    if (isFreeShipping) return 0;
 
    const discountAmount = preview.couponDiscount || 0;
    if (discountAmount <= 0) return 0;
 
    const subtotal = preview.subtotal || 1; // product-only subtotal from backend
    const itemProductPrice = getItemProductPrice(item);
    return discountAmount * (itemProductPrice / subtotal);
  }
 
  async function refreshPreview() {
    try {
      const payload = {
        cartId: currentCart.id,
        couponCode: currentCoupon || null
      };
 
      const preview = await api.post('/api/checkout/preview', payload);
 
      itemsContainer.innerHTML = '';
      currentCart.cartItems.forEach(item => {
        let addonsHtml = '';
        if (item.addons && item.addons.length > 0) {
          addonsHtml = item.addons.map(a =>
            `<span class="addon-badge">${escHtml(a.addonName)} (x${a.quantity})</span>`
          ).join('');
        }
 
        let fieldsHtml = '';
        const selections = item.selections || item.dynamicFields || [];
        if (selections.length > 0) {
          fieldsHtml = selections.map(f => {
            const attrName = f.attributeName || f.attributeDefinitionName || f.name || 'Option';
            const selVal = f.selectedValue || f.value || '';
            return `<div class="item-meta">${escHtml(attrName)}: <strong>${escHtml(selVal)}</strong></div>`;
          }).join('');
        }
 
        const itemDiscount = currentCoupon ? getItemDiscount(item, preview) : 0;
        const discountedPrice = Math.max(0, item.totalPrice - itemDiscount);
        const isEligible = itemDiscount > 0;
 
        let priceHtml = '';
        if (isEligible) {
          priceHtml = `
            <div class="item-price text-end">
              <span style="text-decoration: line-through; color: #a89bb0; font-size: 0.9em; margin-right: 8px;">${fmtPrice(item.totalPrice)}</span>
              <span style="color: var(--purple); font-weight: 800;">${fmtPrice(discountedPrice)}</span>
            </div>
          `;
        } else {
          priceHtml = `<div class="item-price">${fmtPrice(item.totalPrice)}</div>`;
        }
 
        // Note: the coupon discount only ever applies to the item's base
        // product price (item.totalPrice) — addon costs are never discounted.
        let couponBadgeHtml = '';
        if (isEligible) {
          couponBadgeHtml = `<div class="coupon-eligible-badge"><i class="fa-solid fa-tag"></i> Coupon applied (-${fmtPrice(itemDiscount)})</div>`;
        }
 
        const div = document.createElement('div');
        div.className = 'summary-item';
        div.innerHTML = `
          <div>
            <div class="item-title">${escHtml(item.productName || 'Product')} (x${item.quantity})</div>
            ${item.studentName ? `<div class="item-meta">Student: ${escHtml(item.studentName)}</div>` : ''}
            ${fieldsHtml}
            ${addonsHtml ? `<div class="mt-1">${addonsHtml}</div>` : ''}
            ${couponBadgeHtml}
          </div>
          ${priceHtml}
        `;
        itemsContainer.appendChild(div);
      });
 
      // Update Summary Totals (fields match CheckoutSummaryResponseDto:
      // subtotal, couponDiscount, addonsTotal, tax, grandTotal)
      const subtotal = preview.subtotal || currentCart.cartTotal || 0;
      const discountAmount = preview.couponDiscount || 0;
      const addonsTotal = preview.addonsTotal || 0;
      const tax = preview.tax || 0;
      const grandTotal = preview.grandTotal != null
        ? preview.grandTotal
        : (subtotal + addonsTotal + tax - discountAmount);
      // The "original" total is what it would have cost with no coupon applied
      const originalTotal = grandTotal + discountAmount;
 
      uiSubtotal.textContent = fmtPrice(subtotal);
      uiSubtotal.classList.remove('skeleton');
 
      const isFreeShipping = preview.discountType === 'FREE_SHIPPING' ||
                             (preview.coupon && preview.coupon.discountType === 'FREE_SHIPPING') ||
                             (couponDetails && couponDetails.discountType === 'FREE_SHIPPING');
      const shippingCost = preview.shipping != null ? preview.shipping : (preview.shippingCost != null ? preview.shippingCost : 0);
 
      const shippingRow = document.getElementById('shippingRow');
      const uiShipping = document.getElementById('uiShipping');
 
      if (isFreeShipping) {
        if (shippingRow && uiShipping) {
          shippingRow.style.display = 'flex';
          const originalShipping = shippingCost > 0 ? shippingCost : 10.00; // Fallback shipping cost
          uiShipping.innerHTML = `<span style="text-decoration: line-through; color: #a89bb0; margin-right: 8px;">${fmtPrice(originalShipping)}</span><span style="color: var(--success); font-weight: bold;">$0.00</span>`;
        }
        discountRow.style.display = 'none';
      } else {
        if (shippingCost > 0) {
          if (shippingRow && uiShipping) {
            shippingRow.style.display = 'flex';
            uiShipping.textContent = fmtPrice(shippingCost);
          }
        } else {
          if (shippingRow) shippingRow.style.display = 'none';
        }
 
        if (discountAmount > 0) {
          discountRow.style.display = 'flex';
          uiDiscount.textContent = '-' + fmtPrice(discountAmount);
        } else {
          discountRow.style.display = 'none';
        }
      }
 
      if (addonsTotal > 0) {
        addonsRow.style.display = 'flex';
        uiAddons.textContent = fmtPrice(addonsTotal);
      } else {
        addonsRow.style.display = 'none';
      }
 
      if (tax > 0) {
        taxRow.style.display = 'flex';
        uiTax.textContent = fmtPrice(tax);
      } else {
        taxRow.style.display = 'none';
      }
 
      // Amazon-style: show the pre-discount total struck through, and the
      // final total in green, plus a "you saved" line, whenever a coupon
      // discount is active.
      if (discountAmount > 0) {
        uiGrandTotalOriginal.textContent = fmtPrice(originalTotal);
        uiGrandTotalOriginal.style.display = 'inline';
        uiGrandTotal.style.color = 'var(--success)';
        savedRow.style.display = 'flex';
        uiSaved.innerHTML = `<i class="fa-solid fa-tag"></i> You saved ${fmtPrice(discountAmount)}`;
      } else {
        uiGrandTotalOriginal.style.display = 'none';
        uiGrandTotal.style.color = '';
        savedRow.style.display = 'none';
      }
 
      uiGrandTotal.textContent = fmtPrice(grandTotal);
      uiGrandTotal.classList.remove('skeleton');
 
      placeOrderBtn.disabled = false;
 
      return preview;
    } catch (err) {
      itemsContainer.innerHTML = `<div class="text-danger">Failed to preview checkout: ${escHtml(err.message)}</div>`;
    }
  }
 
  applyCouponBtn.addEventListener('click', async () => {
    const code = couponInput.value.trim();
    if (!code) return;
    applyCouponBtn.disabled = true;
    try {
      const testPreview = await api.post('/api/checkout/preview', {
        cartId: currentCart.id,
        couponCode: code
      });
     
      currentCoupon = code;
 
      // Fetch coupon details to check type
      try {
        couponDetails = await api.get(ENDPOINTS.COUPON_BY_CODE ? ENDPOINTS.COUPON_BY_CODE(code) : `/api/coupons/code/${code}`);
      } catch (e) {
        console.warn("Could not retrieve coupon details for type checking, falling back.", e);
        couponDetails = null;
      }
 
      const isFreeShipping = (testPreview.discountType === 'FREE_SHIPPING') ||
                             (testPreview.coupon && testPreview.coupon.discountType === 'FREE_SHIPPING') ||
                             (couponDetails && couponDetails.discountType === 'FREE_SHIPPING');
 
      couponAlert.className = 'alert success';
      if (isFreeShipping) {
        couponAlert.innerHTML = `
          <div class="alert-main-line"><i class="fa-solid fa-circle-check"></i> Coupon applied — Free Shipping active!</div>
        `;
      } else {
        const savedAmount = testPreview.couponDiscount || 0;
        couponAlert.innerHTML = `
          <div class="alert-main-line"><i class="fa-solid fa-circle-check"></i> Coupon applied — you saved ${fmtPrice(savedAmount)}!</div>
          <div class="alert-products-line">Applies to product prices only; addon costs are not discounted.</div>
        `;
      }
      couponAlert.style.display = 'flex';
 
      await refreshPreview();
    } catch (err) {
      let msg = 'Invalid coupon';
      const code = err.code || err.errorCode || (err.message && err.message.toUpperCase());
     
      if (code === 'COUPON_NOT_ELIGIBLE') {
        msg = "This coupon isn't available for your account.";
      } else if (code === 'COUPON_USAGE_LIMIT_EXCEEDED') {
        msg = "This coupon has reached its usage limit.";
      } else if (code === 'COUPON_NOT_STACKABLE') {
        msg = "This coupon can't be combined with another applied coupon. Remove the current coupon first.";
      } else if (code === 'COUPON_MIN_ORDER_NOT_MET') {
        const minAmt = err.minOrderAmount || (err.details && err.details.minOrderAmount);
        if (minAmt) {
          msg = `Add more to your cart to use this coupon (minimum order amount of ${fmtPrice(minAmt)} required).`;
        } else {
          msg = "Add more to your cart to use this coupon.";
        }
      } else {
        msg = err.message || 'Invalid coupon';
      }
 
      couponAlert.className = 'alert error';
      couponAlert.innerHTML = `<div class="alert-main-line"><i class="fa-solid fa-circle-xmark"></i> ${escHtml(msg)}</div>`;
      couponAlert.style.display = 'flex';
    } finally {
      applyCouponBtn.disabled = false;
    }
  });
 
  placeOrderBtn.addEventListener('click', async () => {
    placeOrderBtn.disabled = true;
    placeOrderBtn.classList.add('loading');
    try {
      const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now().toString(36) + Math.random().toString(36).substr(2);
 
      const order = await api.post('/api/checkout/place-order', {
        cartId: currentCart.id,
        couponCode: currentCoupon || null,
        notes: orderNotes ? orderNotes.value.trim() : null
      }, {
        headers: {
          'Idempotency-Key': idempotencyKey
        }
      });
 
      const sessionUrlData = await api.post(`/api/payments/checkout-session/${order.id}`, {});
      if (sessionUrlData && sessionUrlData.url) {
        window.location.href = sessionUrlData.url;
      } else {
        window.location.href = '/dashboard/orders.html';
      }
    } catch (err) {
      alert('Failed to place order: ' + err.message);
      placeOrderBtn.disabled = false;
      placeOrderBtn.classList.remove('loading');
    }
  });
 
  loadCheckout();
});
 