(function () {
  const flipInner = document.getElementById('flipInner');
  const front     = flipInner.querySelector('.flip-front');
  const back      = flipInner.querySelector('.flip-back');

  // ── Sync height so wrapper never collapses ──
  function syncHeight() {
    // Briefly unlayer back to measure its natural height
    back.style.visibility = 'hidden';
    back.style.transform  = 'none';
    back.style.position   = 'static';

    const h = Math.max(front.offsetHeight, back.offsetHeight);
    flipInner.style.height = h + 'px';

    // Restore back to its flipped-face position
    back.style.position   = 'absolute';
    back.style.transform  = 'rotateY(180deg)';
    back.style.visibility = 'visible';
  }

  // Run after fonts/images settle
  window.addEventListener('load', syncHeight);
  window.addEventListener('resize', syncHeight);
  syncHeight();

  // ── Flip to Reset ──
  document.getElementById('forgotLink').addEventListener('click', function (e) {
    e.preventDefault();
    syncHeight(); // re-measure before flipping in case layout shifted
    flipInner.classList.add('flipped');
  });

  // ── Flip back to Login ──
  document.getElementById('backToLogin').addEventListener('click', function (e) {
    e.preventDefault();
    flipInner.classList.remove('flipped');
  });

  // ── Password toggle ──
  const pwd     = document.getElementById('loginPassword');
  const eyeIcon = document.getElementById('eyeIcon');

  document.getElementById('togglePwd').addEventListener('click', function () {
    const isHidden = pwd.type === 'password';
    pwd.type            = isHidden ? 'text' : 'password';
    eyeIcon.className   = isHidden ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
  });

})();