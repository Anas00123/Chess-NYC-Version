// online-camps.js
// 1. Scroll-reveal animation
// 2. Staggered reveal delays
// 3. Pricing logic
// 4. Quantity stepper

document.addEventListener('DOMContentLoaded', function () {

  /* ------ 1. Scroll-reveal ------ */
  var revealEls = document.querySelectorAll('.oc-reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ------ 2. Stagger child cards ------ */
  document.querySelectorAll('.oc-stagger').forEach(function (group) {
    group.querySelectorAll('.oc-reveal').forEach(function (card, i) {
      card.style.transitionDelay = (i * 0.12) + 's';
    });
  });

  /* ------ 3. Pricing logic ------ */
  var durationSelect = document.getElementById('ocDuration');
  var priceDisplay   = document.getElementById('ocPriceDisplay');
  var finalTotalEl   = document.getElementById('ocFinalTotal');

  /* ------ 4. Quantity stepper ------ */
  var qtyInput = document.getElementById('htQty');
  var minusBtn = document.getElementById('htMinus');
  var plusBtn  = document.getElementById('htPlus');

  function updatePrice() {
    if (!durationSelect) return;

    // Price comes directly from selected option value
    var unitPrice = parseFloat(durationSelect.value) || 0;

    // Quantity
    var qty = qtyInput
      ? (parseInt(qtyInput.value, 10) || 1)
      : 1;

    // Total
    var total = unitPrice * qty;

    // Show single item price
    if (priceDisplay) {
      priceDisplay.textContent = '$' + unitPrice.toFixed(2);
    }

    // Show total price
    if (finalTotalEl) {
      finalTotalEl.textContent = '$' + total.toFixed(2);
    }
  }

  // Duration change
  if (durationSelect) {
    durationSelect.addEventListener('change', updatePrice);
  }

  // Quantity decrease
  if (minusBtn) {
    minusBtn.addEventListener('click', function () {
      qtyInput.value = Math.max(
        1,
        (parseInt(qtyInput.value, 10) || 1) - 1
      );

      updatePrice();
    });
  }

  // Quantity increase
  if (plusBtn) {
    plusBtn.addEventListener('click', function () {
      qtyInput.value =
        (parseInt(qtyInput.value, 10) || 1) + 1;

      updatePrice();
    });
  }

  // Manual quantity change (future-proof)
  if (qtyInput) {
    qtyInput.addEventListener('change', function () {
      qtyInput.value = Math.max(
        1,
        parseInt(qtyInput.value, 10) || 1
      );

      updatePrice();
    });
  }

  // Initial calculation
  updatePrice();

});