/**
 * Chess NYC Admin — Dashboard (Enhanced & Fully Dynamic)
 * Fetches data from ALL Swagger API endpoints and renders KPIs,
 * charts, widgets, and activity feed.
 * Requires config.js + api.js loaded first.
 */

const STATUS_COLORS = {
  PENDING: '#F0B100', PAID: '#00C951', COMPLETED: '#E66239',
  CANCELLED: '#FB2C36', REFUNDED: '#00B8DB'
};

const BADGE_CLASS = {
  PENDING: 'badge-pending', PAID: 'badge-paid', COMPLETED: 'badge-completed',
  CANCELLED: 'badge-cancelled', REFUNDED: 'badge-refunded',
  ACTIVE: 'badge-active', INACTIVE: 'badge-inactive',
  DRAFT: 'badge-draft', OUT_OF_STOCK: 'badge-out-of-stock',
  NEW: 'badge-new', IN_PROGRESS: 'badge-in-progress',
  RESOLVED: 'badge-resolved', CLOSED: 'badge-closed',
  VERIFIED: 'badge-verified', QUOTE_SENT: 'badge-quote-sent',
  APPROVED: 'badge-approved', REJECTED: 'badge-rejected',
  INVOICE_SENT: 'badge-invoice-sent', PAYMENT_RECEIVED: 'badge-payment-received'
};

