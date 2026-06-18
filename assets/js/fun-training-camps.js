// fun-training-camps.js — quantity steppers + thumbnail/carousel sync
// for the Fun & Training Camps™ product page.
//
// Note: the accordion's "only one open at a time" behavior and the
// image slider both come from Bootstrap's built-in Collapse and
// Carousel components (data-bs-* attributes in the HTML) — no custom
// JS needed for those. This file only covers what Bootstrap doesn't:
// the qty steppers and keeping the thumbnail row in sync with the
// active carousel slide.

document.addEventListener('DOMContentLoaded', function () {

  // ── Quantity steppers (Pizza, Ice-Cream, Register qty) ──
  function clampQty(input, delta) {
    var current = parseInt(input.value, 10) || 1;
    input.value = Math.max(1, current + delta);
  }

  // Base price for the currently selected camp option. Update this
  // (or wire it to the "Choose Regular Camps" select's price) so the
  // Final Total reflects the real selection.
  var basePrice = 154;
  var finalTotalEl = document.getElementById('fntcFinalTotal');

  function updateFinalTotal() {
    if (!finalTotalEl) return;
    var registerQty = document.getElementById('fntcRegisterQty');
    var qty = parseInt(registerQty ? registerQty.value : 1, 10) || 1;
    finalTotalEl.textContent = '$' + (basePrice * qty).toFixed(2);
  }

  function handleQtyClick(btn, delta) {
    var input = document.getElementById(btn.dataset.target);
    if (!input) return;
    clampQty(input, delta);
    if (input.id === 'fntcRegisterQty') updateFinalTotal();
  }

  document.querySelectorAll('.fntc-qty-decrease').forEach(function (btn) {
    btn.addEventListener('click', function () { handleQtyClick(btn, -1); });
  });

  document.querySelectorAll('.fntc-qty-increase').forEach(function (btn) {
    btn.addEventListener('click', function () { handleQtyClick(btn, 1); });
  });

  // ── Keep the thumbnail row in sync with the Bootstrap carousel ──
  var carouselEl = document.getElementById('fntcCarousel');
  var thumbs = document.querySelectorAll('.fntc-thumb');

  if (carouselEl && thumbs.length) {
    carouselEl.addEventListener('slide.bs.carousel', function (event) {
      thumbs.forEach(function (thumb, index) {
        thumb.classList.toggle('active', index === event.to);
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