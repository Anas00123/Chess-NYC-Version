(function () {
  const btn = document.createElement("button");
  btn.id = "scrollToTopBtn";
  btn.setAttribute("aria-label", "Back to top");
  btn.setAttribute("title", "Back to top");

  btn.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M12 4L4 12h5v8h6v-8h5z"/>
    </svg>
  `;

  document.body.appendChild(btn);

  // Show/Hide button
  window.addEventListener(
    "scroll",
    () => {
      btn.classList.toggle("show", window.scrollY > 300);
    },
    { passive: true }
  );

  // Slow smooth scroll to top
  function scrollToTopSlow() {
    const start = window.pageYOffset;
    const duration = Math.min(
      3000,                 // maximum 3 seconds
      Math.max(1000, start / 1.5) // adjust speed based on page length
    );

    const startTime = performance.now();

    function easeInOutQuad(t) {
      return t < 0.5
        ? 2 * t * t
        : 1 - Math.pow(-2 * t + 2, 2) / 2;
    }

    function animate(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const eased = easeInOutQuad(progress);

      window.scrollTo({
        top: start * (1 - eased),
        behavior: "auto",
      });

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }

  btn.addEventListener("click", scrollToTopSlow);
})();