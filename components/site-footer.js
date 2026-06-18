class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer id="colophon">
 
        <div class="footer-top container-fluid px-0">
          <div class="row g-4 mx-auto pb-5 px-4" style="max-width:1200px">
 
            <!-- Col 1: Logo + Tagline + Social -->
            <div class="col-12 col-sm-6 pt-5 col-lg-3 footer-col">
              <div class="footer-logo mb-3">
                <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC Logo">
              </div>
              <p class="footer-tagline mb-3">
                Chess NYC has long established itself as the leader in Chess excellence
                and education. The Chess NYC philosophy is to emphasize the sport and fun of Chess.
              </p>
              <div class="footer-social d-flex gap-2">
                <a href="https://www.facebook.com/newyorkcitychess/" target="_blank" aria-label="Facebook"
                   class="d-flex align-items-center justify-content-center">
                  <i class="fab fa-facebook-f"></i>
                </a>
                <a href="https://www.youtube.com/@NewYorkCityChess" target="_blank" aria-label="YouTube"
                   class="d-flex align-items-center justify-content-center">
                  <i class="fab fa-youtube"></i>
                </a>
                <a href="https://www.instagram.com/chessnyc/" target="_blank" aria-label="Instagram"
                   class="d-flex align-items-center justify-content-center">
                  <i class="fab fa-instagram"></i>
                </a>
              </div>
            </div>
 
            <!-- Col 2: Company -->
            <div class="col-12  pt-5 col-sm-6 col-lg-3 footer-col">
              <h3 class="text-white fw-bold mb-3">Company</h3>
              <ul class="footer-links d-flex flex-column gap-2">
                <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/about/about-us.html">About</a></li>
                <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="privacy-safety-2/">Privacy Policy</a></li>
                <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="videos/">Videos</a></li>
                <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/about/donate.html">Donate Now</a></li>
              </ul>
            </div>
 
            <!-- Col 3: Support -->
           <!-- Col 3: Support -->
<div class="col-12 col-sm-6  pt-5 col-lg-3 footer-col">
  <h3 class="text-white fw-bold mb-3">Support</h3>
  <ul class="footer-links d-flex flex-column gap-2">
    <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/contact-us.html">Contact Us</a></li>
    <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/coaches-corner.html">Coaches Corner</a></li>
    <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/product/discount-deals-vouchers-for-all-programs.html">Season Deals</a></li>
    <li class="d-flex align-items-center gap-2"><i class="far fa-check-square"></i><a href="/product/one-time-personal-evaluation.html">One-time Free Evaluation</a></li>
  </ul>
  <div class="footer-badge mt-4">
    <img src="https://seal-newyork.bbb.org/seals/blue-seal-200-42-bbb-167935.png" alt="Trust badge">
  </div>
</div>
 
            <!-- Col 4: Newsletter -->
            <div class="col-12 col-sm-6  pt-5 col-lg-3 footer-col footer-newsletter">
              <h3 class="text-white fw-bold mb-3">Newsletter</h3>
              <p class="mb-3">
                Sign up for our newsletter to get updates on Chess Events, Fun &amp; Training Camps,
                After School Programs, and more.
              </p>
              <input type="email" placeholder="Email" class="mb-2">
              <button type="submit">SIGN UP</button>
            </div>
 
          </div>
        </div>
 
        <!-- Bottom bar -->
        <div id="ftr-btm" class="text-center py-3 px-3">
          <p class="mb-0">
            <a href="privacy-safety/">
              Copyright &copy; 2026 New York City Chess Inc. | Powered by Chess NYC.
            </a>
          </p>
        </div>
 
      </footer>
    `;
  }
}
 
customElements.define('site-footer', SiteFooter);
 