class BookNowBar extends HTMLElement {
  connectedCallback() {
    // Prevent duplicate rendering
    if (this.dataset.initialized) return;
    this.dataset.initialized = "true";

    // Component attributes
    const title = this.getAttribute("title") || "Free Evaluation";

    const subtitle =
      this.getAttribute("subtitle") || "Start your child's chess journey today";

    const buttonText = this.getAttribute("button-text") || "Book Now";

    const href =
      this.getAttribute("href") || "/product/one-time-personal-evaluation.html";

    // Render HTML
    this.innerHTML = `
      <div class="hp-sticky-cta" aria-hidden="true">
        <div class="hp-sticky-cta-text">
          <span>${title}</span>
          ${subtitle}
        </div>

        <a
          class="hp-sticky-cta-btn"
          href="${href}"
          tabindex="-1">
          ${buttonText}
        </a>
      </div>
    `;

    const stickyBar = this.querySelector(".hp-sticky-cta");
    const stickyBtn = this.querySelector(".hp-sticky-cta-btn");

    if (!stickyBar) return;

    let pastHero = false;
    let nearFooter = false;

    const updateVisibility = () => {
      const show = pastHero && !nearFooter;

      stickyBar.classList.toggle("visible", show);
      stickyBar.setAttribute("aria-hidden", String(!show));

      if (stickyBtn) {
        if (show) {
          stickyBtn.removeAttribute("tabindex");
        } else {
          stickyBtn.setAttribute("tabindex", "-1");
        }
      }
    };

    // Find hero section
    const heroSection =
      document.querySelector(".hero.header-transparent") ||
      document.querySelector(".hero") ||
      document.querySelector("header");

    // Show after hero scroll
    if (heroSection && "IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            pastHero = !entry.isIntersecting;
            updateVisibility();
          });
        },
        {
          threshold: 0,
        },
      );

      heroObserver.observe(heroSection);
    } else {
      // No hero found, show immediately
      pastHero = true;
      updateVisibility();
    }

    // Hide near footer
    const footer =
      document.querySelector("site-footer") || document.querySelector("footer");

    if (footer && "IntersectionObserver" in window) {
      const footerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            nearFooter = entry.isIntersecting;
            updateVisibility();
          });
        },
        {
          threshold: 0,
          rootMargin: "0px 0px -10% 0px",
        },
      );

      footerObserver.observe(footer);
    }
  }
}

// Avoid duplicate registration
if (!customElements.get("book-now-bar")) {
  customElements.define("book-now-bar", BookNowBar);
}
