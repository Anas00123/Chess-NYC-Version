// ── Promo Carousel ──
const promoTrack = document.getElementById('promoTrack');
const promoDots = document.querySelectorAll('#promoDots button');

if (promoTrack && promoDots.length) {
  let promoCur = 0;

  function promoGoTo(i) {
    promoCur = (i + promoDots.length) % promoDots.length;
    const w = promoTrack.children[0].offsetWidth + 24;
    promoTrack.style.transform = `translateX(-${promoCur * w}px)`;
    promoDots.forEach((d, idx) => d.classList.toggle('active', idx === promoCur));
  }

  promoDots.forEach((d, i) => d.addEventListener('click', () => promoGoTo(i)));
  setInterval(() => promoGoTo(promoCur + 1), 3000);
}

// ── Testimonials Carousel ──
const testiTrack = document.getElementById('testiTrack');

if (testiTrack) {
  const testiCards = testiTrack.querySelectorAll('.testi-card');
  const testiPrevBtn = document.querySelector('.testi-btn-prev');
  const testiNextBtn = document.querySelector('.testi-btn-next');

  if (testiCards.length) {
    let testiCur = 0;

    function testiGoTo(i) {
      testiCur = (i + testiCards.length) % testiCards.length;
      const cardW = testiCards[0].offsetWidth; // px width of one card
      testiTrack.style.transform = `translateX(-${testiCur * cardW}px)`;
    }

    if (testiPrevBtn) testiPrevBtn.addEventListener('click', () => testiGoTo(testiCur - 1));
    if (testiNextBtn) testiNextBtn.addEventListener('click', () => testiGoTo(testiCur + 1));

    setInterval(() => testiGoTo(testiCur + 1), 5000);

    // Recalculate on resize so position stays correct
    window.addEventListener('resize', () => testiGoTo(testiCur));
  }
}