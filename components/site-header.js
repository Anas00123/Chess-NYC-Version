class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
<header id="masthead">
  <div class="header-inner">

    <!-- Logo -->
    <div class="header-logo">
      <a href="index.html">
        <img src="./assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC">
      </a>
    </div>

    <!-- Nav -->
    <nav class="header-nav">
      <ul class="nav-menu">

        <li class="menu-item-has-children">
          <a href="#">Programs <i class="fas fa-caret-down"></i></a>
          <ul class="sub-menu">
            <li><a href="product/asp/">Open Enrollment After School Programs</a></li>
            <li><a href="ssasp2/">School Specific After School Programs</a></li>
            <li><a href="product/chess-nyc-home-team/">Chess NYC Home Team</a></li>
            <li><a href="online/">Online Programs</a></li>
          </ul>
        </li>

        <li class="menu-item-has-children">
          <a href="#">Lessons <i class="fas fa-caret-down"></i></a>
          <ul class="sub-menu">
            <li><a href="in-person-lesson/">In-Person Lessons</a></li>
            <li><a href="product/directors-choice-lessons/">Online Lessons</a></li>
          </ul>
        </li>

        <li class="menu-item-has-children">
          <a href="#">Meets <i class="fas fa-caret-down"></i></a>
          <ul class="sub-menu">
            <li><a href="https://www.chessnycplayngo.org/">Play N' Go Select – Scholastic</a></li>
            <li><a href="product/uscf-membership/">USCF Access</a></li>
            <li><a href="https://www.chessnycplayngo.online/">Play N' Go Online Chess</a></li>
          </ul>
        </li>

        <li class="menu-item-has-children">
          <a href="#">Camps <i class="fas fa-caret-down"></i></a>
          <ul class="sub-menu">
            <li><a href="our-fnt-camps/">About Camps</a></li>
            <li><a href="product/fun-training-camps-5/">Fun &amp; Training Camps</a></li>
            <li><a href="product/online-camps-3/">Online Camps</a></li>
          </ul>
        </li>

        <li class="menu-item-has-children">
          <a href="about-us/">About Us <i class="fas fa-caret-down"></i></a>
          <ul class="sub-menu">
            <li><a href="chess-nyc-special-events/">Special Events</a></li>
            <li><a href="donate-now/">Donate Now</a></li>
            <li><a href="privacy-safety/">Privacy &amp; Safety</a></li>
          </ul>
        </li>

        <li><a href="contact-us/">Contact Us</a></li>
        <li><a href="coaches-corner/">Coaches Corner</a></li>
        <li><a href="my-account/">My Account</a></li>

      </ul>
    </nav>

    <!-- Right: Facebook + Burger -->
    <div style="display:flex; align-items:center; gap:0.75rem;">
      <div class="header-social">
        <a href="https://www.facebook.com/newyorkcitychess/" target="_blank" aria-label="Facebook">
          <i class="fab fa-facebook-f"></i>
        </a>
      </div>
      <div class="burger" id="burger" aria-label="Toggle menu">
        <span></span><span></span><span></span>
      </div>
    </div>

  </div>
</header>

    `;
  }
}
customElements.define('site-header', SiteHeader);