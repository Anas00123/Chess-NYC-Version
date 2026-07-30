/**
 * Global logout handler — shared by the topbar dropdown and the sidebar's
 * "Log out" link (admin-sidebar.js calls window.adminLogout()).
 */
window.adminLogout = async function adminLogout() {
  const links = document.querySelectorAll('#sidebarLogoutLink, #topbarLogoutLink');
  links.forEach(l => { l.classList.add('disabled'); l.style.pointerEvents = 'none'; });

  // Add styles for logout pill overlay
  if (!document.getElementById('logout-pill-styles')) {
    const style = document.createElement('style');
    style.id = 'logout-pill-styles';
    style.innerHTML = `
      .success-pill-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(15, 10, 25, 0.45);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.4s ease;
      }
      .success-pill-overlay.show {
        opacity: 1;
      }
      .success-pill-card {
        background: rgba(255, 255, 255, 0.98);
        border: 1px solid rgba(255, 255, 255, 0.8);
        border-radius: 20px;
        padding: 2.25rem 2.75rem;
        box-shadow: 0 25px 50px -12px rgba(76, 29, 149, 0.25);
        text-align: center;
        max-width: 400px;
        width: 90%;
        transform: translateY(30px) scale(0.95);
        transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      }
      .success-pill-overlay.show .success-pill-card {
        transform: translateY(0) scale(1);
      }
      .success-pill-icon {
        width: 64px;
        height: 64px;
        background: linear-gradient(135deg, #10b981, #059669);
        color: white;
        font-size: 28px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 1.5rem;
        box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4);
        position: relative;
      }
      .success-pill-icon::after {
        content: '';
        position: absolute;
        inset: -6px;
        border: 2px solid #10b981;
        border-radius: 50%;
        opacity: 0;
        animation: success-pulse 1.8s infinite;
      }
      @keyframes success-pulse {
        0% { transform: scale(1); opacity: 0.8; }
        100% { transform: scale(1.3); opacity: 0; }
      }
      .success-pill-title {
        color: #1e1b4b;
        font-weight: 800;
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
        font-family: 'Montserrat', sans-serif;
      }
      .success-pill-sub {
        color: #6b7280;
        font-size: 0.95rem;
        margin-bottom: 1.5rem;
        font-family: 'Montserrat', sans-serif;
      }
      .success-pill-loader {
        height: 4px;
        width: 120px;
        background: #e5e7eb;
        border-radius: 2px;
        margin: 0 auto;
        overflow: hidden;
      }
      .success-pill-bar {
        height: 100%;
        background: linear-gradient(to right, #7c3aed, #db2777);
        width: 0%;
        border-radius: 2px;
        transition: width 1.8s linear;
      }
    `;
    document.head.appendChild(style);
  }

  // Create overlay markup
  const overlay = document.createElement('div');
  overlay.className = 'success-pill-overlay';
  overlay.innerHTML = `
    <div class="success-pill-card">
      <div class="success-pill-icon">
        <i class="ti ti-check"></i>
      </div>
      <div class="success-pill-title">Logged Out</div>
      <div class="success-pill-sub">You have been logged out successfully.</div>
      <div class="success-pill-loader">
        <div class="success-pill-bar"></div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  // Trigger animations
  setTimeout(() => {
    overlay.classList.add('show');
    const bar = overlay.querySelector('.success-pill-bar');
    if (bar) bar.style.width = '100%';
  }, 50);

  try {
    const refreshToken = (typeof window.getCookie === 'function' && window.getCookie('refreshToken')) || 
                         localStorage.getItem('refreshToken') || 
                         '';
    await api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken }, { silent401: true });
  } catch (err) {
    console.warn('Logout request failed (continuing with local logout):', err.message);
  } finally {
    document.cookie = "accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "userRole=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userRole");

    setTimeout(() => {
      if (window.location.pathname === "/index.html" || window.location.pathname === "/") {
        window.location.reload();
      } else {
        window.location.href = '/index.html';
      }
    }, 2000);
  }
};

class AdminTopbar extends HTMLElement {
  async connectedCallback() {
    let adminEmail = "admin@chessnyc.com";
    let adminName = "Admin User";
    let initials = "A";

    try {
      const me = await api.get(ENDPOINTS.USERS_ME, null, { silent401: true });
      if (me) {
        adminEmail = me.email || adminEmail;
        adminName = me.firstName && me.lastName ? `${me.firstName} ${me.lastName}` : (me.name || adminName);
        initials = ((me.firstName?.[0] || '') + (me.lastName?.[0] || '')).toUpperCase() || me.email?.[0]?.toUpperCase() || "A";
      }
    } catch (e) {
      console.warn("Could not load dynamic admin profile", e);
    }

    const currentPath = window.location.pathname;
    const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1).replace('.html', '');
    let displayPageName = pageName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    if (!displayPageName || displayPageName.toLowerCase() === 'index') displayPageName = 'Dashboard';

    this.innerHTML = `
      <!-- TOPBAR -->
      <nav id="topbar" class="navbar topbar px-3">
        <button id="toggleBtn" class="d-none d-lg-inline-flex btn btn-light btn-icon btn-sm">
          <i class="ti ti-layout-sidebar-left-expand"></i>
        </button>
        <button id="mobileBtn" class="btn btn-light btn-icon btn-sm d-lg-none">
          <i class="ti ti-layout-sidebar-left-expand"></i>
        </button>

        <!-- Breadcrumb -->
        <div class="topbar-breadcrumb ms-2 d-none d-md-flex">
          <span class="crumb-base">Admin</span>
          <span class="crumb-sep">/</span>
          <span class="crumb-page">${displayPageName}</span>
        </div>

        <!-- Center brand title -->
        <div class="topbar-title flex-grow-1 text-center d-none d-sm-flex align-items-center justify-content-center">
          <i class="ti ti-chess-knight"></i> Chess NYC Admin
        </div>

        <!-- Right actions -->
        <div class="ms-auto d-flex align-items-center gap-2">

          <!-- Privacy Policy Quick Icon -->
          <a href="policy.html" class="topbar-icon-btn" title="Privacy Policy Management">
            <i class="ti ti-shield-lock"></i>
          </a>

          <!-- Notification Bell -->
          <div class="dropdown">
            <a href="#" class="topbar-icon-btn" role="button" data-bs-toggle="dropdown" aria-expanded="false" id="notifBell">
              <i class="ti ti-bell"></i>
              <span class="topbar-notif-badge d-none" id="notifBadge">0</span>
            </a>
            <div class="dropdown-menu dropdown-menu-end p-0" style="width: 300px; max-height: 380px; overflow-y: auto;" id="notifDropdown">
              <div class="notif-header">
                <i class="ti ti-bell"></i> Notifications
              </div>
              <div class="p-3 text-center text-muted small" id="notifEmpty">No new notifications</div>
              <div class="list-group list-group-flush" id="notifList" style="display: none;"></div>
            </div>
          </div>

          <!-- Divider -->
          <div style="width:1px;height:24px;background:rgba(87,5,139,0.12);"></div>

          <!-- User dropdown -->
          <div class="dropdown">
            <a href="#" class="d-flex align-items-center gap-2 text-decoration-none" role="button" data-bs-toggle="dropdown" aria-expanded="false">
              <span class="admin-avatar" id="topbarAvatar">${initials}</span>
              <span class="d-none d-md-block small fw-bold" style="color:var(--purple);max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${adminName.split(' ')[0]}</span>
              <i class="ti ti-chevron-down d-none d-md-block" style="font-size:11px;color:var(--admin-muted);"></i>
            </a>
            <div class="dropdown-menu dropdown-menu-end" style="min-width: 230px;">
              <div class="topbar-user-block">
                <span class="admin-avatar" id="dropdownAvatar" style="width:42px;height:42px;font-size:15px;">${initials}</span>
                <div style="min-width:0;">
                  <div class="fw-bold" style="font-size:13px;color:var(--admin-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="dropdownAdminName">${adminName}</div>
                  <div style="font-size:11px;color:var(--admin-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="dropdownAdminEmail">${adminEmail}</div>
                </div>
              </div>
              <div class="py-1">
                <a href="index.html" class="dropdown-item"><i class="ti ti-dashboard"></i><span>Dashboard</span></a>
                <a href="policy.html" class="dropdown-item"><i class="ti ti-shield-lock"></i><span>Privacy Policy</span></a>
                <a href="#" id="topbarLogoutLink" class="dropdown-item text-danger"><i class="ti ti-logout"></i><span>Log out</span></a>
              </div>
            </div>
          </div>

        </div>
      </nav>
    `;

    const toggleBtn = this.querySelector('#toggleBtn');
    const mobileBtn = this.querySelector('#mobileBtn');
    const sidebar = document.getElementById('sidebar');
    const topbarEl = this.querySelector('#topbar');
    const content = document.getElementById('content');
    const overlay = document.getElementById('overlay');

    toggleBtn?.addEventListener('click', () => {
      sidebar?.classList.toggle('collapsed');
      topbarEl?.classList.toggle('full');
      content?.classList.toggle('full');
    });

    mobileBtn?.addEventListener('click', () => {
      sidebar?.classList.add('mobile-show');
      overlay?.classList.add('show');
    });

    overlay?.addEventListener('click', () => {
      sidebar?.classList.remove('mobile-show');
      overlay?.classList.remove('show');
    });

    this.querySelector('#topbarLogoutLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      window.adminLogout();
    });

    this.loadNotifications();
  }

  async loadNotifications() {
    const badge = this.querySelector('#notifBadge');
    const list = this.querySelector('#notifList');
    const empty = this.querySelector('#notifEmpty');
    if (!badge || !list || !empty) return;

    try {
      let count = 0;
      const notifs = [];

      // 1. Fetch Contact enquiries summary
      try {
        const contactSum = await api.get(ENDPOINTS.ADMIN_CONTACT + "/summary", null, { silent401: true });
        if (contactSum && contactSum.newCount > 0) {
          count += contactSum.newCount;
          notifs.push({
            icon: 'ti-mail',
            bg: 'bg-warning',
            text: `${contactSum.newCount} new contact inquiries`,
            link: 'enquiries.html'
          });
        }
      } catch (e) {}

      // 2. Fetch Pending Testimonials
      try {
        const testimonials = await api.get(ENDPOINTS.TESTIMONIALS, { page: 0, size: 20 }, { silent401: true });
        const pending = (testimonials?.content || testimonials || []).filter(t => t.status === 'PENDING');
        if (pending.length > 0) {
          count += pending.length;
          notifs.push({
            icon: 'ti-message-star',
            bg: 'bg-pink',
            text: `${pending.length} pending testimonials`,
            link: 'testimonials.html'
          });
        }
      } catch (e) {}

      // 3. Fetch Coach registrations
      try {
        const coachRegs = await api.get(ENDPOINTS.ADMIN_COACHES_CORNER, null, { silent401: true });
        const pendingRegs = (coachRegs || []).filter(r => r.status === 'PENDING');
        if (pendingRegs.length > 0) {
          count += pendingRegs.length;
          notifs.push({
            icon: 'ti-user-check',
            bg: 'bg-info',
            text: `${pendingRegs.length} pending coaches`,
            link: 'coaches.html'
          });
        }
      } catch (e) {}

      if (count > 0) {
        badge.textContent = count;
        badge.classList.remove('d-none');
        empty.style.display = 'none';
        list.style.display = 'block';
        list.innerHTML = notifs.map(n => `
          <a href="${n.link}" class="list-group-item list-group-item-action p-2 d-flex align-items-center gap-2 border-0">
            <span class="avatar avatar-xs rounded-circle ${n.bg} text-white d-flex align-items-center justify-content-center"><i class="ti ${n.icon}"></i></span>
            <span class="small" style="font-size:12px;">${n.text}</span>
          </a>
        `).join('');
      }
    } catch (e) {
      console.warn("Failed to retrieve topbar notifications", e);
    }
  }
}

customElements.define('admin-topbar', AdminTopbar);