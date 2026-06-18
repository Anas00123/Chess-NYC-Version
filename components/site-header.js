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
            <ul class="nav-menu d-flex justify-content-center  list-unstyled mb-0">

              <li class="menu-item-has-children position-relative">
                <a href="#">Programs <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/programs/open-enrollment.html">Open Enrollment After School Programs</a></li>
                  <li><a href="/programs/school-specific.html">School Specific After School Programs</a></li>
                  <li><a href="/programs/chess-nyc-home-team.html">Chess NYC Home Team</a></li>
                  <li><a href="/programs/online-program.html">Online Programs</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Lessons <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/lessons/in-person-lesson.html">In-Person Lessons</a></li>
                  <li><a href="/lessons/online-lesson.html">Online Lessons</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Meets <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li class="menu-item-has-children position-relative">
                    <a href="https://www.chessnycplayngo.org/">Play N' Go Select – Scholastic <i class="fas fa-caret-down"></i></a>
                    <ul class="sub-menu">
                      <li><a href="/chessplayngo/events.html">Events</a></li>
                      <li><a href="/events">Memberships</a></li>
                      <li><a href="/chessplayngo/exclusivedeals.html">Exclusive Deals</a></li>
                    </ul>
                  </li>
                  <li><a href="product/uscf-membership/">USCF Access</a></li>
                  <li><a href="https://www.chessnycplayngo.online/">Play N' Go Online Chess</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Camps <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/camps/about-camps.html">About Camps</a></li>
                  <li><a href="product/fun-training-camps-5/">Fun &amp; Training Camps</a></li>
                  <li><a href="product/online-camps-3/">Online Camps</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="/about/about-us.html">About Us <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/about/special-event.html">Special Events</a></li>
                  <li><a href="/about/donate.html">Donate Now</a></li>
                  <li><a href="/about/videos.html">Video's</a></li>
                </ul>
              </li>

              <li><a href="/coaches-corner.html">Coaches Corner</a></li>
                      <li class="menu-item-has-children position-relative">
                <a href="/product/products.html">Products <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/product/one-time-personal-evaluation.html">one-time-personal-evaluation</a></li>
                  <li><a href="/product/.html">School Specific After School Programs</a></li>
                  <li><a href="/programs/chess-nyc-home-team.html">Chess NYC Home Team</a></li>
                  <li><a href="/programs/online-program.html">Online Programs</a></li>
                </ul>
              </li>
              </li>
              <li><a href="/contact-us.html">Contact Us</a></li>

              <li><a href="/my-account.html">My Account</a></li>
            </ul>
          </nav>

          <!-- Social + Burger (now a true sibling of nav, lives in grid column 3) -->
          <div class="d-flex align-items-center header-right gap-3">
            <div class="header-social">
              <a href="https://www.facebook.com/newyorkcitychess/" target="_blank"
                 aria-label="Facebook"
                 class="d-flex align-items-center justify-content-center">
<i class="fa-brands fa-facebook"></i>              </a>
            </div>
            <div class="burger" id="headerBurger" aria-label="Toggle menu" role="button" tabindex="0">
              <span></span><span></span><span></span>
            </div>
          </div>

        </div>

        <!-- Backdrop shown behind the mobile sidebar -->
        <div class="nav-overlay" id="navOverlay"></div>
      </header>
    `;

    const burger  = this.querySelector('#headerBurger');
    const nav     = this.querySelector('#headerNav');
    const overlay = this.querySelector('#navOverlay');

    const openNav = () => {
      nav.classList.add('open');
      overlay.classList.add('open');
      document.body.classList.add('nav-open-lock');
    };

    const closeNav = () => {
      nav.classList.remove('open');
      overlay.classList.remove('open');
      document.body.classList.remove('nav-open-lock');
    };

    // ── Burger toggle ──
    burger.addEventListener('click', () => {
      nav.classList.contains('open') ? closeNav() : openNav();
    });
    burger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        nav.classList.contains('open') ? closeNav() : openNav();
      }
    });

    // ── Tap the backdrop to close ──
    overlay.addEventListener('click', closeNav);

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
        closeNav();
      }
    });
    // ── Transparent Header on Hero / Purple After Scroll ──
const masthead = this.querySelector('#masthead');

const updateHeader = () => {
const hero = document.querySelector('.header-transparent');
  // If page doesn't have a hero section
if (!hero) {
  masthead.classList.remove('hero-mode');
  masthead.classList.add('scrolled');

  document.body.classList.add('has-fixed-header');
  return;
}
else{
  document.body.classList.remove('has-fixed-header');
}
  const heroHeight = hero.offsetHeight;

  if (window.scrollY < heroHeight - 120) {
    masthead.classList.add('hero-mode');
    masthead.classList.remove('scrolled');
  } else {
    masthead.classList.remove('hero-mode');
    masthead.classList.add('scrolled');
  }
};

window.addEventListener('scroll', updateHeader);
window.addEventListener('resize', updateHeader);

// Run on page load
setTimeout(updateHeader, 100);
  }
  
}

customElements.define('site-header', SiteHeader);