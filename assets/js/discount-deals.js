/* ══════════════════════════════════════
   discount-deals.js
══════════════════════════════════════ */

let qty = 1;

const selects = [
  document.getElementById('playNGo'),
  document.getElementById('campsPacks'),
  document.getElementById('lessonsPacks'),
  document.getElementById('lifetime'),
];

const optionsAmountEl = document.getElementById('optionsAmount');
const finalTotalEl    = document.getElementById('finalTotal');
const qtyInput        = document.getElementById('qtyInput');
const qtyMinus        = document.getElementById('qtyMinus');
const qtyPlus         = document.getElementById('qtyPlus');
const registerBtn     = document.getElementById('registerBtn');

/* ── Calculate totals ── */
function calcTotal() {
  let optionsTotal = 0;
  selects.forEach(sel => {
    const val = parseFloat(sel.value);
    if (!isNaN(val)) optionsTotal += val;
  });
  const finalTotal = optionsTotal * qty;
  optionsAmountEl.textContent = '$' + optionsTotal.toFixed(2);
  finalTotalEl.textContent    = '$' + finalTotal.toFixed(2);
}

/* ── Highlight selected selects ── */
function updateSelectStyle(sel) {
  sel.classList.toggle('dd-select--chosen', sel.value !== '');
}

selects.forEach(sel => {
  sel.addEventListener('change', () => {
    calcTotal();
    updateSelectStyle(sel);
  });
});

/* ── Qty controls ── */
qtyMinus.addEventListener('click', () => {
  if (qty > 1) { qty--; qtyInput.value = qty; calcTotal(); }
});
qtyPlus.addEventListener('click', () => {
  if (qty < 99) { qty++; qtyInput.value = qty; calcTotal(); }
});

/* ── Register ── */
registerBtn.addEventListener('click', () => {
  const hasSelection = selects.some(sel => sel.value !== '');
  if (!hasSelection) {
    alert('Please select at least one option before registering.');
    return;
  }
  const lines = selects
    .filter(sel => sel.value !== '')
    .map(sel => {
      const label  = sel.closest('.dd-field-group').querySelector('.dd-label').textContent.trim();
      const option = sel.options[sel.selectedIndex].text;
      return `• ${label}: ${option}`;
    });
  alert(
    'Registration Summary:\n\n' +
    lines.join('\n') +
    '\n\nQuantity: ' + qty +
    '\nFinal Total: ' + finalTotalEl.textContent +
    '\n\nThank you! Your bonus voucher will be sent after the transaction is complete.'
  );
});

/* ── Init ── */
calcTotal();