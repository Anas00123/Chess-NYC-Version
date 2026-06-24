// after-school-online.js
// Shared pricing + validation logic for:
//   advancing-in-chess.html  (ids: aicDuration, aicDate, aicCoach, aicQty…)
//   gm-inspired-tag-training.html (ids: gmDuration, gmDate, gmCoach, gmQty…)
// Auto-detects which page it's on by checking which prefix exists.

document.addEventListener('DOMContentLoaded', function () {

  // Detect prefix
  var prefix = document.getElementById('aicDuration') ? 'aic' : 'gm';

  var durEl        = document.getElementById(prefix + 'Duration');
  var dateEl       = document.getElementById(prefix + 'Date');
  var qtyEl        = document.getElementById(prefix + 'Qty');
  var inlinePriceEl= document.getElementById(prefix + 'InlinePrice');
  var optionsAmtEl = document.getElementById(prefix + 'OptionsAmt');
  var finalLabelEl = document.getElementById(prefix + 'FinalTotalLabel');
  var bigPriceEl   = document.getElementById(prefix + 'BigPrice');
  var submitBtn    = document.getElementById(prefix + 'SubmitBtn');

  function fmt(n) { return '$' + parseFloat(n || 0).toFixed(2); }

  function getQty() { return Math.max(1, parseInt((qtyEl && qtyEl.value) || 1, 10)); }

  function recalc() {
    var base = durEl ? (parseFloat(durEl.value) || 0) : 0;
    var qty  = getQty();
    var total = base * qty;

    // Show inline price under duration select
    if (inlinePriceEl) {
      inlinePriceEl.textContent = base > 0 ? fmt(base) + ' per session' : '';
      inlinePriceEl.style.display = base > 0 ? 'block' : 'none';
    }

    if (optionsAmtEl)  optionsAmtEl.textContent  = fmt(0);
    if (finalLabelEl)  finalLabelEl.textContent   = fmt(total);
    if (bigPriceEl)    bigPriceEl.textContent      = fmt(total);
  }

  // Qty steppers
  function clamp(el, delta) {
    el.value = Math.max(1, (parseInt(el.value, 10) || 1) + delta);
  }

  document.querySelectorAll('.aso-qty-decrease').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.dataset.target);
      if (el) { clamp(el, -1); recalc(); }
    });
  });

  document.querySelectorAll('.aso-qty-increase').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById(btn.dataset.target);
      if (el) { clamp(el, 1); recalc(); }
    });
  });

  // Recalc on change
  if (durEl)  durEl.addEventListener('change',  function () { validateField(durEl);  recalc(); });
  if (dateEl) dateEl.addEventListener('change', function () { validateField(dateEl); recalc(); });

  // Validation
  var requiredFields = [durEl, dateEl].filter(Boolean);

  function validateField(el) {
    if (!el) return true;
    var valid = el.value && el.value.trim() !== '';
    el.classList.toggle('is-invalid', !valid);
    el.classList.toggle('is-valid',   valid);
    return valid;
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', function () {
      var allValid = true;
      requiredFields.forEach(function (el) {
        if (!validateField(el)) allValid = false;
      });
      if (!allValid) {
        var first = document.querySelector('.is-invalid');
        if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      alert('Registration submitted! Check your email for confirmation.');
    });
  }

  recalc();
});