function fmtMoney(n) {
  return `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function fmtTimeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return fmtDate(iso);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function getBadgeClass(status) {
  if (!status) return 'badge-pending';
  const key = status.toUpperCase().replace(/\s+/g, '_').replace(/-/g, '_');
  return BADGE_CLASS[key] || 'badge-pending';
}

// ── Greeting ──
function setGreeting() {
  const h = new Date().getHours();
  let greeting = 'Good morning';
  if (h >= 12 && h < 17) greeting = 'Good afternoon';
  else if (h >= 17) greeting = 'Good evening';
  const el = document.getElementById('greetingText');
  if (el) el.textContent = greeting;

  const dateEl = document.getElementById('currentDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  }
}

// ── Animated Counter ──
function animateCounter(el, target, prefix = '', suffix = '', duration = 800) {
  const start = 0;
  const startTime = performance.now();
  const isFloat = String(target).includes('.');

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out quad
    const eased = 1 - (1 - progress) * (1 - progress);
    const current = start + (target - start) * eased;

    if (isFloat) {
      el.textContent = prefix + current.toFixed(2) + suffix;
    } else {
      el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
    }

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      if (isFloat) {
        el.textContent = prefix + Number(target).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + suffix;
      } else {
        el.textContent = prefix + Number(target).toLocaleString() + suffix;
      }
      el.classList.add('animate-count');
      setTimeout(() => el.classList.remove('animate-count'), 400);
    }
  }
  requestAnimationFrame(update);
}

// ── KPI cards ──
function renderKPIs(orders, products, categories, coaches, locations, coupons, users, bookings) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setAnimated = (id, val, prefix = '') => {
    const el = document.getElementById(id);
    if (el) animateCounter(el, val, prefix);
  };

  // Revenue calculations from orders
  const paidOrders = orders.filter(o => o.status === 'PAID' || o.status === 'COMPLETED');
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const now = new Date();
  const thisMonthOrders = paidOrders.filter(o => {
    const d = new Date(o.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const thisMonthRevenue = thisMonthOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // Most sold product — count order items
  const productCounts = {};
  orders.forEach(o => {
    (o.items || []).forEach(item => {
      const name = item.productName || 'Unknown';
      productCounts[name] = (productCounts[name] || 0) + (item.quantity || 1);
    });
  });
  const sortedProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]);
  const mostSold = sortedProducts[0];

  setAnimated('kpiTotalRevenue', totalRevenue, '$');
  setAnimated('kpiMonthRevenue', thisMonthRevenue, '$');
  set('kpiMonthLabel', now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  set('kpiMostSoldName', mostSold ? mostSold[0] : '—');
  set('kpiMostSoldSub', mostSold ? `${mostSold[1]} sold` : '—');

  setAnimated('kpiTotalStudents', users.length || 0);
  setAnimated('kpiTotalEvents', 0);
  setAnimated('kpiTotalProducts', products.length || 0);
  set('kpiTotalProductsSub', `${categories.length} categories`);
  setAnimated('kpiTotalOrders', orders.length || 0);

  setAnimated('kpiTotalSchools', locations.length || 0);
  const activeCoupons = coupons.filter(c => c.active);
  setAnimated('kpiOngoingCoupons', activeCoupons.length);
  setAnimated('kpiTotalCoaches', coaches.length || 0);
  setAnimated('kpiTotalBookings', (bookings || []).length || 0);
}

// ── Charts ──
function renderOrderStatusChart(orders) {
  const el = document.getElementById('ordersStatusChart');
  if (!el) return;

  const statusCounts = {};
  orders.forEach(o => {
    const s = o.status || 'PENDING';
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  });

  const data = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

  if (!data.length) {
    el.innerHTML = '<p class="text-secondary text-center py-5 mb-0">No order data yet.</p>';
    return;
  }

  new ApexCharts(el, {
    series: data.map(d => d.count),
    chart: { type: 'donut', height: 300, fontFamily: 'Montserrat, sans-serif' },
    labels: data.map(d => d.status),
    colors: data.map(d => STATUS_COLORS[d.status] || '#a3a3a3'),
    plotOptions: {
      pie: {
        donut: {
          size: '58%',
          labels: {
            show: true,
            total: {
              show: true, label: 'Total Orders',
              fontSize: '14px', fontFamily: 'Montserrat, sans-serif',
              formatter: (w) => w.globals.seriesTotals.reduce((a, b) => a + b, 0)
            }
          }
        }
      }
    },
    legend: { position: 'bottom', fontFamily: 'Montserrat, sans-serif', fontSize: '12px', markers: { size: 5, shape: 'square' } },
    dataLabels: { enabled: false },
    stroke: { width: 2 }
  }).render();
}

function renderProductCategoryChart(products, categories) {
  const el = document.getElementById('productTypeChart');
  if (!el) return;

  const catCounts = {};
  products.forEach(p => {
    const cat = p.categoryName || 'Uncategorized';
    catCounts[cat] = (catCounts[cat] || 0) + 1;
  });

  const data = Object.entries(catCounts).map(([category, count]) => ({ category, count }));

  if (!data.length) {
    el.innerHTML = '<p class="text-secondary text-center py-5 mb-0">No product data yet.</p>';
    return;
  }

  const colors = ['#E66239', '#00C951', '#00B8DB', '#F0B100', '#525252', '#8B5CF6', '#ec4899', '#f97316'];

  new ApexCharts(el, {
    series: [{ name: 'Products', data: data.map(d => d.count) }],
    chart: { type: 'bar', height: 300, toolbar: { show: false }, parentHeightOffset: 0, fontFamily: 'Montserrat, sans-serif' },
    plotOptions: { bar: { horizontal: false, columnWidth: '55%', borderRadius: 6, borderRadiusApplication: 'end', distributed: true } },
    colors: data.map((_, i) => colors[i % colors.length]),
    dataLabels: { enabled: false },
    xaxis: { categories: data.map(d => d.category), labels: { style: { fontSize: '11px' } } },
    yaxis: { title: { text: 'Count' }, labels: { formatter: (v) => Math.floor(v) } },
    grid: { borderColor: '#e5e5e5' },
    legend: { show: false }
  }).render();
}

function renderRevenueTrendChart(orders) {
  const el = document.getElementById('revenueTrendChart');
  if (!el) return;

  // Group revenue by month for last 6 months
  const now = new Date();
  const months = [];
  const revenues = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
    const monthRevenue = orders
      .filter(o => (o.status === 'PAID' || o.status === 'COMPLETED'))
      .filter(o => {
        const od = new Date(o.createdAt);
        return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear();
      })
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    revenues.push(monthRevenue);
  }

  new ApexCharts(el, {
    series: [{ name: 'Revenue', data: revenues }],
    chart: { type: 'area', height: 280, toolbar: { show: false }, fontFamily: 'Montserrat, sans-serif' },
    colors: ['#57058b'],
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 100] }
    },
    stroke: { curve: 'smooth', width: 3 },
    xaxis: { categories: months, labels: { style: { fontSize: '11px' } } },
    yaxis: { labels: { formatter: v => '$' + (v >= 1000 ? (v / 1000).toFixed(1) + 'k' : Math.floor(v)) } },
    grid: { borderColor: '#e5e5e5', strokeDashArray: 4 },
    dataLabels: { enabled: false },
    tooltip: { y: { formatter: v => fmtMoney(v) } }
  }).render();
}

// ── Lists ──
function renderRecentOrders(orders) {
  const el = document.getElementById('recentOrdersList');
  if (!el) return;

  const recent = orders
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  if (!recent.length) {
    el.innerHTML = '<li class="list-group-item px-4 py-3 text-secondary">No recent orders.</li>';
    return;
  }

  el.innerHTML = recent.map(o => `
    <li class="list-group-item d-flex align-items-center justify-content-between px-4 py-3">
      <div>
        <p class="mb-0 fw-semibold">#${escapeHtml(o.id)}</p>
        <small class="text-secondary">User #${escapeHtml(o.userId)} · ${fmtDate(o.createdAt)}</small>
      </div>
      <div class="text-end">
        <p class="mb-0 fw-semibold">${fmtMoney(o.totalAmount)}</p>
        <span class="badge ${getBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
      </div>
    </li>`).join('');
}

function renderRecentProducts(products) {
  const el = document.getElementById('recentProductsList');
  if (!el) return;

  const recent = products
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  if (!recent.length) {
    el.innerHTML = '<li class="list-group-item px-4 py-3 text-secondary">No recent products.</li>';
    return;
  }

  el.innerHTML = recent.map(p => `
    <li class="list-group-item d-flex align-items-center gap-3 px-4 py-3">
      <div class="icon-shape icon-md rounded-2" style="background: rgba(var(--purple-rgb),0.1); color: var(--purple);">
        <i class="ti ti-chess-knight"></i>
      </div>
      <div class="flex-grow-1">
        <p class="mb-0 fw-semibold">${escapeHtml(p.name)}</p>
        <small class="text-secondary">${fmtMoney(p.price)} · ${escapeHtml(p.categoryName || '')}</small>
      </div>
      <span class="badge ${getBadgeClass(p.status)}">${escapeHtml(p.status || 'ACTIVE')}</span>
    </li>`).join('');
}

// ── Testimonials Widget ──
function renderTestimonialsWidget(testimonials) {
  const el = document.getElementById('testimonialWidget');
  const countEl = document.getElementById('testimonialCount');
  if (!el) return;

  if (countEl) countEl.textContent = testimonials.length;

  if (!testimonials.length) {
    el.innerHTML = '<div class="widget-empty"><i class="ti ti-message-star"></i> No testimonials yet.</div>';
    return;
  }

  const recent = testimonials.slice(0, 5);
  el.innerHTML = recent.map(t => {
    const stars = '★'.repeat(Math.min(t.rating || 5, 5)) + '☆'.repeat(5 - Math.min(t.rating || 5, 5));
    const initials = (t.name || '??').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    return `
    <div class="widget-item">
      <div class="widget-item-icon" style="background: linear-gradient(135deg, #be185d, #ec4899); border-radius:50%;">
        ${initials}
      </div>
      <div class="widget-item-body">
        <div class="widget-item-title">${escapeHtml(t.name || 'Anonymous')}</div>
        <div class="widget-item-sub">
          <span style="color: var(--gold); letter-spacing: 1px;">${stars}</span> · ${fmtTimeAgo(t.createdAt)}
        </div>
      </div>
      <span class="badge ${getBadgeClass(t.status || 'PENDING')}">${escapeHtml(t.status || 'PENDING')}</span>
    </div>`;
  }).join('');
}

// ── Coach Registrations Widget ──
function renderCoachRegWidget(registrations) {
  const el = document.getElementById('coachRegWidget');
  const countEl = document.getElementById('coachRegCount');
  if (!el) return;

  if (countEl) countEl.textContent = registrations.length;

  if (!registrations.length) {
    el.innerHTML = '<div class="widget-empty"><i class="ti ti-user-check"></i> No coach registrations yet.</div>';
    return;
  }

  const recent = registrations.slice(0, 5);
  el.innerHTML = recent.map(r => {
    const initials = ((r.firstName || '?')[0] + (r.lastName || '?')[0]).toUpperCase();
    return `
    <div class="widget-item">
      <div class="widget-item-icon" style="background: linear-gradient(135deg, #0b7fae, #14a6df); border-radius:50%; font-weight:800; font-size:12px;">
        ${initials}
      </div>
      <div class="widget-item-body">
        <div class="widget-item-title">${escapeHtml((r.firstName || '') + ' ' + (r.lastName || ''))}</div>
        <div class="widget-item-sub">${escapeHtml(r.email || '')} · ${fmtTimeAgo(r.createdAt)}</div>
      </div>
      <span class="badge ${getBadgeClass(r.status)}">${escapeHtml(r.status || 'PENDING')}</span>
    </div>`;
  }).join('');
}

// ── Special Events Widget ──
function renderSpecialEventsWidget(events) {
  const el = document.getElementById('specialEventWidget');
  const countEl = document.getElementById('specialEventCount');
  if (!el) return;

  if (countEl) countEl.textContent = events.length;

  if (!events.length) {
    el.innerHTML = '<div class="widget-empty"><i class="ti ti-sparkles"></i> No special event inquiries yet.</div>';
    return;
  }

  const recent = events.slice(0, 5);
  el.innerHTML = recent.map(e => `
    <div class="widget-item">
      <div class="widget-item-icon" style="background: linear-gradient(135deg, #7c3aed, #8b5cf6);">
        <i class="ti ti-sparkles"></i>
      </div>
      <div class="widget-item-body">
        <div class="widget-item-title">${escapeHtml(e.eventType || e.name || 'Inquiry')}</div>
        <div class="widget-item-sub">${escapeHtml(e.contactName || e.email || '')} · ${fmtTimeAgo(e.createdAt)}</div>
      </div>
      <span class="badge ${getBadgeClass(e.status)}">${escapeHtml(e.status || 'NEW')}</span>
    </div>`).join('');
}

// ── Bookings Widget ──
function renderBookingsWidget(bookings) {
  const el = document.getElementById('bookingWidget');
  const countEl = document.getElementById('bookingCount');
  if (!el) return;

  if (countEl) countEl.textContent = bookings.length;

  if (!bookings.length) {
    el.innerHTML = '<div class="widget-empty"><i class="ti ti-bookmark"></i> No bookings yet.</div>';
    return;
  }

  const recent = bookings
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  el.innerHTML = recent.map(b => `
    <div class="widget-item">
      <div class="widget-item-icon" style="background: linear-gradient(135deg, #f97316, #fb923c);">
        <i class="ti ti-bookmark"></i>
      </div>
      <div class="widget-item-body">
        <div class="widget-item-title">Booking #${escapeHtml(b.id)}</div>
        <div class="widget-item-sub">${escapeHtml(b.productName || b.eventName || '')} · ${fmtTimeAgo(b.createdAt)}</div>
      </div>
      <span class="badge ${getBadgeClass(b.status)}">${escapeHtml(b.status || 'PENDING')}</span>
    </div>`).join('');
}

// ── Transactions ──
function renderTransactions(orders) {
  const el = document.getElementById('recentTransactionsList');
  if (!el) return;

  const paidOrders = orders
    .filter(o => o.status === 'PAID' || o.status === 'COMPLETED' || o.status === 'REFUNDED')
    .sort((a, b) => new Date(b.paidAt || b.createdAt || 0) - new Date(a.paidAt || a.createdAt || 0))
    .slice(0, 5);

  if (!paidOrders.length) {
    el.innerHTML = '<p class="text-secondary px-1 py-3">No transactions yet.</p>';
    return;
  }

  el.innerHTML = paidOrders.map(t => {
    const isRefund = t.status === 'REFUNDED';
    return `
    <div class="txn-row">
      <div class="txn-icon" style="background: linear-gradient(135deg, ${isRefund ? '#b5192a, var(--red)' : '#0e9f5f, #16c26c'});">
        <i class="ti ${isRefund ? 'ti-arrow-up-right' : 'ti-arrow-down-left'}"></i>
      </div>
      <div class="flex-grow-1">
        <p class="mb-0 fw-semibold small">Order #${escapeHtml(t.id)} · User #${escapeHtml(t.userId)}</p>
        <small class="text-secondary">${fmtDate(t.paidAt || t.createdAt)}</small>
      </div>
      <div class="text-end">
        <div class="txn-amount">${isRefund ? '-' : '+'}${fmtMoney(t.totalAmount)}</div>
        <span class="badge ${getBadgeClass(t.status)}">${escapeHtml(t.status)}</span>
      </div>
    </div>`;
  }).join('');
}

// ── Activity Feed ──
function renderActivityFeed(orders, testimonials, coachRegs, specialEvents, bookings) {
  const el = document.getElementById('activityFeed');
  if (!el) return;

  const activities = [];

  // Orders
  (orders || []).slice(0, 5).forEach(o => {
    activities.push({
      type: 'order', time: o.createdAt,
      html: `<strong>Order #${escapeHtml(o.id)}</strong> — ${fmtMoney(o.totalAmount)} <span class="badge ${getBadgeClass(o.status)}">${escapeHtml(o.status)}</span>`
    });
  });

  // Testimonials
  (testimonials || []).slice(0, 3).forEach(t => {
    activities.push({
      type: 'testimonial', time: t.createdAt,
      html: `<strong>${escapeHtml(t.name || 'Someone')}</strong> submitted a testimonial`
    });
  });

  // Coach Registrations
  (coachRegs || []).slice(0, 3).forEach(r => {
    activities.push({
      type: 'coach', time: r.createdAt,
      html: `<strong>${escapeHtml((r.firstName || '') + ' ' + (r.lastName || ''))}</strong> registered as coach`
    });
  });

  // Special Events
  (specialEvents || []).slice(0, 3).forEach(e => {
    activities.push({
      type: 'event', time: e.createdAt,
      html: `New special event inquiry: <strong>${escapeHtml(e.eventType || 'Event')}</strong>`
    });
  });

  // Bookings
  (bookings || []).slice(0, 3).forEach(b => {
    activities.push({
      type: 'booking', time: b.createdAt,
      html: `<strong>Booking #${escapeHtml(b.id)}</strong> created`
    });
  });

  // Sort by time descending
  activities.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));
  const top = activities.slice(0, 10);

  if (!top.length) {
    el.innerHTML = '<p class="text-secondary py-3 mb-0">No activity yet.</p>';
    return;
  }

  el.innerHTML = top.map(a => `
    <div class="activity-item">
      <div class="activity-dot activity-dot--${a.type}"></div>
      <div class="activity-text">${a.html}</div>
      <div class="activity-time">${fmtTimeAgo(a.time)}</div>
    </div>
  `).join('');
}

