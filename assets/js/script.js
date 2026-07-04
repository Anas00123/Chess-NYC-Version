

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