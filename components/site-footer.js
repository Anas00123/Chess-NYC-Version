class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer id="colophon">

        <div class="footer-top">
          <div class="container">
            <div class="row g-4 justify-content-center align-items-center footer-grid">

              <!-- Col 1: Logo + Tagline + Social -->
              <div class="col-12 col-md-6 col-lg-4 footer-col">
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
              <div class="col-6 col-md-3 col-lg-2 footer-col">
                <h3 class="footer-heading">Company</h3>
                <ul class="footer-links">
                  <li><a href="/about/about-us.html"><i class="fas fa-chevron-right"></i>About</a></li>
                  <li><a href="/about/privacy-policy.html"><i class="fas fa-chevron-right"></i>Privacy Policy</a></li>
                  <li><a href="/about/videos.html"><i class="fas fa-chevron-right"></i>Videos</a></li>
                  <li><a href="/about/donate.html"><i class="fas fa-chevron-right"></i>Donate Now</a></li>
                </ul>
              </div>

              <!-- Col 3: Support -->
              <div class="col-6 col-md-3 col-lg-2 footer-col">
                <h3 class="footer-heading">Support</h3>
                <ul class="footer-links">
                  <li><a href="/contact-us.html"><i class="fas fa-chevron-right"></i>Contact Us</a></li>
                  <li><a href="/coaches-corner.html"><i class="fas fa-chevron-right"></i>Coaches Corner</a></li>
                  <li><a href="/product/discount-deals-vouchers-for-all-programs.html"><i class="fas fa-chevron-right"></i>Season Deals</a></li>
                  <li><a href="/product/one-time-personal-evaluation.html"><i class="fas fa-chevron-right"></i>Free Evaluation</a></li>
                </ul>
              </div>

<!-- Col 4: Locations / Visit Us -->
<div class="col-12 col-md-6 col-lg-4 footer-col">
  <h3 class="footer-heading">Visit Us</h3>
  <ul class="footer-links footer-links--locations">
    <li>
      <i class="fas fa-map-marker-alt"></i>
      <span>108 Wooster St, Suite C2 New York, NY 10012</span>
    </li>
    <li>
      <i class="fas fa-clock"></i>
      <span>Mon-Fri: 9am-6pm</span>
    </li>
    <li>
      <i class="fas fa-phone"></i>
      <a href="tel:+12124758130">+1 212.475.8130</a>
    </li>
    <li>
      <i class="fas fa-envelope"></i>
      <a href="mailto:info@chessnyc.com">info@chessnyc.com</a>
    </li>
  </ul>

  <div class="footer-badge mt-3 d-flex align-items-center gap-3">
    <a href="https://www.bbb.org/us/ny/new-york/profile/chess-instruction/new-york-city-chess-inc-0121-167935/#sealclick" target="_blank">
      <img src="/assets/images/shared/footer-bbb-rating.png" class="footer-badge-img" alt="BBB Trust Badge" loading="lazy">
    </a>
    <div class="d-flex flex-wrap align-items-center gap-4">
      <a href="index.html" target="_blank" rel="noopener" aria-label="Chess NYC">
        <img src="/assets/images/shared/chess-nyc-logo-rounded.png" alt="Chess NYC Logo" loading="lazy" class="footer-badge-logo footer-badge-logo--chess">
      </a>
    </div>
  </div>
</div>

            </div>
          </div>
        </div>

        <!-- Bottom bar -->
        <div id="ftr-btm">
          <div class="container d-flex flex-column flex-md-row align-items-center justify-content-between gap-2">
            <p class="mb-0">Copyright &copy; 2026 New York City Chess Inc. All rights reserved.     <a href="https://barrownz.com" target="_blank" rel="noopener" class="ftr-btm-link" style="color:#ffffff;">Designed & Developed by Barrownz Group</a></p>
            <a href="/about/privacy-policy.html" class="ftr-btm-link">Privacy Policy</a>
          </div>
        </div>

      </footer>
    `;
  }
}

customElements.define('site-footer', SiteFooter);