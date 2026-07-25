/**
 * Chess NYC — Product Detail Page (Hero + Tabs redesign)
 * Tab 1 "Enroll Now": auto-advancing image carousel (no visible nav
 *   controls — pure autoplay) + purchase form
 *   (Select Student sits directly above Add to Cart, after all other options,
 *   and is ONLY rendered when the visitor is logged in).
 * Tab 2 "Program Details": category/sub-category, product name, short
 *   description, then full long-form (HTML) description.
 *
 * ACCESS MODEL:
 *  - Product page is fully public. Anyone can view it, browse the
 *    carousel, read Program Details, and see live pricing.
 *  - "Select Student" only renders for logged-in visitors.
 *  - Clicking "Add to Cart" while logged out opens an inline
 *    login/register modal (no page navigation, no alert()). On
 *    success the modal closes, the student field appears, and the
 *    visitor stays on the exact same product page.
 *
 * NOTE ON REGISTRATION: per the current OpenAPI spec, RegisterRequest
 * requires `students` (min 1 item, each needing name/dob/classRoom).
 * There is no email+password-only signup endpoint today, so the
 * register tab collects one minimal student record alongside the
 * account fields. If a lighter signup endpoint is added later, trim
 * the student fields out of pdpRegisterForm and this handler.
 *
 * UPDATED: attribute option dependencies (e.g. School -> Day) are now
 * fetched and applied — selecting a parent attribute option filters the
 * dependent child attribute's select options live.
 *
 * UPDATED: product lookup now uses the slug (?slug=...) rather than a
 * numeric id (?id=...). The backend's only public read endpoint for a
 * single product is GET /api/products/{slug} — there is no
 * GET /api/products/{id}. The numeric productId (needed for filtering
 * add-ons) is read off the returned product object after the slug fetch
 * resolves.
 */

