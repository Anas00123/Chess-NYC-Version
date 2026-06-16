class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header id="masthead">
        <div class="header-inner container-fluid px-4 d-grid align-items-center" 
             style="grid-template-columns: auto 1fr auto; max-width:1200px; margin:0 auto; gap:2rem;">

          <!-- Logo -->
          <div class="header-logo">
            <a href="/index.html" class="d-flex align-items-center text-decoration-none">
              <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC">
            </a>
          </div>

          <!-- Nav -->
          <nav class="header-nav" id="headerNav">
            <ul class="nav-menu d-flex align-items-center list-unstyled mb-0">

              <li class="menu-item-has-children position-relative">
                <a href="#">Programs <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/programs/open-enrollment.html">Open Enrollment After School Programs</a></li>
                  <li><a href="/programs/school-specific.html">School Specific After School Programs</a></li>
                  <li><a href="/programs/chess-nyc-home-team.html">Chess NYC Home Team</a></li>
                  <li><a href="/programs/online-programs.html">Online Programs</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Lessons <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="in-person-lesson/">In-Person Lessons</a></li>
                  <li><a href="product/directors-choice-lessons/">Online Lessons</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Meets <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="https://www.chessnycplayngo.org/">Play N' Go Select – Scholastic</a></li>
                  <li><a href="product/uscf-membership/">USCF Access</a></li>
                  <li><a href="https://www.chessnycplayngo.online/">Play N' Go Online Chess</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Camps <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="our-fnt-camps/">About Camps</a></li>
                  <li><a href="product/fun-training-camps-5/">Fun &amp; Training Camps</a></li>
                  <li><a href="product/online-camps-3/">Online Camps</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="about-us/">About Us <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="chess-nyc-special-events/">Special Events</a></li>
                  <li><a href="donate-now/">Donate Now</a></li>
                  <li><a href="privacy-safety/">Privacy &amp; Safety</a></li>
                </ul>
              </li>

              <li><a href="./contact-us.html">Contact Us</a></li>
              <li><a href="./coaches-corner.html">Coaches Corner</a></li>
              <li><a href="./my-account.html">My Account</a></li>

            </ul>
          </nav>

          <!-- Right: Facebook + Burger -->
          <div class="d-flex align-items-center header-right gap-3">
            <div class="header-social">
              <a href="https://www.facebook.com/newyorkcitychess/" target="_blank"
                 aria-label="Facebook"
                 class="d-flex align-items-center justify-content-center">
                <i class="fab fa-facebook-f"></i>
              </a>
            </div>
            <div class="burger" id="headerBurger" aria-label="Toggle menu" role="button">
              <span></span><span></span><span></span>
            </div>
          </div>

        </div>
      </header>
    `;

    // ── Burger toggle — runs AFTER innerHTML is set ──
    const burger = this.querySelector('#headerBurger');
    const nav    = this.querySelector('#headerNav');

    burger.addEventListener('click', () => {
      nav.classList.toggle('open');
    });

    // ── Mobile: tap parent link to toggle submenu ──
    this.querySelectorAll('.menu-item-has-children > a').forEach(link => {
      link.addEventListener('click', e => {
        if (window.innerWidth <= 900) {
          e.preventDefault();
          link.parentElement.classList.toggle('open');
        }
      });
    });

    // ── Close nav when clicking outside ──
    document.addEventListener('click', e => {
      if (!this.contains(e.target)) {
        nav.classList.remove('open');
      }
    });
  }
}

customElements.define('site-header', SiteHeader);