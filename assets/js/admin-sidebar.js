class AdminSidebar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <aside id="sidebar" class="sidebar">
        <div class="logo-area d-flex justify-content-center">
          <a href="/index.html">
            <img src="/assets/images/shared/header-logo.png" class="img-fluid" alt="Chess NYC">
          </a>
        </div>
        <ul class="nav flex-column pb-5">
          <li class="px-4 py-2"><small class="nav-text-label">Main</small></li>
          <li><a class="nav-link" href="index.html" data-nav="dashboard"><i class="ti ti-dashboard"></i><span class="nav-text">Dashboard</span></a></li>
          <li><a class="nav-link" href="students.html" data-nav="students"><i class="ti ti-users"></i><span class="nav-text">Students</span></a></li>
 
          <li class="nav-parent">
            <a class="nav-link nav-parent-toggle" href="#" data-bs-toggle="collapse" data-bs-target="#navProducts">
              <i class="ti ti-package"></i><span class="nav-text flex-grow-1">Products</span><i class="ti ti-chevron-down nav-caret"></i>
            </a>
            <div class="collapse" id="navProducts">
              <ul class="nav flex-column nav-sub">
                <li><a class="nav-link" href="products-manage.html" data-nav="products-manage"><i class="ti ti-point"></i><span class="nav-text">Manage Products</span></a></li>
                <li><a class="nav-link" href="products-add.html" data-nav="products-add"><i class="ti ti-point"></i><span class="nav-text">Add Product</span></a></li>
                <li><a class="nav-link" href="products-categories.html" data-nav="products-categories"><i class="ti ti-point"></i><span class="nav-text">Manage Categories</span></a></li>
                <li><a class="nav-link" href="products-addons.html" data-nav="products-addons"><i class="ti ti-point"></i><span class="nav-text">Manage Add-ons</span></a></li>
              </ul>
            </div>
          </li>
 
          <li><a class="nav-link" href="transactions.html" data-nav="transactions"><i class="ti ti-credit-card"></i><span class="nav-text">Transactions</span></a></li>
          <li><a class="nav-link" href="coupons.html" data-nav="coupons"><i class="ti ti-discount-2"></i><span class="nav-text">Coupons</span></a></li>
          <li><a class="nav-link" href="vouchers.html" data-nav="Vouchers"><i class="ti ti-discount-2"></i><span class="nav-text">Vouchers</span></a></li>
          <li><a class="nav-link" href="sales-report.html" data-nav="sales-report"><i class="ti ti-chart-bar"></i><span class="nav-text">Sales Report</span></a></li>
           <li><a class="nav-link" href="donations.html" data-nav="donations"><i class="ti ti-heart-handshake"></i><span class="nav-text">Donations</span></a></li>

          <li class="px-4 pt-4 pb-2"><small class="nav-text-label">Management</small></li>
          <li><a class="nav-link" href="events.html" data-nav="events"><i class="ti ti-calendar"></i><span class="nav-text">Events</span></a></li>
          <li><a class="nav-link" href="event-bookings.html" data-nav="event-bookings"><i class="ti ti-ticket"></i><span class="nav-text">Event Bookings</span></a></li>
          <li><a class="nav-link" href="memberships.html" data-nav="memberships"><i class="ti ti-chess-king"></i><span class="nav-text">Memberships</span></a></li>
          <li>
            <a class="nav-link d-flex align-items-center justify-content-between" href="enquiries.html" data-nav="enquiries">
              <span class="d-flex align-items-center gap-2"><i class="ti ti-mail"></i><span class="nav-text">Inquiries</span></span>
              <span class="badge rounded-pill bg-warning d-none text-white" id="sidebarEnquiriesBadge" style="font-size: 10px; padding: 2px 6px;">0</span>
            </a>
          </li>
          <li><a class="nav-link" href="evaluations.html" data-nav="evaluations"><i class="ti ti-clipboard-list"></i><span class="nav-text">Evaluations</span></a></li>
     
          <li>
            <a class="nav-link d-flex align-items-center justify-content-between" href="special-events.html" data-nav="special-events">
              <span class="d-flex align-items-center gap-2"><i class="ti ti-calendar-event"></i><span class="nav-text">Special Events</span></span>
              <span class="badge rounded-pill bg-purple-light d-none text-white" id="sidebarSpecialBadge" style="font-size: 10px; padding: 2px 6px;">0</span>
            </a>
          </li>
          <li><a class="nav-link" href="coaches-corner.html" data-nav="coaches-corner"><i class="ti ti-user-star"></i><span class="nav-text">Coach Corner</span></a></li>
          
                <li class="px-4 pt-4 pb-2"><small class="nav-text-label">Content</small></li>
          <li>
            <a class="nav-link d-flex align-items-center justify-content-between" href="testimonials.html" data-nav="testimonials">
              <span class="d-flex align-items-center gap-2"><i class="ti ti-message-star"></i><span class="nav-text">Testimonials</span></span>
              <span class="badge rounded-pill bg-primary d-none text-white" id="sidebarTestimonialsBadge" style="font-size: 10px; padding: 2px 6px;">0</span>
            </a>
          </li>
          <li><a class="nav-link" href="featured-events.html" data-nav="featured-events"><i class="ti ti-star"></i><span class="nav-text">Featured Events</span></a></li>
          <li><a class="nav-link" href="discover.html" data-nav="discover"><i class="ti ti-compass"></i><span class="nav-text">Discover Chess NYC</span></a></li>
          <li><a class="nav-link" href="policy.html" data-nav="policy"><i class="ti ti-shield-lock"></i><span class="nav-text">Privacy Policy</span></a></li>
          <li class="px-4 pt-4 pb-2"><small class="nav-text-label">Account</small></li>
          <li><a class="nav-link text-danger" href="#" id="sidebarLogoutLink"><i class="ti ti-logout"></i><span class="nav-text">Log out</span></a></li>
        </ul>
      </aside>
    `;

    // Highlight current page + auto-open its parent submenu
    const current = (this.getAttribute('active') || '').trim();
    if (current) {
      const link = this.querySelector(`[data-nav="${current}"]`);
      if (link) {
        link.classList.add('active');
        const collapseParent = link.closest('.collapse');
        if (collapseParent) {
          collapseParent.classList.add('show');
          const toggle = this.querySelector(`[data-bs-target="#${collapseParent.id}"]`);
          if (toggle) toggle.classList.add('active-parent');
        }
      }
    }

    // Rotate caret icon on expand/collapse
    this.querySelectorAll('.nav-parent-toggle').forEach(toggle => {
      const targetSel = toggle.getAttribute('data-bs-target');
      const target = this.querySelector(targetSel);
      if (!target) return;
      target.addEventListener('show.bs.collapse', () => toggle.classList.add('expanded'));
      target.addEventListener('hide.bs.collapse', () => toggle.classList.remove('expanded'));
    });

    this.querySelector('#sidebarLogoutLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof window.adminLogout === 'function') {
        window.adminLogout();
      } else {
        window.location.href = '/index.html';
      }
    });

    this.loadPendingCounts();
  }

  async loadPendingCounts() {
    try {
      // 1. Fetch Contact enquiries summary
      try {
        const contactSum = await api.get(ENDPOINTS.ADMIN_CONTACT + "/summary", null, { silent401: true });
        const b = this.querySelector('#sidebarEnquiriesBadge');
        if (b && contactSum && contactSum.newCount > 0) {
          b.textContent = contactSum.newCount;
          b.classList.remove('d-none');
        }
      } catch (e) { }

      // 2. Fetch Pending Testimonials
      try {
        const testimonials = await api.get(ENDPOINTS.TESTIMONIALS, { page: 0, size: 20 }, { silent401: true });
        const pending = (testimonials?.content || testimonials || []).filter(t => t.status === 'PENDING');
        const b = this.querySelector('#sidebarTestimonialsBadge');
        if (b && pending.length > 0) {
          b.textContent = pending.length;
          b.classList.remove('d-none');
        }
      } catch (e) { }

      // 3. Fetch Coach registrations
      try {
        const coachRegs = await api.get(ENDPOINTS.ADMIN_COACHES_CORNER, null, { silent401: true });
        const pendingRegs = (coachRegs || []).filter(r => r.status === 'PENDING');
        const b = this.querySelector('#sidebarCoachesBadge');
        if (b && pendingRegs.length > 0) {
          b.textContent = pendingRegs.length;
          b.classList.remove('d-none');
        }
      } catch (e) { }

      // 4. Fetch Special Events
      try {
        const specialEvents = await api.get(ENDPOINTS.ADMIN_SPECIAL_EVENTS, null, { silent401: true });
        const pendingEvents = (specialEvents?.content || specialEvents || []).filter(e => e.status === 'NEW' || e.status === 'PENDING');
        const b = this.querySelector('#sidebarSpecialBadge');
        if (b && pendingEvents.length > 0) {
          b.textContent = pendingEvents.length;
          b.classList.remove('d-none');
        }
      } catch (e) { }
    } catch (e) {
      console.warn("Failed to load sidebar pending counts", e);
    }
  }
}

customElements.define('admin-sidebar', AdminSidebar);