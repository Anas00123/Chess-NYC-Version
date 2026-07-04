/* ════════════════════════════════════════════════════════════
   Scroll-To-Top — reusable component
   Drop this on any page:  <script src="/components/scroll-to-top.js" defer></script>
   Injects its own styles + button. No separate CSS file needed.
════════════════════════════════════════════════════════════ */
(function () {
  if (document.getElementById("stt-btn")) return; // avoid double-init

  /* ---------- styles ---------- */
  const style = document.createElement("style");
  style.textContent = `
    #stt-btn {
      position: fixed;
      bottom: 4.2rem;
      right: 30px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--gold-dark, #c9a227);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(10px);
      transition: opacity .3s ease, transform .3s ease, visibility .3s, background .2s;
      z-index: 10000;
      padding: 0;
    }
    #stt-btn.stt-show {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0);
    }
    #stt-btn:hover { background: var(--gold-dark, #c9a227); filter: brightness(1.08); }
    #stt-btn svg { width: 20px; height: 20px; fill: #fff; }
  `;
  document.head.appendChild(style);

  /* ---------- markup ---------- */
  const btn = document.createElement("button");
  btn.id = "stt-btn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Back to top");
  btn.setAttribute("title", "Back to top");
  btn.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4L4 12h5v8h6v-8h5z"/>
    </svg>
  `;
  document.body.appendChild(btn);

  /* ---------- show/hide on scroll ---------- */
  window.addEventListener(
    "scroll",
    () => btn.classList.toggle("stt-show", window.scrollY > 300),
    { passive: true }
  );

  /* ---------- smooth, constant-speed scroll to top ---------- */
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let rafId = null;
  let userInterrupted = false;

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function cancelScroll() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function scrollToTop() {
    cancelScroll();
    userInterrupted = false;

    const startY = window.pageYOffset;
    if (startY <= 0) return;

    if (prefersReducedMotion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    // Neutralize any CSS `scroll-behavior: smooth` (Bootstrap/global
    // stylesheets often set this on <html>). If left on, the browser's
    // own smooth-scroll re-interprets every scrollTo() call below as a
    // brand-new target, which fights our eased animation and makes it
    // look like an instant jump instead of a controlled glide.
    const htmlEl = document.documentElement;
    const prevScrollBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";

    // Constant-feel speed: duration scales with distance instead of
    // being fixed, so short and long scrolls glide at the same rate.
    const PIXELS_PER_SECOND = 1800; // tune this to taste
    const MIN_DURATION = 350;       // ms — never feel like a snap
    const MAX_DURATION = 1400;      // ms — never feel like a crawl

    const duration = Math.min(
      MAX_DURATION,
      Math.max(MIN_DURATION, (startY / PIXELS_PER_SECOND) * 1000)
    );

    let startTime = null;

    function finish() {
      htmlEl.style.scrollBehavior = prevScrollBehavior;
      rafId = null;
    }

    function step(now) {
      if (userInterrupted) {
        finish();
        return;
      }

      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutQuad(progress);

      window.scrollTo(0, Math.round(startY * (1 - eased)));

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        finish();
      }
    }

    rafId = requestAnimationFrame(step);
  }

  // If the user deliberately scrolls (wheel/touch drag) mid-animation,
  // stop fighting them instead of jerking the page back up. Deliberately
  // NOT listening for keydown here — it fires too easily from incidental
  // key activity (including activating the button itself in some
  // browsers) and was cancelling the animation almost immediately,
  // which is what made the scroll look instant instead of gradual.
  ["wheel", "touchstart"].forEach((evt) => {
    window.addEventListener(
      evt,
      () => {
        if (rafId !== null) userInterrupted = true;
      },
      { passive: true }
    );
  });

  btn.addEventListener("click", scrollToTop);
})();