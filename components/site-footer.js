class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
    <footer id="colophon">
  <div class="footer-top">

    <!-- Col 1: Logo + Tagline + Social -->
    <div class="footer-col">
      <div class="footer-logo">
        <img src="wp-content/uploads/2024/05/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC Logo">
      </div>
      <p class="footer-tagline">Chess NYC has long established itself as the leader in Chess excellence and education. The Chess NYC philosophy is to emphasize the sport and fun of Chess.</p>
      <div class="footer-social">
        <a href="https://www.facebook.com/newyorkcitychess/" target="_blank" aria-label="Facebook">
          <i class="fab fa-facebook-f"></i>
        </a>
        <a href="https://www.youtube.com/@NewYorkCityChess" target="_blank" aria-label="YouTube">
          <i class="fab fa-youtube"></i>
        </a>
        <a href="https://www.instagram.com/chessnyc/" target="_blank" aria-label="Instagram">
          <i class="fab fa-instagram"></i>
        </a>
      </div>
    </div>

    <!-- Col 2: Company -->
    <div class="footer-col">
      <h3>Company</h3>
      <ul class="footer-links">
        <li><i class="far fa-check-square"></i><a href="about-us/">About</a></li>
        <li><i class="far fa-check-square"></i><a href="privacy-safety-2/">Privacy Policy</a></li>
        <li><i class="far fa-check-square"></i><a href="videos/">Videos</a></li>
        <li><i class="far fa-check-square"></i><a href="donate-now/">Donate Now</a></li>
      </ul>
    </div>

    <!-- Col 3: Support -->
    <div class="footer-col">
      <h3>Support</h3>
      <ul class="footer-links">
        <li><i class="far fa-check-square"></i><a href="contact-us/">Contact Us</a></li>
        <li><i class="far fa-check-square"></i><a href="coaches-corner/">Coaches Corner</a></li>
        <li><i class="far fa-check-square"></i><a href="product/discount-deals-vouchers-for-all-programs/">Season Deals</a></li>
        <li><i class="far fa-check-square"></i><a href="product/chess-nyc-one-time-personal-evaluation/">One-time Free Evaluation</a></li>
      </ul>
    </div>

    <!-- Col 4: Newsletter -->
    <div class="footer-col footer-newsletter">
      <h3>Newsletter</h3>
      <p>Sign up for our newsletter to get updates on Chess Events, Fun &amp; Training Camps, After School Programs, and more.</p>
      <input type="email" placeholder="Email">
      <button type="submit">SIGN UP</button>
    </div>

  </div>

  <!-- Bottom bar -->
  <div id="ftr-btm">
    <p><a href="privacy-safety/">Copyright &copy; 2026 New York City Chess Inc. | Powered by Chess NYC.</a></p>
  </div>
</footer>
    `;
  }
}
customElements.define('site-footer', SiteFooter);