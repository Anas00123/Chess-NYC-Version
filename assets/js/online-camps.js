// online-camps.js
// 1. Scroll-reveal animation (IntersectionObserver on .oc-reveal elements)
// 2. Staggered reveal delays for card grids
// 3. Pricing logic on the register form
// 4. Qty stepper buttons
 
document.addEventListener('DOMContentLoaded', function () {
 
  /* ------ 1. Scroll-reveal ------ */
  var revealEls = document.querySelectorAll('.oc-reveal');
 
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
 
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }
 
  /* ------ 2. Stagger child cards inside .oc-stagger containers ------ */
  document.querySelectorAll('.oc-stagger').forEach(function (group) {
    group.querySelectorAll('.oc-reveal').forEach(function (card, i) {
      card.style.transitionDelay = (i * 0.12) + 's';
    });
  });
 
  /* ------ 3. Pricing logic ------ */
  var durationPrices = {
    0: 54,   // 2-hour session
    1: 89,   // Full day
    2: 120   // Weekly
  };
 
  var durationSelect  = document.getElementById('ocDuration');
  var priceDisplay    = document.getElementById('ocPriceDisplay');
  var finalTotalEl    = document.getElementById('ocFinalTotal');
 
  function updatePrice() {
    if (!durationSelect) return;
    var idx   = durationSelect.selectedIndex;
    var price = durationPrices[idx] !== undefined ? durationPrices[idx] : 54;
    if (priceDisplay)  priceDisplay.textContent  = '$' + price.toFixed(2);
    if (finalTotalEl)  finalTotalEl.textContent  = '$' + price.toFixed(2);
  }
 
  if (durationSelect) {
    durationSelect.addEventListener('change', updatePrice);
    updatePrice();
  }
 
  /* ------ 4. Qty stepper ------ */
  document.querySelectorAll('.oc-qty-decrease').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1);
    });
  });
 
  document.querySelectorAll('.oc-qty-increase').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.value = (parseInt(input.value, 10) || 1) + 1;
    });
  });
 
});
 