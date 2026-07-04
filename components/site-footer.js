class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer id="colophon">

        <!-- Contact strip -->
        <div class="footer-contact-bar">
          <div class="container">
            <div class="d-flex flex-wrap justify-content-center justify-content-lg-between align-items-center gap-3 gap-lg-4">
              <a href="tel:+12124758130" class="footer-contact-item">
                <i class="fas fa-phone-alt"></i>
                <span>(212) 475-8130</span>
              </a>
              <a href="mailto:info@chessnyc.com" class="footer-contact-item">
                <i class="fas fa-envelope"></i>
                <span>info@chessnyc.com</span>
              </a>
              <span class="footer-contact-item footer-contact-item--static">
                <i class="fas fa-map-marker-alt"></i>
                <span>108 Wooster Street, Suite C2, New York, NY 10012</span>
              </span>
              <span class="footer-contact-item footer-contact-item--static d-none d-lg-flex">
                <i class="fas fa-shield-alt"></i>
                <span>501(C)(3) Charity Organization</span>
              </span>
            </div>
          </div>
        </div>

        <div class="footer-top">
          <div class="container">
            <div class="row g-4 justify-content-center footer-grid">

              <!-- Col 1: Logo + Tagline + Social -->
              <div class="col-12  col-md-4 col-sm-6 col-lg-3 footer-col">
                <div class="footer-logo mb-3">
                  <img src="/assets/images/shared/header-logo.png" alt="Chess NYC Logo" loading="lazy">
                </div>
                <p class="footer-tagline mb-3">
                  Chess NYC has long established itself as the leader in chess excellence
                  and education. Our philosophy is to emphasize the sport and fun of chess.
                </p>
                <div class="footer-social d-flex gap-2">
                  <a href="https://www.facebook.com/newyorkcitychess/" target="_blank" rel="noopener" aria-label="Facebook">
                    <i class="fab fa-facebook-f"></i>
                  </a>
                  <a href="https://www.youtube.com/@NewYorkCityChess" target="_blank" rel="noopener" aria-label="YouTube">
                    <i class="fab fa-youtube"></i>
                  </a>
                  <a href="https://www.instagram.com/chessnyc/" target="_blank" rel="noopener" aria-label="Instagram">
                    <i class="fab fa-instagram"></i>
                  </a>
                  <a href="http://twitter.com/chessnyc" target="_blank" rel="noopener" aria-label="Twitter">
                    <i class="fab fa-twitter"></i>
                  </a>
                </div>
              </div>

              <!-- Col 2: Company -->
              <div class="col-6 col-md-4 col-sm-6 col-lg-2 footer-col">
                <h3 class="footer-heading">Company</h3>
                <ul class="footer-links">
                  <li><a href="/about/about-us.html"><i class="fas fa-chevron-right"></i>About</a></li>
                  <li><a href="/about/privacy-policy.html"><i class="fas fa-chevron-right"></i>Privacy Policy</a></li>
                  <li><a href="/about/videos.html"><i class="fas fa-chevron-right"></i>Videos</a></li>
                  <li><a href="/about/donate.html"><i class="fas fa-chevron-right"></i>Donate Now</a></li>
                </ul>
              </div>

              <!-- Col 3: Support -->
              <div class="col-6 col-md-4 col-sm-6 col-lg-2 footer-col">
                <h3 class="footer-heading">Support</h3>
                <ul class="footer-links">
                  <li><a href="/contact-us.html"><i class="fas fa-chevron-right"></i>Contact Us</a></li>
                  <li><a href="/coaches-corner.html"><i class="fas fa-chevron-right"></i>Coaches Corner</a></li>
                  <li><a href="/product/discount-deals-vouchers-for-all-programs.html"><i class="fas fa-chevron-right"></i>Season Deals</a></li>
                  <li><a href="/product/one-time-personal-evaluation.html"><i class="fas fa-chevron-right"></i>Free Evaluation</a></li>
                </ul>
              </div>

              <!-- Col 4: Locations / Visit Us -->
              <div class="col-12  col-md-6 col-sm-6 col-lg-2 footer-col">
                <h3 class="footer-heading">Visit Us</h3>
                <ul class="footer-links footer-links--locations">
                  <li>
                    <i class="fas fa-map-marker-alt"></i>
                    <span>108 Wooster St, Suite C2<br>New York, NY 10012</span>
                  </li>
                  <li>
                    <i class="fas fa-clock"></i>
                    <span>Mon-Fri: 9am-6pm</span>
                  </li>
                </ul>
                <div class="footer-badge mt-3 d-flex flex-column gap-3 ">
<a href="https://www.bbb.org/us/ny/new-york/profile/chess-instruction/new-york-city-chess-inc-0121-167935/#sealclick" target="_blank">                  <img src="/assets/images/shared/footer-bbb-rating.png" class="footer-badge-img" alt="BBB Trust Badge" loading="lazy">
</a>
 <div class="d-flex flex-wrap align-items-center  gap-4">
              <a href="https://www.chessnyc.com" target="_blank" rel="noopener" aria-label="Chess NYC">
                <img src="/assets/images/shared/chess-nyc-logo-rounded.png" alt="Chess NYC Logo" loading="lazy" class="footer-badge-logo footer-badge-logo--chess">
              </a>
              <a href="https://www.yelp.com/biz/chess-nyc-new-york" target="_blank" rel="noopener" aria-label="Yelp">
                <img src="/assets/images/shared/yelp-logo.png" alt="Yelp Logo" loading="lazy" class="footer-badge-logo footer-badge-logo--yelp">
              </a>
            </div>
                </div>
              </div>

              <!-- Col 5: Newsletter -->
              <div class="col-12 col-md-6 col-sm-6 col-lg-3 footer-col footer-newsletter">
                <h3 class="footer-heading">Newsletter</h3>
                <p class="mb-3">
                  Sign up to get updates on chess events, fun & training camps,
                  after school programs, and more.
                </p>
                <form class="footer-newsletter-form" novalidate>
                  <div class="footer-input-wrap">
                    <i class="fas fa-envelope"></i>
                    <input type="email" placeholder="Your email address" required aria-label="Email address">
                  </div>
                  <button type="submit">
                    Sign Up <i class="fas fa-arrow-right"></i>
                  </button>
                </form>
              </div>

            </div>
          </div>
        </div>

        <!-- Bottom bar -->
        <div id="ftr-btm">
          <div class="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
            <p class="mb-0">Copyright &copy; 2026 New York City Chess Inc. All rights reserved.     <a href="https://barrownz.com" target="_blank" rel="noopener" class="ftr-btm-link" style="color:#ffffff;">Developed by Barrownz Group</a></p>
            <a href="/about/privacy-policy.html" class="ftr-btm-link">Privacy Policy</a>
          </div>
        </div>

      </footer>
    `;

    const form = this.querySelector('.footer-newsletter-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = form.querySelector('button');
        const input = form.querySelector('input');
        if (!input.value || !input.checkValidity()) {
          input.focus();
          return;
        }
        const original = btn.innerHTML;
        btn.innerHTML = 'Subscribed <i class="fas fa-check"></i>';
        btn.disabled = true;
        input.value = '';
        setTimeout(() => {
          btn.innerHTML = original;
          btn.disabled = false;
        }, 2500);
      });
    }
  }
}

customElements.define('site-footer', SiteFooter);