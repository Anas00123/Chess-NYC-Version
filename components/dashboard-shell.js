class DashboardShell extends HTMLElement {
  static get observedAttributes() {
    return ["active", "page-title", "username"];
  }

  connectedCallback() {
    this.checkAuth();
    this.render();
    this.bindEvents();
    this.loadUserInfo();
  }

  checkAuth() {
    if (typeof getCookie === 'function') {
      const token = getCookie('accessToken');
      if (!token) window.location.href = '/my-account.html';
    } else {
      if (!document.cookie.includes('accessToken=')) window.location.href = '/my-account.html';
    }
  }

  attributeChangedCallback() {
    if (this.isConnected) { this.render(); this.bindEvents(); }
  }

  get navItems() {
    return [
      { key: "dashboard",       label: "Dashboard",       icon: "fa-gauge",          href: "/dashboard/dashboard.html" },
      { key: "orders",          label: "My Orders",       icon: "fa-box",            href: "/dashboard/orders.html" },
      { key: "membership",      label: "My Membership",   icon: "fa-chess-king",     href: "/dashboard/membership.html" },
      { key: "profile",         label: "Students",        icon: "fa-user-graduate",  href: "/dashboard/profile.html" },
      { key: "coupons",         label: "Coupons",         icon: "fa-tag",            href: "/dashboard/coupons.html" },
      { key: "addresses",       label: "Addresses",       icon: "fa-location-dot",   href: "/dashboard/addresses.html" },
      { key: "payment-methods", label: "Payment Methods", icon: "fa-credit-card",    href: "/dashboard/payment-methods.html" },
      { key: "account-details", label: "My Profile",      icon: "fa-gear",           href: "/dashboard/account-details.html" },
    ];
  }

  render() {
    const active    = this.getAttribute("active") || "dashboard";
    const pageTitle = this.getAttribute("page-title") || "Dashboard";

    const navLinksHtml = this.navItems.map(item => `
      <a class="nav-link d-flex align-items-center gap-2 ${item.key === active ? "active" : ""}"
         href="${item.href}" ${item.key === active ? 'aria-current="page"' : ""}>
        <i class="fas ${item.icon}"></i>
        <span>${item.label}</span>
      </a>
    `).join("");

    this.innerHTML = `
      <!-- ── Top bar ── -->
      <header class="ds-topbar">
        <div class="container-fluid d-flex align-items-center justify-content-between gap-3 h-100 px-3 px-md-4">

          <div class="d-flex align-items-center gap-3">
            <button class="ds-burger d-lg-none" id="dsBurger" aria-label="Toggle menu" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
            <a href="/index.html" class="ds-back-link d-none d-sm-flex align-items-center gap-2">
              <i class="fas fa-arrow-left"></i>
            </a>
            <span class="ds-divider d-none d-sm-inline"></span>
            <h1 class="ds-page-title mb-0">${pageTitle}</h1>
          </div>

          <div class="d-flex align-items-center gap-2 gap-md-3">
            <a href="/dashboard/cart.html" class="ds-icon-btn" aria-label="Cart" title="Shopping Cart">
              <i class="fas fa-shopping-cart"></i>
              <span class="ds-cart-badge" id="topbarCartBadge"></span>
            </a>
            
            <!-- User dropdown -->
            <div class="dropdown">
              <a href="#" class="d-flex align-items-center gap-2 text-decoration-none" role="button" data-bs-toggle="dropdown" aria-expanded="false" style="color: inherit;">
                <div class="ds-avatar" id="topbarAvatar">M</div>
                <span class="d-none d-md-block small fw-bold" id="topbarFirstName" style="color:var(--purple-deep);max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Member</span>
                <i class="fas fa-chevron-down d-none d-md-block" style="font-size:11px;color:#888;"></i>
              </a>
              <div class="dropdown-menu dropdown-menu-end shadow-sm" style="min-width: 230px; border: 1px solid #eee; border-radius: 8px; margin-top: 10px;">
                <div class="p-3 border-bottom d-flex align-items-center gap-3">
                  <div class="ds-avatar" id="dropdownAvatar" style="width:42px;height:42px;font-size:15px;flex-shrink:0;">M</div>
                  <div style="min-width:0;">
                    <div class="fw-bold" style="font-size:13px;color:var(--text-dark);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="dropdownUserName">Member</div>
                    <div style="font-size:11px;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="dropdownUserEmail">member@chessnyc.com</div>
                  </div>
                </div>
                <div class="py-1">
                  <a href="/dashboard/dashboard.html" class="dropdown-item py-2" style="font-size: 14px;"><i class="fas fa-gauge me-2 text-secondary"></i><span>Dashboard</span></a>
                  <a href="/dashboard/account-details.html" class="dropdown-item py-2" style="font-size: 14px;"><i class="fas fa-gear me-2 text-secondary"></i><span>Profile Settings</span></a>
                  <hr class="dropdown-divider">
                  <a href="#" id="topbarCustomerLogout" class="dropdown-item py-2 text-danger" style="font-size: 14px;"><i class="fas fa-right-from-bracket me-2"></i><span>Log out</span></a>
                </div>
              </div>
            </div>

          </div>

        </div>
      </header>

      <!-- ── Mobile backdrop ── -->
      <div class="ds-overlay" id="dsOverlay"></div>

      <!-- ── Sidebar ── -->
      <aside class="ds-sidebar" id="dsSidebar">
        <div class="ds-sidebar-inner">

          <a href="/index.html" class="ds-sidebar-brand">
            <img src="/assets/images/shared/header-logo.png" alt="Chess NYC">
          </a>

          <!-- User info block -->
          <div class="ds-sidebar-user" id="sidebarUserBlock">
            <div class="ds-sidebar-user-avatar" id="sidebarAvatar">M</div>
            <div style="min-width:0;">
              <div class="ds-sidebar-user-name" id="sidebarUserName">Member</div>
              <div class="ds-sidebar-user-role">Chess NYC Member</div>
            </div>
          </div>

          <div class="ds-nav-label">Navigation</div>

          <nav class="nav flex-column gap-0 ds-nav">
            ${navLinksHtml}
            <hr class="my-2">
            <a class="nav-link text-danger d-flex align-items-center gap-2" href="#" id="sidebarCustomerLogout">
              <i class="fas fa-right-from-bracket"></i><span>Logout</span>
            </a>
          </nav>

          <a href="/index.html" class="ds-sidebar-exit mt-3">
            <i class="fas fa-arrow-left"></i> Back to Main Site
          </a>

        </div>
      </aside>
    `;
  }

  async loadUserInfo() {
    try {
      if (typeof window.api === 'undefined' || typeof ENDPOINTS === 'undefined') return;
      const me = await window.api.get(ENDPOINTS.USERS_ME, null, { silent401: true });
      if (!me) return;
      const firstName = me.firstName || me.email?.split('@')[0] || 'Member';
      const name = me.firstName && me.lastName
        ? `${me.firstName} ${me.lastName}`
        : firstName;
      const email = me.email || 'member@chessnyc.com';
      const initial = (me.firstName?.[0] || me.email?.[0] || 'M').toUpperCase();

      // Topbar avatar & dropdown
      const topbarAvatar = this.querySelector('#topbarAvatar');
      const topbarFirstName = this.querySelector('#topbarFirstName');
      const dropdownAvatar = this.querySelector('#dropdownAvatar');
      const dropdownName = this.querySelector('#dropdownUserName');
      const dropdownEmail = this.querySelector('#dropdownUserEmail');

      if (topbarAvatar) topbarAvatar.textContent = initial;
      if (topbarFirstName) topbarFirstName.textContent = firstName;
      if (dropdownAvatar) dropdownAvatar.textContent = initial;
      if (dropdownName) dropdownName.textContent = name;
      if (dropdownEmail) dropdownEmail.textContent = email;

      // Sidebar avatar + name
      const sidebarAvatar = this.querySelector('#sidebarAvatar');
      const sidebarName   = this.querySelector('#sidebarUserName');
      if (sidebarAvatar) sidebarAvatar.textContent = initial;
      if (sidebarName)   sidebarName.textContent   = name;

      // Cart badge
      this.loadCartCount();
    } catch (err) {
      console.warn('Dashboard shell: could not load user info', err.message);
    }
  }

  async loadCartCount() {
    try {
      if (typeof window.api === 'undefined') return;
      const cart = await window.api.get(ENDPOINTS.CART, null, { silent401: true });
      const count = cart?.cartItems?.length || 0;
      const badge = this.querySelector('#topbarCartBadge');
      if (badge && count > 0) {
        badge.textContent = count > 9 ? '9+' : count;
        badge.classList.add('show');
      }
    } catch (e) { /* silent */ }
  }

  bindEvents() {
    const burger  = this.querySelector("#dsBurger");
    const sidebar = this.querySelector("#dsSidebar");
    const overlay = this.querySelector("#dsOverlay");
    if (!burger || !sidebar || !overlay) return;

    const open = () => {
      sidebar.classList.add("open");
      overlay.classList.add("open");
      burger.setAttribute("aria-expanded", "true");
      document.body.classList.add("ds-nav-lock");
    };
    const close = () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
      document.body.classList.remove("ds-nav-lock");
    };

    burger.addEventListener("click", () => sidebar.classList.contains("open") ? close() : open());
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    window.addEventListener("resize",   () => { if (window.innerWidth > 991) close(); });

    const handleLogout = async (e) => {
      e.preventDefault();
      if (typeof window.adminLogout === 'function') {
        await window.adminLogout();
        return;
      }
      const links = this.querySelectorAll('#topbarCustomerLogout, #sidebarCustomerLogout');
      links.forEach(l => { l.classList.add('disabled'); l.style.pointerEvents = 'none'; });
      try {
        let rToken = typeof getCookie === 'function' ? getCookie('refreshToken') : null;
        await window.api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken: rToken }, { silent401: true });
      } catch (err) { console.warn('Logout error:', err.message); }
      finally {
        ['accessToken','refreshToken','userRole'].forEach(c => {
          document.cookie = `${c}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        });
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRole");
        window.location.href = '/index.html';
      }
    };

    this.querySelector("#topbarCustomerLogout")?.addEventListener("click", handleLogout);
    this.querySelector("#sidebarCustomerLogout")?.addEventListener("click", handleLogout);
  }
}

customElements.define("dashboard-shell", DashboardShell);