(function () {
  'use strict';

  let currentProduct = null;
  let userStudents = [];
  let allAttributeOptions = [];
  let allAttributeDefinitions = [];
  let allAddons = [];
  let allAddonOptions = [];
  let allDependencies = [];
  let isLoggedIn = false;

  // Carousel state
  let carouselImages = [];
  let carouselIndex = 0;
  let carouselTimer = null;
  const CAROUSEL_INTERVAL_MS = 4500;

  function escHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function fmt(n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    // Product is now looked up by its slug (?slug=...), matching the only
    // public read endpoint the backend exposes: GET /api/products/{slug}.
    // There is no GET /api/products/{id} — so an "id" query param is no
    // longer supported. If an old ?id= link is hit, we surface a clear
    // error rather than silently failing against a 404.
    let slug = getQueryParam('slug');
    if (!slug) {
      if (getQueryParam('id')) {
        showError('This product link is out of date (it used a numeric ID). Please use a link with ?slug=... instead.');
      } else {
        showError('Product slug is missing in the URL.');
      }
      return;
    }

    bindTabs();
    bindAuthModal();

    try {
      // Fetch the product by slug first — we need its numeric id (returned
      // in the response body) before we can filter add-ons by productId.
      const product = await api.get(ENDPOINTS.PRODUCT_BY_SLUG(slug), {}, { silent401: true });

      if (!product || !product.id) {
        showError('Product not found.');
        return;
      }

      const productId = product.id;

      const [meRes, studentsRes, allOptsRes, allDefsRes, addonsRes, addonOptsRes, depsRes] = await Promise.all([
        // Determine login state without throwing/redirecting for anonymous visitors.
        api.get(ENDPOINTS.USERS_ME, {}, { silent401: true }).catch(() => null),
        api.get(ENDPOINTS.STUDENTS, {}, { silent401: true }).catch(() => []),
        api.get(ENDPOINTS.ATTRIBUTE_OPTIONS, {}, { silent401: true }).catch(() => []),
        api.get(ENDPOINTS.ATTRIBUTE_DEFINITIONS, {}, { silent401: true }).catch(() => []),
        api.get('/api/addons', {}, { silent401: true }).catch(() => []),
        api.get('/api/addon-options', {}, { silent401: true }).catch(() => []),
        api.get('/api/attribute-option-dependencies', {}, { silent401: true }).catch((err) => {
          console.warn('Could not load attribute-option-dependencies:', err);
          return [];
        })
      ]);

      currentProduct = product;
      isLoggedIn = !!meRes;
      userStudents = Array.isArray(studentsRes) ? studentsRes : [];
      allAttributeOptions = Array.isArray(allOptsRes) ? allOptsRes : [];
      allAttributeDefinitions = Array.isArray(allDefsRes) ? allDefsRes : [];
      allAddons = (Array.isArray(addonsRes) ? addonsRes : []).filter(a => String(a.productId) === String(productId));
      allAddonOptions = Array.isArray(addonOptsRes) ? addonOptsRes : [];
      allDependencies = Array.isArray(depsRes) ? depsRes : [];

      console.log('[pdp] loaded dependencies:', allDependencies);
      console.log('[pdp] logged in:', isLoggedIn);

      renderHero(currentProduct);
      renderProduct(currentProduct);
      renderFullDescription(currentProduct);
      bindTotals();
      bindQtyStepper();
      bindAddToCart();
    } catch (err) {
      console.error('Failed to load product details:', err);
      showError('Could not load product details. ' + (err.message || ''));
    }
  }

  function showError(msg) {
    const wrapper = document.getElementById('productDetailWrapper');
    if (wrapper) {
      wrapper.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="fa-solid fa-triangle-exclamation fa-3x mb-3" style="color: var(--purple)"></i>
          <h2>Oops!</h2>
          <p class="text-muted">${escHtml(msg)}</p>
          <a href="/product/shop.html" class="btn btn-primary mt-3" style="background: var(--purple); color: #fff; border: none;">Back to Shop</a>
        </div>`;
    }
    const heroTitle = document.getElementById('pdpHeroTitle');
    if (heroTitle) heroTitle.textContent = 'Program not found';
  }

  // ── Tabs ──
  function bindTabs() {
    document.querySelectorAll('.pdp-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pdp-tab-btn').forEach(b => b.setAttribute('aria-selected', 'false'));
        btn.setAttribute('aria-selected', 'true');

        const target = btn.dataset.tab;
        document.querySelectorAll('.pdp-tab-panel').forEach(p => {
          p.classList.toggle('pdp-tab-active', p.dataset.panel === target);
        });
      });
    });
  }

  // ── Auth modal (login / register), fully inline — no navigation away ──
  function bindAuthModal() {
    let overlay = document.getElementById('pdpAuthOverlay');
    if (!overlay) {
      // Dynamic injection of the premium auth modal markup & styles
      overlay = document.createElement('div');
      overlay.id = 'pdpAuthOverlay';
      overlay.className = 'pdp-auth-overlay';
      overlay.innerHTML = `
        <div class="pdp-auth-card">
          <button type="button" class="pdp-auth-close" id="pdpAuthClose">&times;</button>
          
          <div class="pdp-auth-tabs">
            <button type="button" class="pdp-auth-tab active" data-authtab="login">Sign In</button>
            <button type="button" class="pdp-auth-tab" data-authtab="register">Free Signup</button>
          </div>

          <!-- SIGN IN PANEL -->
          <div class="pdp-auth-panel active" data-authpanel="login">
            <div id="pdpLoginError" class="text-danger small mb-3"></div>
            
            <!-- OTP Form -->
            <form id="pdpOtpForm" class="mb-3">
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Sign in with email code (OTP)</label>
                <input type="email" id="pdpOtpEmail" class="form-control" placeholder="you@example.com" required style="border-radius:8px;">
              </div>
              <button type="submit" id="pdpOtpSendBtn" class="btn btn-primary btn-sm w-100" style="background:var(--purple); border:none; border-radius:8px; height:36px; font-weight:700;">Send OTP Code</button>
            </form>

            <form id="pdpOtpVerifyForm" class="mb-3 d-none">
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Enter 6-digit Code</label>
                <input type="text" id="pdpOtpCode" class="form-control text-center fw-bold fs-5" placeholder="000000" maxlength="6" required style="border-radius:8px; letter-spacing:4px;">
              </div>
              <button type="submit" id="pdpOtpVerifyBtn" class="btn btn-primary btn-sm w-100" style="background:var(--purple); border:none; border-radius:8px; height:36px; font-weight:700;">Verify & Login</button>
            </form>

            <div class="text-center my-2 text-muted small">— OR —</div>

            <!-- Password Form -->
            <form id="pdpLoginForm">
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Email</label>
                <input type="email" id="pdpLoginEmail" class="form-control" placeholder="you@example.com" required style="border-radius:8px;">
              </div>
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Password</label>
                <input type="password" id="pdpLoginPassword" class="form-control" placeholder="••••••••" required style="border-radius:8px;">
              </div>
              <button type="submit" class="btn btn-primary btn-sm w-100" style="background:var(--purple); border:none; border-radius:8px; height:36px; font-weight:700;">Sign In with Password</button>
            </form>
          </div>

          <!-- FREE SIGNUP PANEL -->
          <div class="pdp-auth-panel" data-authpanel="register">
            <div id="pdpRegError" class="text-danger small mb-3"></div>
            <form id="pdpRegisterForm">
              <p class="text-secondary small mb-3">Create your free Chess NYC account to continue. All student details can be configured right here.</p>
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Email</label>
                <input type="email" id="pdpRegEmail" class="form-control" placeholder="you@example.com" required style="border-radius:8px;">
              </div>
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Password</label>
                <input type="password" id="pdpRegPassword" class="form-control" placeholder="At least 6 characters" required style="border-radius:8px;">
              </div>
              <div class="mb-2 border-top pt-2 mt-3">
                <span class="small fw-bold text-purple"><i class="fa-solid fa-user-graduate me-1"></i> Add Student Details</span>
              </div>
              <div class="mb-2">
                <label class="small fw-bold text-secondary mb-1">Student Full Name</label>
                <input type="text" id="pdpRegStudentName" class="form-control" placeholder="Student Name" required style="border-radius:8px;">
              </div>
              <div class="mb-2 row g-2">
                <div class="col-6">
                  <label class="small fw-bold text-secondary mb-1">Date of Birth</label>
                  <input type="date" id="pdpRegStudentDob" class="form-control" required style="border-radius:8px;">
                </div>
                <div class="col-6">
                  <label class="small fw-bold text-secondary mb-1">Class / Room</label>
                  <input type="text" id="pdpRegStudentClass" class="form-control" placeholder="e.g. 2A" required style="border-radius:8px;">
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm w-100 mt-2" style="background:var(--purple); border:none; border-radius:8px; height:36px; font-weight:700;">Sign Up</button>
            </form>
          </div>
        </div>
      `;

      const style = document.createElement('style');
      style.innerHTML = `
        .pdp-auth-overlay {
          position: fixed;
          top: 0; left: 0; width: 100vw; height: 100vh;
          background: rgba(15, 10, 25, 0.5);
          backdrop-filter: blur(5px);
          display: flex; align-items: center; justify-content: center;
          z-index: 10000; opacity: 0; pointer-events: none;
          transition: opacity 0.3s ease;
          font-family: 'Montserrat', sans-serif;
        }
        .pdp-auth-overlay.show { opacity: 1; pointer-events: auto; }
        .pdp-auth-card {
          background: white; border-radius: 16px; padding: 2rem;
          width: 90%; max-width: 440px; position: relative;
          box-shadow: 0 20px 40px rgba(0,0,0,0.2);
          transform: scale(0.92); transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .pdp-auth-overlay.show .pdp-auth-card { transform: scale(1); }
        .pdp-auth-close {
          position: absolute; top: 12px; right: 16px;
          border: none; background: none; font-size: 1.6rem;
          color: #999; cursor: pointer; line-height: 1;
        }
        .pdp-auth-close:hover { color: #333; }
        .pdp-auth-tabs { display: flex; gap: 10px; border-bottom: 2px solid #eee; margin-bottom: 1.5rem; }
        .pdp-auth-tab {
          border: none; background: none; padding: 8px 16px;
          font-weight: 700; color: #777; cursor: pointer;
          border-bottom: 2px solid transparent; margin-bottom: -2px;
        }
        .pdp-auth-tab.active { color: var(--purple); border-bottom-color: var(--purple); }
        .pdp-auth-panel { display: none; }
        .pdp-auth-panel.active { display: block; }
      `;

      document.head.appendChild(style);
      document.body.appendChild(overlay);
    }

    const closeBtn = document.getElementById('pdpAuthClose');
    closeBtn.addEventListener('click', closeAuthModal);
    overlay.addEventListener('click', (e) => {
      if (e.target.id === 'pdpAuthOverlay') closeAuthModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('show')) closeAuthModal();
    });

    document.querySelectorAll('.pdp-auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.pdp-auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.pdp-auth-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const panel = document.querySelector(`.pdp-auth-panel[data-authpanel="${tab.dataset.authtab}"]`);
        if (panel) panel.classList.add('active');
      });
    });

    const loginForm = document.getElementById('pdpLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('pdpLoginError');
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        errEl.textContent = '';
        submitBtn.disabled = true;

        try {
          const res = await api.post(ENDPOINTS.AUTH.LOGIN, {
            email: document.getElementById('pdpLoginEmail').value.trim(),
            password: document.getElementById('pdpLoginPassword').value
          });
          handleAuthTokens(res);
          await onAuthSuccess();
        } catch (err) {
          errEl.textContent = err.message || 'Login failed. Check your email and password.';
        } finally {
          submitBtn.disabled = false;
        }
      });
    }

    const otpForm = document.getElementById('pdpOtpForm');
    const otpVerifyForm = document.getElementById('pdpOtpVerifyForm');
    let pendingOtpEmail = '';

    if (otpForm) {
      otpForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('pdpOtpEmail').value.trim();
        const errEl = document.getElementById('pdpLoginError');
        const btn = document.getElementById('pdpOtpSendBtn');
        errEl.textContent = '';
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Sending…';

        try {
          await api.post(ENDPOINTS.AUTH.OTP_SEND, { email });
          pendingOtpEmail = email;
          otpForm.classList.add('d-none');
          otpVerifyForm.classList.remove('d-none');
        } catch (error) {
          errEl.textContent = error.message || 'Failed to send OTP code.';
        } finally {
          btn.disabled = false;
          btn.innerHTML = 'Send OTP Code';
        }
      });
    }

    if (otpVerifyForm) {
      otpVerifyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = document.getElementById('pdpOtpCode').value.trim();
        const errEl = document.getElementById('pdpLoginError');
        const btn = document.getElementById('pdpOtpVerifyBtn');
        errEl.textContent = '';
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Verifying…';

        try {
          const res = await api.post(ENDPOINTS.AUTH.OTP_LOGIN, { email: pendingOtpEmail, otpCode: code });
          handleAuthTokens(res);
          await onAuthSuccess();
        } catch (error) {
          errEl.textContent = error.message || 'Invalid or expired verification code.';
        } finally {
          btn.disabled = false;
          btn.innerHTML = 'Verify & Login';
        }
      });
    }

    const registerForm = document.getElementById('pdpRegisterForm');
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('pdpRegError');
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        errEl.textContent = '';
        submitBtn.disabled = true;

        try {
          // ProductRequestDto/RegisterRequest per current Swagger requires
          // students[] with name/dob/classRoom — collected here inline.
          const res = await api.post(ENDPOINTS.AUTH.REGISTER, {
            email: document.getElementById('pdpRegEmail').value.trim(),
            password: document.getElementById('pdpRegPassword').value,
            students: [{
              name: document.getElementById('pdpRegStudentName').value.trim(),
              dob: document.getElementById('pdpRegStudentDob').value,
              classRoom: document.getElementById('pdpRegStudentClass').value.trim()
            }]
          });
          handleAuthTokens(res);
          await onAuthSuccess();
        } catch (err) {
          errEl.textContent = err.message || 'Registration failed. Please check the fields and try again.';
        } finally {
          submitBtn.disabled = false;
        }
      });
    }
  }

  function handleAuthTokens(res) {
    if (res?.token) {
      document.cookie = `accessToken=${res.token}; path=/; max-age=86400; SameSite=Lax`;
      if (res.refreshToken) {
        document.cookie = `refreshToken=${res.refreshToken}; path=/; max-age=604800; SameSite=Lax`;
        localStorage.setItem('refreshToken', res.refreshToken);
      }
      if (res.role) {
        document.cookie = `userRole=${res.role}; path=/; max-age=86400; SameSite=Lax`;
        localStorage.setItem('userRole', res.role);
      }
      localStorage.setItem('accessToken', res.token);
    }
  }

  function openAuthModal() {
    const overlay = document.getElementById('pdpAuthOverlay');
    if (!overlay) return;
    // Always reset to the Log In tab when opening fresh.
    document.querySelectorAll('.pdp-auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.pdp-auth-panel').forEach(p => p.classList.remove('active'));
    const loginTab = document.querySelector('.pdp-auth-tab[data-authtab="login"]');
    const loginPanel = document.querySelector('.pdp-auth-panel[data-authpanel="login"]');
    if (loginTab) loginTab.classList.add('active');
    if (loginPanel) loginPanel.classList.add('active');

    document.getElementById('pdpLoginError').textContent = '';
    document.getElementById('pdpRegError').textContent = '';

    overlay.classList.add('show');
  }

  function closeAuthModal() {
    const overlay = document.getElementById('pdpAuthOverlay');
    if (overlay) overlay.classList.remove('show');
  }

  // After a successful login/register: refresh auth + student state,
  // close the modal, stay on the exact same product page (no reload,
  // no redirect).
  async function onAuthSuccess() {
    isLoggedIn = true;
    try {
      userStudents = await api.get(ENDPOINTS.STUDENTS, {}, { silent401: true }) || [];
    } catch (err) {
      userStudents = [];
    }

    // Trigger premium success overlay pill
    showSuccessOverlayPill("Login Successful!");

    setTimeout(() => {
      renderProduct(currentProduct);
      closeAuthModal();
    }, 2000);
  }

  function showSuccessOverlayPill(msg) {
    if (!document.getElementById('success-popup-styles')) {
      const style = document.createElement('style');
      style.id = 'success-popup-styles';
      style.innerHTML = `
        .success-pill-overlay {
          position: fixed;
          top: 0; left: 0; width: 100vw; height: 100vh;
          background: rgba(15, 10, 25, 0.4);
          backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center;
          z-index: 20000; opacity: 0; transition: opacity 0.4s ease;
        }
        .success-pill-overlay.show { opacity: 1; }
        .success-pill-card {
          background: rgba(255, 255, 255, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 20px; padding: 2rem 2.5rem;
          box-shadow: 0 25px 50px -12px rgba(76, 29, 149, 0.25);
          text-align: center; max-width: 400px; width: 90%;
          transform: translateY(30px) scale(0.95);
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        .success-pill-overlay.show .success-pill-card { transform: translateY(0) scale(1); }
        .success-pill-icon {
          width: 64px; height: 64px;
          background: linear-gradient(135deg, #10b981, #059669);
          color: white; font-size: 28px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: 0 10px 20px -5px rgba(16, 185, 129, 0.4);
          position: relative;
        }
        .success-pill-icon::after {
          content: ''; position: absolute; inset: -6px;
          border: 2px solid #10b981; border-radius: 50%;
          opacity: 0; animation: success-pulse 1.8s infinite;
        }
        @keyframes success-pulse {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.3); opacity: 0; }
        }
        .success-pill-title { color: #1e1b4b; font-weight: 800; font-size: 1.5rem; margin-bottom: 0.5rem; }
        .success-pill-sub { color: #6b7280; font-size: 0.95rem; margin-bottom: 1.5rem; }
        .success-pill-loader { height: 4px; width: 120px; background: #e5e7eb; border-radius: 2px; margin: 0 auto; overflow: hidden; }
        .success-pill-bar { height: 100%; background: linear-gradient(to right, #7c3aed, #db2777); width: 0%; border-radius: 2px; transition: width 1.8s linear; }
      `;
      document.head.appendChild(style);
    }

    const overlay = document.createElement('div');
    overlay.className = 'success-pill-overlay';
    overlay.innerHTML = `
      <div class="success-pill-card">
        <div class="success-pill-icon">
          <i class="fa-solid fa-check"></i>
        </div>
        <div class="success-pill-title">${msg}</div>
        <div class="success-pill-sub">Signing you in and updating product options…</div>
        <div class="success-pill-loader">
          <div class="success-pill-bar"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    setTimeout(() => {
      overlay.classList.add('show');
      const bar = overlay.querySelector('.success-pill-bar');
      if (bar) bar.style.width = '100%';
    }, 50);

    setTimeout(() => {
      overlay.classList.remove('show');
      setTimeout(() => overlay.remove(), 400);
    }, 1900);
  }

  // ── Hero ──
  function renderHero(product) {
    document.title = (product.name || 'Product Details') + ' — Chess NYC';

    const pillText = product.subCategoryName || product.categoryName || 'Program';
    const pillTextEl = document.getElementById('pdpHeroPillText');
    if (pillTextEl) pillTextEl.textContent = pillText;

    const titleEl = document.getElementById('pdpHeroTitle');
    if (titleEl) titleEl.textContent = product.name || 'Program Details';

    const shortEl = document.getElementById('pdpHeroShort');
    if (shortEl) shortEl.textContent = product.shortDescription || '';

    const hero = document.getElementById('pdpHero');
    const imgUrl = product.imageUrl;
    if (hero) hero.style.backgroundImage = `url('${imgUrl}')`;
  }

  // ── Main render: carousel + form ──
  function renderProduct(product) {
    const wrapper = document.getElementById('productDetailWrapper');
    if (!wrapper) return;

    const imgUrl = product.imageUrl || '/assets/images/product/chess-deals-hero.jpg';
    carouselImages = (product.galleryImages && product.galleryImages.length > 0)
      ? product.galleryImages
      : [imgUrl];
    carouselIndex = 0;

    wrapper.innerHTML = `
      <div class="col-12 col-lg-5">
        ${renderCarouselHtml(product)}
      </div>

      <div class="col-12 col-lg-7">
        <div class="pdp-panel">
          <form id="pdpForm">
            <div id="pdpDynamicFields"></div>
            <div id="pdpAddonFields"></div>
            <div id="pdpStudentField"></div>

            <div class="pdp-totals">
              <div class="pdp-totals-row">
                <span>Options amount</span>
                <span id="pdpOptionsAmt">$0.00</span>
              </div>
              <div class="pdp-totals-row">
                <span>Final total</span>
                <span id="pdpFinalAmt">${fmt(product.price)}</span>
              </div>
            </div>

            <div class="pdp-action-row">
              ${isLoggedIn ? `
                <div class="pdp-qty">
                  <button type="button" class="pdp-qty-btn" id="pdpQtyMinus" aria-label="Decrease quantity">−</button>
                  <input type="number" class="pdp-qty-input" id="pdpQtyInput" value="1" min="1" aria-label="Quantity" />
                  <button type="button" class="pdp-qty-btn" id="pdpQtyPlus" aria-label="Increase quantity">+</button>
                </div>
                <button type="submit" class="pdp-register-btn" id="pdpAddToCartBtn">
                  Add to Cart <i class="fa-solid fa-cart-plus"></i>
                </button>
              ` : `
                <button type="button" class="pdp-register-btn w-100" id="pdpLoginTriggerBtn" style="background: linear-gradient(90deg, var(--purple) 0%, #9b2fbd 100%);">
                  Join / Sign In <i class="fa-solid fa-right-to-bracket ms-2"></i>
                </button>
              `}
            </div>

            <p class="pdp-secure-note"><i class="fa-solid fa-lock"></i> Secure checkout</p>
          </form>
        </div>
      </div>`;

    bindCarousel();
    renderDynamicFields(product);
    bindAttributeDependencies();
    bindDateRestrictions();
    renderAddonFields();
    renderStudentField();

    const triggerBtn = document.getElementById('pdpLoginTriggerBtn');
    if (triggerBtn) {
      triggerBtn.addEventListener('click', openAuthModal);
    }
  }

  // ── Carousel markup ──
  // Pure autoplay: no arrows, no dots, no count badge — just the slides.
  function renderCarouselHtml() {
    const slidesHtml = carouselImages.map((src, i) => `
      <img src="${escHtml(src)}" alt="" class="pdp-carousel-slide" data-index="${i}"
        onerror="this.src='/assets/images/product/chess-deals-hero.jpg'" />`).join('');

    return `
      <div class="pdp-carousel" id="pdpCarousel">
        <div class="pdp-carousel-track" id="pdpCarouselTrack">${slidesHtml}</div>
      </div>`;
  }

  function goToSlide(index) {
    const track = document.getElementById('pdpCarouselTrack');
    if (!track || carouselImages.length === 0) return;

    carouselIndex = ((index % carouselImages.length) + carouselImages.length) % carouselImages.length;
    track.style.transform = `translateX(-${carouselIndex * 100}%)`;
  }

  function startCarouselAutoplay() {
    stopCarouselAutoplay();
    if (carouselImages.length <= 1) return;
    carouselTimer = setInterval(() => goToSlide(carouselIndex + 1), CAROUSEL_INTERVAL_MS);
  }

  function stopCarouselAutoplay() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  function bindCarousel() {
    const carousel = document.getElementById('pdpCarousel');
    if (!carousel || carouselImages.length <= 1) return;

    carousel.addEventListener('mouseenter', stopCarouselAutoplay);
    carousel.addEventListener('mouseleave', startCarouselAutoplay);

    startCarouselAutoplay();
  }

  // ── Program Details tab (redesigned) ──
  function renderFullDescription(product) {
    const bodyEl = document.getElementById('pdpFullDescription');
    if (!bodyEl) return;

    const category = product.categoryName || '';
    const subCategory = product.subCategoryName || '';
    const name = product.name || 'Program Details';
    const shortDesc = product.shortDescription || '';
    const longDesc = product.description
      ? product.description
      : '<p class="pdp-empty-note">No additional details for this program yet.</p>';

    let metaHtml = '';
    if (category || subCategory) {
      metaHtml = `<div class="pdp-details-meta">`;
      if (category) metaHtml += `<span class="cat-pill"><i class="fa-solid fa-layer-group"></i> ${escHtml(category)}</span>`;
      if (category && subCategory) metaHtml += `<span class="sep">/</span>`;
      if (subCategory) metaHtml += `<span class="subcat-pill">${escHtml(subCategory)}</span>`;
      metaHtml += `</div>`;
    }

    const shortDescHtml = shortDesc
      ? `<p class="pdp-details-short">${escHtml(shortDesc)}</p>`
      : '';

    bodyEl.innerHTML = `
      ${metaHtml}
      <h2 class="pdp-details-name">${escHtml(name)}</h2>
      ${shortDescHtml}
      <hr class="pdp-details-divider" />
      <div class="pdp-details-long">${longDesc}</div>
    `;
  }

  // ── Attribute fields (student select rendered separately) ──
  function renderDynamicFields(product) {
    const container = document.getElementById('pdpDynamicFields');
    if (!container) return;

    let html = '';

    if (product.attributes && product.attributes.length > 0) {
      const sortedAttrs = [...product.attributes].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      sortedAttrs.forEach(attr => {
        const def = allAttributeDefinitions.find(d => String(d.id) === String(attr.attributeDefinitionId));
        let matchingOpts = [];
        if (attr.allowedOptions && attr.allowedOptions.length > 0) {
            matchingOpts = attr.allowedOptions.filter(o => o.active);
        } else {
            matchingOpts = allAttributeOptions.filter(o => String(o.attributeDefinitionId) === String(attr.attributeDefinitionId) && o.active);
        }
        html += renderAttributeFieldHtml(attr, def, matchingOpts);
      });
    }

    container.innerHTML = html;
  }

  function renderAttributeFieldHtml(attr, def, matchingOpts) {
    const reqStar = '';
    const requiredAttr = '';
    const defId = attr.attributeDefinitionId;
    const labelText = escHtml(attr.attributeDefinitionName || (def && def.name) || 'Field');

    let inputHtml = '';
    const type = (def ? def.fieldType : 'TEXT').toUpperCase();

    // LABEL-type attributes: display-only, redesigned as a bold highlighted
    // note. This shows the LABEL field's own written content (its
    // description/default value from the attribute definition) — not any
    // selectable option values, since a LABEL has none.
    if (type === 'LABEL') {
      const valText = escHtml(
        (def && (def.description || def.defaultValue)) ||
        attr.attributeDefinitionName ||
        ''
      );
      return `
        <div class="pdp-field-note">
          <i class="fa-solid fa-circle-info"></i> <strong>${valText}</strong>
        </div>`;
    } else if (matchingOpts && matchingOpts.length > 0) {
      inputHtml = `<select class="form-select prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr}>
        <option value="0" data-price="0" data-address="">-- Select --</option>`;
      matchingOpts.forEach(o => {
        const priceText = o.priceDelta ? ` – ${fmt(o.priceDelta)}` : '';
        inputHtml += `<option value="${escHtml(o.label)}" data-price="${o.priceDelta || 0}" data-opt-id="${o.id}" data-address="${escHtml(o.address || '')}">${escHtml(o.label)}${priceText}</option>`;
      });
      inputHtml += `</select><div class="pdp-option-address text-muted small mt-1 d-none" style="font-weight: 500;"></div>`;
    } else if (type === 'TEXTAREA') {
      inputHtml = `<textarea class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter details..."></textarea>`;
    } else if (type === 'NUMBER') {
      inputHtml = `<input type="number" class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter number..." />`;
    } else if (type === 'DATE') {
      const valData = def && def.validation ? `data-validation="${escHtml(def.validation)}"` : '';
      inputHtml = `
        <div class="position-relative">
          <input type="date" class="form-control prod-select pe-4" data-type="attribute" data-def-id="${defId}" ${valData} ${requiredAttr} placeholder="Select Date" style="background-color: #fff;" />
          <i class="fa-regular fa-calendar position-absolute" style="right: 14px; top: 50%; transform: translateY(-50%); color: var(--purple); pointer-events: none; font-size: 0.95rem;"></i>
        </div>`;
    } else if (type === 'TIME') {
      inputHtml = `<input type="time" class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} />`;
    } else if (type === 'EMAIL') {
      inputHtml = `<input type="email" class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="name@example.com" />`;
    } else if (type === 'PHONE') {
      inputHtml = `<input type="tel" class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="123-456-7890" />`;
    } else if (type === 'BOOLEAN') {
      inputHtml = `
        <div class="form-check">
          <input type="checkbox" class="form-check-input prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} id="attr_bool_${defId}" />
          <label class="form-check-label" for="attr_bool_${defId}">Yes / Confirm</label>
        </div>`;
    } else {
      inputHtml = `<input type="text" class="form-control prod-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter value..." />`;
    }

    return `
      <div class="pdp-field-group" data-def-id-group="${defId}">
        <div class="pdp-field-label">${labelText} ${reqStar}</div>
        ${inputHtml}
      </div>`;
  }

  // ── Date Restrictions (Flatpickr) ──
  function bindDateRestrictions() {
    const dateInputs = document.querySelectorAll('input[type="date"].prod-select');
    if (dateInputs.length === 0) return;

    const dayNameToNumber = {
      'sunday': 0,
      'monday': 1,
      'tuesday': 2,
      'wednesday': 3,
      'thursday': 4,
      'friday': 5,
      'saturday': 6
    };

    const fpInstances = [];
    dateInputs.forEach(input => {
      // Ensure the input type is text so flatpickr can take over fully on all browsers
      input.type = 'text';
      if (typeof flatpickr !== 'undefined') {
        let config = {
          dateFormat: "Y-m-d",
          allowInput: false,
          disableMobile: true
        };
        const valStr = input.getAttribute('data-validation');
        if (valStr) {
          try {
            const rules = JSON.parse(valStr);
            if (rules.minDate) {
              config.minDate = rules.minDate === 'today' ? 'today' : (rules.minDate.startsWith('+') ? new Date(Date.now() + parseInt(rules.minDate.replace('+', '').replace('d', '')) * 86400000) : rules.minDate);
            }
            if (rules.maxDate) {
              config.maxDate = rules.maxDate.startsWith('+') ? new Date(Date.now() + parseInt(rules.maxDate.replace('+', '').replace('d', '')) * 86400000) : rules.maxDate;
            }
            if (rules.allowedWeekdays || rules.blockedDates || rules.allowedDates) {
              config.disable = [
                function(date) {
                  if (rules.allowedWeekdays) {
                    const wdMap = {0:'SUNDAY', 1:'MONDAY', 2:'TUESDAY', 3:'WEDNESDAY', 4:'THURSDAY', 5:'FRIDAY', 6:'SATURDAY'};
                    if (!rules.allowedWeekdays.includes(wdMap[date.getDay()])) return true;
                  }
                  const ds = date.toISOString().split('T')[0];
                  if (rules.blockedDates && rules.blockedDates.includes(ds)) return true;
                  if (rules.allowedDates && rules.allowedDates.length > 0 && !rules.allowedDates.includes(ds)) return true;
                  return false;
                }
              ];
            }
          } catch(e) { console.error('Date validation parse error', e); }
        }
        
        const fp = flatpickr(input, config);
        fpInstances.push({ fp: fp, baseConfig: config, input: input });
      }
    });

    if (fpInstances.length === 0) return;

    const selects = document.querySelectorAll('select.prod-select');

    function updateRestrictions() {
      const allowedDays = new Set();

      selects.forEach(sel => {
        const val = sel.value.toLowerCase().trim();
        for (const [dayName, dayNum] of Object.entries(dayNameToNumber)) {
          if (val.includes(dayName)) {
            allowedDays.add(dayNum);
          }
        }
      });

      fpInstances.forEach(item => {
        const fp = item.fp;
        const baseConfig = item.baseConfig;
        
        let newDisable = [];
        if (baseConfig.disable) {
          newDisable = [...baseConfig.disable];
        }
        
        newDisable.push(function (date) {
          if (allowedDays.size === 0) return false; // allow all if no day selected
          return !allowedDays.has(date.getDay());
        });
        
        fp.set('disable', newDisable);

        // If current date is now disabled, clear it
        if (fp.selectedDates.length > 0) {
          const sd = fp.selectedDates[0];
          let disabled = false;
          newDisable.forEach(fn => { if (fn(sd)) disabled = true; });
          if (disabled) {
            fp.clear();
          }
        }
      });
    }

    selects.forEach(sel => {
      sel.addEventListener('change', updateRestrictions);
    });

    // Initial update
    updateRestrictions();
  }

  // ── Attribute option dependencies (School -> Day, etc.) ──
  // Rule shape assumed from backend: { parentAttributeDefinitionId, parentOptionId,
  //   childAttributeDefinitionId, childOptionId, displayOrder, active }
  function bindAttributeDependencies() {
    if (!allDependencies || allDependencies.length === 0) {
      // Even if no dependencies, still bind address updates
      const selects = document.querySelectorAll('#pdpDynamicFields select[data-type="attribute"]');
      selects.forEach(sel => {
        sel.addEventListener('change', () => updateAddressDisplay(sel));
        updateAddressDisplay(sel);
      });
      return;
    }

    const selects = document.querySelectorAll('#pdpDynamicFields select[data-type="attribute"]');
    selects.forEach(sel => {
      sel.addEventListener('change', () => {
        updateAddressDisplay(sel);
        applyDependencyFilters(sel);
      });
    });

    // Run once on load in case a value is pre-selected (e.g. only one option)
    selects.forEach(sel => {
      updateAddressDisplay(sel);
      applyDependencyFilters(sel, /*silent*/ true);
    });
  }

  function updateAddressDisplay(selectEl) {
    const selectedOption = selectEl.options[selectEl.selectedIndex];
    const address = selectedOption ? selectedOption.dataset.address : '';
    const group = selectEl.closest('.pdp-field-group');
    if (!group) return;
    const addressDiv = group.querySelector('.pdp-option-address');
    if (addressDiv) {
      if (address) {
        addressDiv.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${escHtml(address)}`;
        addressDiv.classList.remove('d-none');
      } else {
        addressDiv.innerHTML = '';
        addressDiv.classList.add('d-none');
      }
    }
  }

  function applyDependencyFilters(changedSelect, silent) {
    const parentDefId = changedSelect.dataset.defId;

    // does this field act as a parent for any rule?
    const relevantRules = allDependencies.filter(d =>
      String(d.parentAttributeDefinitionId) === String(parentDefId) && d.active !== false
    );
    if (relevantRules.length === 0) return;

    const selectedOption = changedSelect.options[changedSelect.selectedIndex];
    const parentOptionId = selectedOption ? selectedOption.dataset.optId : null;

    // group affected rules by which child attribute definition they target
    const childDefIds = [...new Set(relevantRules.map(r => String(r.childAttributeDefinitionId)))];

    childDefIds.forEach(childDefId => {
      const childSelect = document.querySelector(`#pdpDynamicFields select[data-def-id="${childDefId}"]`);
      if (!childSelect) return;

      const allowedChildOptionIds = relevantRules
        .filter(r => String(r.childAttributeDefinitionId) === String(childDefId) && String(r.parentOptionId) === String(parentOptionId))
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
        .map(r => String(r.childOptionId));

      const allChildOpts = allAttributeOptions.filter(o =>
        String(o.attributeDefinitionId) === String(childDefId) && o.active
      );

      // If no parent option is selected yet, or no rule matches it, show
      // nothing selectable but the placeholder — forces the user to pick
      // the parent first. Change this to `allChildOpts` if you'd rather
      // default to showing everything when unfiltered.
      const optionsToShow = (parentOptionId && parentOptionId !== '0')
        ? allChildOpts.filter(o => allowedChildOptionIds.includes(String(o.id)))
        : [];

      const placeholder = `<option value="0" data-price="0" data-address="">-- Select --</option>`;
      childSelect.innerHTML = placeholder + optionsToShow.map(o => {
        const priceText = o.priceDelta ? ` – ${fmt(o.priceDelta)}` : '';
        return `<option value="${escHtml(o.label)}" data-price="${o.priceDelta || 0}" data-opt-id="${o.id}" data-address="${escHtml(o.address || '')}">${escHtml(o.label)}${priceText}</option>`;
      }).join('');

      // Refresh the address display for the child select since its options changed
      updateAddressDisplay(childSelect);

      if (!silent && typeof bindTotals._recalc === 'function') bindTotals._recalc();
    });
  }

  // ── Add-ons ──
  function renderAddonFields() {
    const container = document.getElementById('pdpAddonFields');
    if (!container || allAddons.length === 0) return;

    let html = `<div class="pdp-addons-group">
      <span class="pdp-addons-label"><i class="fa-solid fa-circle-plus"></i> Optional Add-Ons</span>`;

    allAddons.forEach(addon => {
      const options = allAddonOptions.filter(o => String(o.addonId) === String(addon.id));
      const reqStar = '';

      if ((addon.type === 'RADIO' || addon.type === 'SELECT') && options.length > 0) {
        html += `
          <div class="pdp-field-group">
            <div class="pdp-field-label">${escHtml(addon.name)} ${reqStar}</div>
            <select class="form-select prod-addon-select" data-addon-id="${addon.id}">
              <option value="" data-price="0">No, Thank You</option>
              ${options.map(o => `<option value="${o.id}" data-price="${o.price || 0}">${escHtml(o.label)} – ${fmt(o.price)}</option>`).join('')}
            </select>
          </div>`;
      } else if (addon.type === 'TEXT') {
        html += `
          <div class="pdp-field-group">
            <div class="pdp-field-label">${escHtml(addon.name)} ${reqStar}</div>
            <input type="text" class="form-control prod-addon-text" data-addon-id="${addon.id}" placeholder="Enter value..." />
          </div>`;
      } else if (options.length > 0) {
        html += `<div class="pdp-field-group addon-field" data-addon-id="${addon.id}" data-addon-type="${addon.type}">
          <div class="pdp-field-label">${escHtml(addon.name)} ${reqStar}</div>`;
        options.forEach(opt => {
          html += `
            <div class="form-check mb-2">
              <input class="form-check-input prod-addon-input" type="checkbox" value="${opt.id}" data-price="${opt.price || 0}">
              <label class="form-check-label">${escHtml(opt.label)} – ${fmt(opt.price)}</label>
            </div>`;
        });
        html += `</div>`;
      }
    });

    html += `</div>`;
    container.innerHTML = html;
  }

  // ── Select Student — rendered last, just above Add to Cart, ONLY for
  //     logged-in visitors. Anonymous visitors get an empty container. ──
  function renderStudentField() {
    const container = document.getElementById('pdpStudentField');
    if (!container) return;

    if (!isLoggedIn) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <div class="pdp-student-group">
        <div class="pdp-field-label"><i class="fa-solid fa-user-graduate"></i> Select Student <span class="req">*</span></div>
        <select class="form-select prod-student-select" required>
          <option value="" disabled selected>-- Choose Student --</option>
          ${userStudents.length === 0 ? '<option value="" disabled>(No students found — add one in Dashboard)</option>' : ''}
          ${userStudents.map(s => `<option value="${s.id}">${escHtml(s.name)}</option>`).join('')}
        </select>
      </div>`;
  }

  // ── Live totals ──
  function bindTotals() {
    const optionsEl = document.getElementById('pdpOptionsAmt');
    const finalEl = document.getElementById('pdpFinalAmt');
    const heroPriceEl = document.getElementById('pdpHeroPrice');
    if (!finalEl) return;

    function recalc() {
      let optionsTotal = 0;

      document.querySelectorAll('.prod-select').forEach(input => {
        if (input.tagName === 'SELECT') {
          const selected = input.options[input.selectedIndex];
          if (selected && selected.dataset.price) optionsTotal += parseFloat(selected.dataset.price) || 0;
        }
      });

      document.querySelectorAll('.prod-addon-select').forEach(sel => {
        const selected = sel.options[sel.selectedIndex];
        if (selected && selected.dataset.price) optionsTotal += parseFloat(selected.dataset.price) || 0;
      });

      document.querySelectorAll('.prod-addon-input').forEach(input => {
        if (input.type === 'checkbox' && input.checked) {
          optionsTotal += parseFloat(input.dataset.price || 0);
        } else if (input.type === 'number') {
          optionsTotal += (parseInt(input.value) || 0) * parseFloat(input.dataset.price || 0);
        }
      });

      const qty = Math.max(1, parseInt(document.getElementById('pdpQtyInput')?.value) || 1);
      const basePrice = currentProduct.price || 0;
      const final = (basePrice + optionsTotal) * qty;

      optionsEl.textContent = fmt(optionsTotal);
      finalEl.textContent = fmt(final);
      if (heroPriceEl) heroPriceEl.textContent = fmt(final);
    }

    document.querySelectorAll('.prod-select, .prod-addon-select, .prod-addon-input').forEach(el => {
      el.addEventListener('change', recalc);
      el.addEventListener('input', recalc);
    });

    bindTotals._recalc = recalc;
    recalc();
  }

  function bindQtyStepper() {
    const qtyInput = document.getElementById('pdpQtyInput');
    const minus = document.getElementById('pdpQtyMinus');
    const plus = document.getElementById('pdpQtyPlus');
    if (!qtyInput) return;

    const recalc = () => bindTotals._recalc && bindTotals._recalc();

    qtyInput.addEventListener('input', recalc);
    minus.addEventListener('click', () => {
      const v = parseInt(qtyInput.value) || 1;
      if (v > 1) { qtyInput.value = v - 1; recalc(); }
    });
    plus.addEventListener('click', () => {
      qtyInput.value = (parseInt(qtyInput.value) || 1) + 1;
      recalc();
    });
  }

  // ── Add to Cart ──
  function bindAddToCart() {
    const form = document.getElementById('pdpForm');
    const btn = document.getElementById('pdpAddToCartBtn');
    if (!form || !btn) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Gate on login BEFORE any field validation — anonymous visitors
      // get the inline auth modal instead of a "complete required
      // options" error (which would otherwise fire first since they
      // have no student to select).
      if (!isLoggedIn) {
        openAuthModal();
        return;
      }

      const studentSelect = document.querySelector('.prod-student-select');
      const selects = document.querySelectorAll('.prod-select');
      let allValid = true;

      if (studentSelect && !studentSelect.value) {
        studentSelect.style.borderColor = 'red';
        allValid = false;
      } else if (studentSelect) {
        studentSelect.style.borderColor = '';
      }

      selects.forEach(sel => {
        let isFilled = false;
        if (sel.type === 'checkbox') isFilled = sel.checked;
        else isFilled = !!sel.value && sel.value !== '0';

        if (sel.required && !isFilled) {
          sel.style.borderColor = 'red';
          allValid = false;
        } else {
          sel.style.borderColor = '';
        }
      });

      document.querySelectorAll('.prod-addon-select[required]').forEach(sel => {
        if (!sel.value) { sel.style.borderColor = 'red'; allValid = false; }
        else sel.style.borderColor = '';
      });

      if (!allValid) {
        alert('Please complete all required options.');
        return;
      }

      btn.disabled = true;
      const originalHtml = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Adding…';

      try {
        const dynamicFields = [];
        selects.forEach(sel => {
          let val = sel.type === 'checkbox' ? (sel.checked ? 'true' : 'false') : sel.value;
          const isFilled = sel.type === 'checkbox' ? sel.checked : (!!val && val !== '0');
          if (isFilled) {
            dynamicFields.push({
              attributeDefinitionId: parseInt(sel.dataset.defId),
              attributeName: sel.closest('.pdp-field-group')?.querySelector('.pdp-field-label')?.textContent?.replace('*', '').trim(),
              selectedValue: val
            });
          }
        });

        const addons = [];

        document.querySelectorAll('.prod-addon-select').forEach(sel => {
          if (sel.value) addons.push({ addonId: parseInt(sel.value), quantity: 1 });
        });

        document.querySelectorAll('.addon-field').forEach(field => {
          field.querySelectorAll('.prod-addon-input[type="checkbox"]:checked').forEach(inp => {
            addons.push({ addonId: parseInt(inp.value), quantity: 1 });
          });
          const numInput = field.querySelector('.prod-addon-input[type="number"]');
          if (numInput && parseInt(numInput.value) > 0) {
            const optId = parseInt(numInput.dataset.optId);
            if (!isNaN(optId)) addons.push({ addonId: optId, quantity: parseInt(numInput.value) });
          }
        });

        const qty = Math.max(1, parseInt(document.getElementById('pdpQtyInput').value) || 1);

        const payload = {
          productId: currentProduct.id,
          studentId: studentSelect ? parseInt(studentSelect.value) : null,
          quantity: qty,
          dynamicFields: dynamicFields,
          addons: addons
        };

        await api.post(ENDPOINTS.CART_ITEMS, payload);

        btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Added ✓';
        btn.classList.add('btn-added');
        window.dispatchEvent(new Event('cartUpdated'));

        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.classList.remove('btn-added');
          btn.disabled = false;
        }, 2000);

      } catch (err) {
        console.error('Add to cart failed:', err);
        btn.innerHTML = '<i class="fa-solid fa-exclamation-triangle"></i> Failed';
        setTimeout(() => {
          btn.innerHTML = originalHtml;
          btn.disabled = false;
        }, 2000);

        // Safety net: if the session expired between page load and this
        // click (401 now, even though isLoggedIn was true), show the
        // same inline modal rather than an alert/redirect.
        if (err.status === 401) {
          isLoggedIn = false;
          renderStudentField();
          openAuthModal();
        } else {
          alert(err.message || 'Error adding to cart.');
        }
      }
    });
  }

})();