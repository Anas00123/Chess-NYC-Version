// fun-training-camps.js
// 1. Scroll-reveal (IntersectionObserver on .fntc-reveal)
// 2. Staggered delays for groups marked .fntc-stagger
// 3. Qty steppers (Pizza, Ice-Cream, Register)
// 4. Live Final Total calculation
// 5. Thumbnail / carousel sync

document.addEventListener('DOMContentLoaded', function () {

  /* -- 1. Scroll-reveal -- */
  var revealEls = document.querySelectorAll('.fntc-reveal');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* -- 2. Stagger delays -- */
  document.querySelectorAll('.fntc-stagger').forEach(function (group) {
    group.querySelectorAll('.fntc-reveal').forEach(function (card, i) {
      card.style.transitionDelay = (i * 0.12) + 's';
    });
  });

  /* -- 3 & 4. Qty steppers + live total -- */
  var campSelect    = document.getElementById('fntcCampType');
  var pickupSelect  = document.getElementById('fntcPickup');
  var pizzaSelect   = document.getElementById('fntcPizza');
  var iceSelect     = document.getElementById('fntcIceCream');
  var optionsEl     = document.getElementById('fntcOptionsAmount');
  var finalEl       = document.getElementById('fntcFinalTotal');

  function getVal(selectEl) {
    return parseFloat(selectEl ? selectEl.value : 0) || 0;
  }

  function recalc() {
    var campPrice   = getVal(campSelect);
    var pickupExtra = getVal(pickupSelect);
    var pizzaPrice  = getVal(pizzaSelect)  * (parseInt(document.getElementById('fntcPizzaQty')   ? document.getElementById('fntcPizzaQty').value   : 1) || 1);
    var icePrice    = getVal(iceSelect)    * (parseInt(document.getElementById('fntcIceCreamQty') ? document.getElementById('fntcIceCreamQty').value : 1) || 1);
    var qty         = parseInt(document.getElementById('fntcRegisterQty') ? document.getElementById('fntcRegisterQty').value : 1) || 1;

    var options = pickupExtra + pizzaPrice + icePrice;
    var total   = (campPrice + options) * qty;

    if (optionsEl) optionsEl.textContent = '$' + options.toFixed(2);
    if (finalEl)   finalEl.textContent   = '$' + total.toFixed(2);
  }

  [campSelect, pickupSelect, pizzaSelect, iceSelect].forEach(function (sel) {
    if (sel) sel.addEventListener('change', recalc);
  });

  function clamp(input, delta) {
    var v = Math.max(1, (parseInt(input.value, 10) || 1) + delta);
    input.value = v;
  }

  document.querySelectorAll('.fntc-qty-decrease').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      if (input) { clamp(input, -1); recalc(); }
    });
  });

  document.querySelectorAll('.fntc-qty-increase').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var input = document.getElementById(btn.dataset.target);
      if (input) { clamp(input, 1); recalc(); }
    });
  });

  recalc();

  /* -- 5. Thumbnail / carousel sync -- */
  var carouselEl = document.getElementById('fntcCarousel');
  var thumbs     = document.querySelectorAll('.fntc-thumb');

  if (carouselEl && thumbs.length) {
    carouselEl.addEventListener('slide.bs.carousel', function (event) {
      thumbs.forEach(function (t, i) {
        t.classList.toggle('active', i === event.to);
      });
    });
    thumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        thumbs.forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
      });
    });
  }

});