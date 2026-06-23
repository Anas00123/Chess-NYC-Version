class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <header id="masthead">
        <div class="header-inner container-fluid px-4">

          <!-- Logo -->
          <div class="header-logo">
            <a href="/index.html" class="d-flex align-items-center text-decoration-none">
              <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC">
            </a>
          </div>

          <!-- Nav -->
          <nav class="header-nav" id="headerNav">

            <div class="header-nav-logo">
              <a href="/index.html">
                <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC">
              </a>
            </div>

            <ul class="nav-menu list-unstyled mb-0">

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
                    <a href="/chessplayngo/chessplayngo.html">Play N' Go Select – Scholastic <i class="fas fa-caret-down"></i></a>
                    <ul class="sub-menu">
                      <li><a href="/chessplayngo/events.html">Events</a></li>
                      <li><a href="/events">Memberships</a></li>
                      <li><a href="/chessplayngo/exclusivedeals.html">Exclusive Deals</a></li>
                    </ul>
                  </li>
                  <li><a href="/product/uscf-membership.html">USCF Access</a></li>
                  <li><a href="/chessplayngo/chessplayngo.html">Play N' Go Online Chess</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="#">Camps <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/camps/about-camps.html">About Camps</a></li>
                  <li><a href="/camps/fun-training-camps.html">Fun &amp; Training Camps</a></li>
                  <li><a href="/camps/online-camps.html">Online Camps</a></li>
                </ul>
              </li>

              <li><a href="/product/shop.html">Products</a></li>
              <li><a href="/coaches-corner.html">Coaches Corner</a></li>

              <li class="menu-item-has-children position-relative">
                <a href="/about/about-us.html">About Us <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/about/special-event.html">Special Events</a></li>
                  <li><a href="/about/donate.html">Donate Now</a></li>
                  <li><a href="/about/videos.html">Videos</a></li>
                </ul>
              </li>

              <li><a href="/contact-us.html">Contact Us</a></li>
              <li><a href="/my-account.html">My Account</a></li>

            </ul>
          </nav>

          <!-- Burger -->
          <div class="header-right">
            <div class="burger" id="headerBurger" aria-label="Toggle menu" aria-expanded="false" role="button" tabindex="0">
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
      burger.setAttribute('aria-expanded', 'true');
    };

    const closeNav = () => {
      nav.classList.remove('open');
      overlay.classList.remove('open');
      document.body.classList.remove('nav-open-lock');
      burger.setAttribute('aria-expanded', 'false');
      this.querySelectorAll('.menu-item-has-children.open').forEach(li => li.classList.remove('open'));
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
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) closeNav();
    });

    // ── Tap the backdrop to close ──
    overlay.addEventListener('click', closeNav);

    // ── Mobile: tap parent link to toggle submenu ──
    this.querySelectorAll('.menu-item-has-children > a').forEach(link => {
      link.addEventListener('click', e => {
        if (window.innerWidth <= 900) {
          e.preventDefault();
          const parentLi = link.parentElement;
          const isOpen = parentLi.classList.contains('open');
          // close sibling submenus at the same level for a cleaner accordion feel
          const siblings = Array.from(parentLi.parentElement.children)
            .filter(el => el !== parentLi && el.classList.contains('menu-item-has-children'));
          siblings.forEach(el => el.classList.remove('open'));
          parentLi.classList.toggle('open', !isOpen);
        }
      });
    });

    // ── Close nav when clicking outside ──
    document.addEventListener('click', e => {
      if (!this.contains(e.target)) {
        closeNav();
      }
    });

    // ── Close mobile nav automatically if resized back to desktop ──
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && nav.classList.contains('open')) {
        closeNav();
      }
    });

 // ── Active link highlighting ──
   const currentPath = window.location.pathname.replace(/\/index\.html$/, '/');

this.querySelectorAll('.nav-menu a[href]').forEach(link => {
  const href = link.getAttribute('href');

  if (!href || href === '#' || href.startsWith('http')) return;

  const linkPath = new URL(href, location.origin)
    .pathname
    .replace(/\/index\.html$/, '/');

  if (linkPath === currentPath) {
    // Active page
    link.classList.add('current');

    // Highlight parent dropdown(s)
    let parent = link.parentElement;

    while (parent) {
      if (parent.classList?.contains('menu-item-has-children')) {
        const parentLink = parent.querySelector(':scope > a');
        if (parentLink) {
          parentLink.classList.add('current-ancestor');
        }
      }
      parent = parent.parentElement.closest('li');
    }
  }
});

    // ── Transparent Header on Hero / Purple After Scroll ──
    const masthead = this.querySelector('#masthead');

    const updateHeader = () => {
      const hero = document.querySelector('.header-transparent');
      if (!hero) {
        masthead.classList.remove('hero-mode');
        masthead.classList.add('scrolled');
        document.body.classList.add('has-fixed-header');
        return;
      } else {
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
    setTimeout(updateHeader, 100);
  }
}

customElements.define('site-header', SiteHeader);
