  // Swap main image when a thumbnail is clicked
  document.querySelectorAll('.donation-thumb').forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      document.querySelectorAll('.donation-thumb').forEach(function (t) { t.classList.remove('active'); });
      thumb.classList.add('active');
      document.getElementById('donationMainImg').src = thumb.getAttribute('data-img');
    });
  });

  // Quantity stepper
  var qtyInput = document.getElementById('qtyInput');
  document.getElementById('qtyDecrease').addEventListener('click', function () {
    var val = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);
    qtyInput.value = val;
  });
  document.getElementById('qtyIncrease').addEventListener('click', function () {
    var val = (parseInt(qtyInput.value, 10) || 1) + 1;
    qtyInput.value = val;
  });