class DashboardShell extends HTMLElement {
  static get observedAttributes() {
    return ['active', 'page-title', 'username'];
  }

  connectedCallback() {
    this.render();
    this.bindEvents();
  }

  attributeChangedCallback() {
    if (this.isConnected) {
      this.render();
      this.bindEvents();
    }
  }

  get navItems() {
    return [
      { key: 'dashboard',       label: 'Dashboard',        icon: 'fa-gauge',          href: '/dashboard/dashboard.html' },
      { key: 'orders',          label: 'Orders',           icon: 'fa-box',            href: '/dashboard/orders.html' },
      { key: 'membership',      label: 'My Membership',    icon: 'fa-chess-king',     href: '/dashboard/membership.html' },
      { key: 'profile',         label: 'My Profile',       icon: 'fa-user',           href: '/dashboard/profile.html' },
      { key: 'downloads',       label: 'Downloads',        icon: 'fa-download',       href: '/dashboard/downloads.html' },
      { key: 'coupons',         label: 'Coupons',          icon: 'fa-tag',            href: '/dashboard/coupons.html' },
      { key: 'addresses',       label: 'Addresses',        icon: 'fa-location-dot',   href: '/dashboard/addresses.html' },
      { key: 'payment-methods', label: 'Payment Methods',  icon: 'fa-credit-card',    href: '/dashboard/payment-methods.html' },
      { key: 'account-details', label: 'Account Details',  icon: 'fa-gear',           href: '/dashboard/account-details.html' },
    ];
  }

  render() {
    const active = this.getAttribute('active') || 'dashboard';
    const pageTitle = this.getAttribute('page-title') || 'Dashboard';
    const username = this.getAttribute('username') || 'Member';
    const initial = username.trim().charAt(0).toUpperCase() || 'M';

    const navLinksHtml = this.navItems.map(item => `
      <a class="nav-link d-flex align-items-center gap-2 px-3 py-2 ${item.key === active ? 'active' : ''}"
         href="${item.href}"
         ${item.key === active ? 'aria-current="page"' : ''}>
        <i class="fas ${item.icon}"></i> ${item.label}
      </a>
    `).join('');

    this.innerHTML = `
      <!-- ── Dashboard top bar ── -->
      <header class="ds-topbar">
        <div class="container-fluid d-flex align-items-center justify-content-between gap-3 py-2 px-3 px-md-4">

          <div class="d-flex align-items-center gap-3">
            <button class="ds-burger d-lg-none" id="dsBurger" aria-label="Toggle dashboard menu" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
            <a href="/index.html" class="ds-back-link d-none d-sm-flex align-items-center gap-2 text-decoration-none">
              <i class="fas fa-arrow-left"></i>
              <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC" class="ds-back-logo">
            </a>
            <span class="ds-divider d-none d-sm-inline"></span>
            <h1 class="ds-page-title mb-0">${pageTitle}</h1>
          </div>

          <div class="d-flex align-items-center gap-2 gap-md-3">
            <a href="/cart.html" class="ds-icon-btn" aria-label="View cart" title="View cart">
              <i class="fas fa-shopping-cart"></i>
            </a>
            <div class="ds-avatar">${initial}</div>
            <a href="/dashboard/customer-logout.html" class="ds-icon-btn d-none d-sm-inline-flex" aria-label="Sign out" title="Sign out">
              <i class="fas fa-right-from-bracket"></i>
            </a>
          </div>

        </div>
      </header>

      <!-- ── Backdrop for mobile sidebar ── -->
      <div class="ds-overlay" id="dsOverlay"></div>

      <!-- ── Sidebar ── -->
      <aside class="ds-sidebar" id="dsSidebar">
        <div class="ds-sidebar-inner">

          <a href="/index.html" class="ds-sidebar-brand d-flex align-items-center gap-2 text-decoration-none">
            <img src="/assets/images/NewCNYC_LogowTMWhite-01-285x300.png" alt="Chess NYC">
            <span>Chess NYC</span>
          </a>

          <nav class="nav flex-column gap-1 ds-nav">
            ${navLinksHtml}
            <hr class="my-2">
            <a class="nav-link text-danger d-flex align-items-center gap-2 px-3 py-2" href="/dashboard/customer-logout.html">
              <i class="fas fa-right-from-bracket"></i> Logout
            </a>
          </nav>

          <a href="/index.html" class="ds-sidebar-exit d-flex align-items-center gap-2 text-decoration-none">
            <i class="fas fa-arrow-left"></i> Back to Main Site
          </a>

        </div>
      </aside>
    `;
  }

  bindEvents() {
    const burger = this.querySelector('#dsBurger');
    const sidebar = this.querySelector('#dsSidebar');
    const overlay = this.querySelector('#dsOverlay');
    if (!burger || !sidebar || !overlay) return;

    const open = () => {
      sidebar.classList.add('open');
      overlay.classList.add('open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('ds-nav-lock');
    };
    const close = () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('ds-nav-lock');
    };

    burger.addEventListener('click', () => {
      sidebar.classList.contains('open') ? close() : open();
    });
    overlay.addEventListener('click', close);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 991) close();
    });
  }
}

customElements.define('dashboard-shell', DashboardShell);