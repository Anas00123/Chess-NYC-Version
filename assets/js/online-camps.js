// online-camps.js — pricing logic for the Online Camps register form

document.addEventListener('DOMContentLoaded', function () {

  var priceDisplay = document.querySelector('[style*="54.00"]');
  var finalTotalEl = document.getElementById('ocFinalTotal');

  var durationPrices = { 0: 54, 1: 89, 2: 120 };

  function recalc() {
    var duration = document.getElementById('ocDuration');
    var idx = duration ? duration.selectedIndex : 0;
    var price = durationPrices[idx] || 54;

    // Update inline price display (the purple $xx.00 under duration)
    var inlinePrice = document.querySelector('.oc-duration-price');
    if (inlinePrice) inlinePrice.textContent = '$' + price.toFixed(2);

    if (finalTotalEl) finalTotalEl.textContent = '$' + price.toFixed(2);
  }

  var dur = document.getElementById('ocDuration');
  if (dur) dur.addEventListener('change', recalc);

  recalc();
});