// ── Error banner ──
function showLoadError(message) {
  const main = document.querySelector('.container-fluid');
  if (!main) return;
  let banner = document.getElementById('dashboardErrorBanner');
  if (!banner) {
    banner = document.createElement('div');
    banner.id = 'dashboardErrorBanner';
    banner.className = 'alert alert-danger mt-3';
    main.prepend(banner);
  }
  banner.textContent = message || 'Could not load dashboard data. Please refresh or check your connection.';
}

// ── Safely fetch with fallback ──
async function safeFetch(endpoint, params, fallback) {
  try {
    return await api.get(endpoint, params, { silent401: true }) || fallback;
  } catch {
    return fallback;
  }
}

// ── Boot ──
async function loadDashboard() {
  setGreeting();

  try {
    // Try admin dashboard aggregate endpoint first
    let dashData = null;
    try {
      dashData = await api.get(ENDPOINTS.ADMIN_DASHBOARD);
    } catch { /* fallback to individual calls */ }

    // Fetch supplementary data in parallel
    const [
      testimonials, coachRegs, specialEvents, bookings, events
    ] = await Promise.all([
      safeFetch(ENDPOINTS.TESTIMONIALS, { page: 0, size: 20 }, { content: [] }),
      safeFetch(ENDPOINTS.ADMIN_COACHES_CORNER, null, []),
      safeFetch(ENDPOINTS.ADMIN_SPECIAL_EVENTS, null, []),
      safeFetch(ENDPOINTS.BOOKINGS, null, []),
      safeFetch(ENDPOINTS.EVENTS, null, [])
    ]);

    const testimonialList = Array.isArray(testimonials) ? testimonials : (testimonials.content || []);
    const coachRegList = Array.isArray(coachRegs) ? coachRegs : [];
    const specialEventList = Array.isArray(specialEvents) ? specialEvents : (specialEvents.content || []);
    const bookingList = Array.isArray(bookings) ? bookings : [];
    const eventList = Array.isArray(events) ? events : [];

    // Fetch Enquiries Summary
    try {
      const contactSum = await api.get(ENDPOINTS.ADMIN_CONTACT + "/summary");
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
      set('kpiNewEnquiries', contactSum.newCount || 0);
      set('kpiInProgressEnquiries', contactSum.inProgressCount || 0);
      set('kpiResolvedEnquiries', contactSum.resolvedCount || 0);
    } catch (e) {
      console.warn('Failed to load enquiries summary', e);
    }

    // Fetch Evaluation Revenue KPI
    try {
      const evalKpi = await api.get('/api/admin/kpis/evaluations');
      const data = evalKpi.data || evalKpi;
      const rev = data.totalRevenue != null ? Number(data.totalRevenue) : 0;
      const el = document.getElementById('kpiEvaluationRevenue');
      if (el) animateCounter(el, rev, '$');
    } catch (e) {
      console.warn('Failed to load evaluation revenue KPI', e);
    }

    if (dashData && typeof dashData.totalRevenue !== 'undefined') {
      // Backend returns aggregated DTO
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
      const setAnim = (id, val, prefix = '') => {
        const el = document.getElementById(id);
        if (el) animateCounter(el, val, prefix);
      };

      setAnim('kpiTotalRevenue', dashData.totalRevenue, '$');
      setAnim('kpiMonthRevenue', dashData.thisMonthRevenue || 0, '$');
      set('kpiMostSoldName', escapeHtml(dashData.mostSoldServiceName || '—'));
      set('kpiMostSoldSub', `${dashData.mostSoldServiceCount || 0} sold`);

      setAnim('kpiTotalStudents', dashData.totalStudents || 0);
      setAnim('kpiTotalEvents', dashData.totalEvents || eventList.length || 0);
      setAnim('kpiTotalProducts', dashData.totalProducts || 0);
      set('kpiTotalProductsSub', `${dashData.totalCategories || 0} categories`);
      setAnim('kpiTotalOrders', dashData.totalOrders || 0);

      setAnim('kpiTotalSchools', dashData.totalLocations || dashData.totalSchools || 0);
      setAnim('kpiOngoingCoupons', dashData.ongoingCoupons || dashData.activeCoupons || 0);
      setAnim('kpiTotalCoaches', dashData.totalCoaches || 0);
      setAnim('kpiTotalBookings', bookingList.length || 0);

      // Charts from aggregated data
      if (dashData.ordersByStatus) {
        const mockOrders = [];
        for (const [k, v] of Object.entries(dashData.ordersByStatus)) {
          for (let i = 0; i < v; i++) mockOrders.push({ status: k });
        }
        renderOrderStatusChart(mockOrders);
      }
      if (dashData.productsByCategory) {
        const mockProds = [];
        for (const [k, v] of Object.entries(dashData.productsByCategory)) {
          for (let i = 0; i < v; i++) mockProds.push({ categoryName: k });
        }
        renderProductCategoryChart(mockProds, []);
      }

      renderRecentOrders(dashData.recentOrders || []);
      renderRecentProducts(dashData.recentProducts || []);
      renderTransactions(dashData.recentTransactions || dashData.recentOrders || []);
      renderRevenueTrendChart(dashData.recentOrders || []);

    } else {
      // Fallback: fetch individual endpoints
      const [orders, products, categories, coaches, locations, coupons, users] = await Promise.all([
        safeFetch(ENDPOINTS.ORDERS, null, []),
        safeFetch(ENDPOINTS.PRODUCTS, { size: 100 }, { content: [] }),
        safeFetch(ENDPOINTS.CATEGORIES, null, []),
        safeFetch(ENDPOINTS.COACHES, null, []),
        safeFetch(ENDPOINTS.LOCATIONS, null, []),
        safeFetch(ENDPOINTS.COUPONS, null, []),
        safeFetch(ENDPOINTS.USERS, null, [])
      ]);

      const productList = Array.isArray(products) ? products : (products.content || []);
      const orderList = Array.isArray(orders) ? orders : [];
      const catList = Array.isArray(categories) ? categories : [];
      const coachList = Array.isArray(coaches) ? coaches : [];
      const locList = Array.isArray(locations) ? locations : [];
      const couponList = Array.isArray(coupons) ? coupons : [];
      const userList = Array.isArray(users) ? users : [];

      // Update event KPI
      const evEl = document.getElementById('kpiTotalEvents');
      if (evEl) animateCounter(evEl, eventList.length);

      renderKPIs(orderList, productList, catList, coachList, locList, couponList, userList, bookingList);
      renderOrderStatusChart(orderList);
      renderProductCategoryChart(productList, catList);
      renderRecentOrders(orderList);
      renderRecentProducts(productList);
      renderTransactions(orderList);
      renderRevenueTrendChart(orderList);
    }

    // Render new widgets (always from separate calls)
    renderTestimonialsWidget(testimonialList);
    renderCoachRegWidget(coachRegList);
    renderSpecialEventsWidget(specialEventList);
    renderBookingsWidget(bookingList);

    // Activity Feed
    const recentOrders = dashData?.recentOrders || (await safeFetch(ENDPOINTS.ORDERS, null, []));
    const orderArr = Array.isArray(recentOrders) ? recentOrders : [];
    renderActivityFeed(orderArr, testimonialList, coachRegList, specialEventList, bookingList);

  } catch (err) {
    console.error('Failed to load dashboard:', err);
    if (err.status === 401) {
      window.location.href = '/index.html';
      return;
    }
    showLoadError();
  }
}

document.addEventListener('DOMContentLoaded', loadDashboard);