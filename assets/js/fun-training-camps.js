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
  var qtyInputs = document.querySelectorAll(".dd-qty-input");

var pizzaQty = qtyInputs.length > 0 ? parseInt(qtyInputs[0].value, 10) || 1 : 1;
var iceQty = qtyInputs.length > 1 ? parseInt(qtyInputs[1].value, 10) || 1 : 1;
var registerQty = qtyInputs.length > 2 ? parseInt(qtyInputs[2].value, 10) || 1 : 1;

var pizzaPrice = getVal(pizzaSelect) * pizzaQty;
var icePrice   = getVal(iceSelect) * iceQty;

var options = pickupExtra + pizzaPrice + icePrice;
var total   = (campPrice + options) * registerQty;

    if (optionsEl) optionsEl.textContent = '$' + options.toFixed(2);
    if (finalEl)   finalEl.textContent   = '$' + total.toFixed(2);
  }

  [campSelect, pickupSelect, pizzaSelect, iceSelect].forEach(function (sel) {
    if (sel) sel.addEventListener('change', recalc);
  });

  document.querySelectorAll(".dd-qty-stepper").forEach(function (stepper) {

    var minus = stepper.querySelector(".qty-minus");
    var plus = stepper.querySelector(".qty-plus");
    var input = stepper.querySelector(".dd-qty-input");

    if (!minus || !plus || !input) return;

    minus.addEventListener("click", function () {

        var qty = parseInt(input.value, 10) || 1;

        if (qty > 1) {
            input.value = qty - 1;
            recalc();
        }

    });

    plus.addEventListener("click", function () {

        var qty = parseInt(input.value, 10) || 1;

        input.value = qty + 1;
        recalc();

    });

});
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

  document.querySelectorAll('.dd-qty-stepper').forEach(function(stepper) {

    var minus = stepper.querySelector('.qty-minus');
    var plus  = stepper.querySelector('.qty-plus');
    var input = stepper.querySelector('.dd-qty-input');

    minus.addEventListener('click', function() {

        var qty = parseInt(input.value, 10) || 1;

        if (qty > 1) {
            input.value = qty - 1;
            recalc();
        }

    });

    plus.addEventListener('click', function() {

        var qty = parseInt(input.value, 10) || 1;

        input.value = qty + 1;
        recalc();

    });

});
});