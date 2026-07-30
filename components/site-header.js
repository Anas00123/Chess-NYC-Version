class SiteHeader extends HTMLElement {
  async connectedCallback() {


    this.innerHTML = `
      <header id="masthead">
        <div class="header-inner container-fluid px-4">

          <!-- Logo -->
          <div class="header-logo">
            <a href="/index.html" class="d-flex align-items-center text-decoration-none">
              <img src="/assets/images/shared/header-logo.png" alt="Chess NYC">
            </a>
          </div>

          <!-- Nav -->
          <nav class="header-nav" id="headerNav">

            <div class="header-nav-logo">
              <a href="/index.html">
                <img src="/assets/images/shared/header-logo.png" alt="Chess NYC">
              </a>
            </div>

            <ul class="nav-menu list-unstyled mb-0" id="mainNavMenu">

              <!-- Dynamic Categories Inserted Here -->

              <li class="menu-item-has-children position-relative" data-static-cat="meets">
                <a href="#">Meets <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li class="menu-item-has-children position-relative">
                    <a href="#">Play N' Go Select – Scholastic <i class="fas fa-caret-down"></i></a>
                    <ul class="sub-menu">
                      <li><a href="/chessplayngo/events.html">Events</a></li>
                      <li><a href="/chessplayngo/exclusivedeals.html">Exclusive Deals</a></li>
                    </ul>
                  </li>
                  <li><a href="/chessplayngo/chessplayngo.html">Play N' Go Online Chess</a></li>
                  <li><a href="/coaches-corner.html">Coaches Corner</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative" data-static-cat="camps">
                <a href="#">Camps Play N' Go <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu" id="header-camps-submenu">
                  <li><a href="/camps/about-camps.html">About Camps</a></li>
                </ul>
              </li>

              <li class="menu-item-has-children position-relative">
                <a href="/about/about-us.html">About Us <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  <li><a href="/about/about-us.html">About Us</a></li>
                  <li><a href="/about/special-event.html">Special Events</a></li>
                  <li><a href="/about/donate.html">Donate Now</a></li>
                  <li><a href="/about/videos.html">Videos</a></li>
                </ul>
              </li>

      <li id="myAccountLi"><a href="/my-account.html" id="myAccountLink">My Account</a></li>
      <li id="logoutLi" style="display:none;"><a href="#" id="logoutBtn">Logout</a></li>
  </ul>

  <a href="/contact-us.html" class="header-cta header-cta--sidebar">
    Contact Us <i class="fas fa-arrow-right"></i>
  </a>

</nav>

       <!-- CTA + Burger -->
<div class="header-right d-flex align-items-center">
  <!-- Cart Icon -->
  <div class="header-cart" id="headerCartIcon" style="display: flex; align-items: center; justify-content: center; cursor: pointer; position: relative; margin-right: 15px; width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.1); transition: background 0.2s;">
    <i class="fa-solid fa-cart-shopping" style="font-size: 1.1rem; color: #fff;"></i>
    <span class="cart-badge" id="headerCartBadge">0</span>
  </div>

  <a href="/contact-us.html" class="header-cta header-cta--desktop">
    Contact Us <i class="fas fa-arrow-right"></i>
  </a>
  <div class="burger" id="headerBurger" aria-label="Toggle menu" aria-expanded="false" role="button" tabindex="0">
    <span></span><span></span><span></span>
  </div>
</div>

        </div>

        <!-- Backdrop shown behind the mobile sidebar -->
        <div class="nav-overlay" id="navOverlay"></div>

        <!-- Mini Cart Drawer -->
        <div class="mini-cart-drawer" id="miniCartDrawer">
          <div class="mini-cart-header">
            <h4 class="mb-0">Your Cart</h4>
            <button class="close-cart" id="closeMiniCart"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="mini-cart-body" id="miniCartItems">
            <!-- Items injected here -->
          </div>
          <div class="mini-cart-footer">
            <div class="mini-cart-total d-flex justify-content-between mb-3 fw-bold">
              <span>Total:</span>
              <span id="miniCartTotal">$0.00</span>
            </div>
            <a href="/dashboard/cart.html" class="btn btn-primary w-100" style="background: var(--purple-deep); border: none;">Go to Checkout</a>
          </div>
        </div>
        <div class="cart-overlay" id="cartOverlay"></div>

      </header>
    `;

    const burger = this.querySelector('#headerBurger');
    const nav = this.querySelector('#headerNav');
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

    // ── Mobile Accordion Menu Toggle via event delegation ──
    this.querySelector('#mainNavMenu').addEventListener('click', e => {
      const link = e.target.closest('.menu-item-has-children > a');
      if (link && window.innerWidth <= 1199) {
        e.preventDefault();
        const parentLi = link.parentElement;
        const isOpen = parentLi.classList.contains('open');
        const siblings = Array.from(parentLi.parentElement.children)
          .filter(el => el !== parentLi && el.classList.contains('menu-item-has-children'));
        siblings.forEach(el => el.classList.remove('open'));
        parentLi.classList.toggle('open', !isOpen);
      }
    });

    // ── Close nav when clicking outside ──
    document.addEventListener('click', e => {
      if (!this.contains(e.target)) {
        closeNav();
      }
    });

    // ── Close mobile nav automatically if resized back to desktop ──
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1199 && nav.classList.contains('open')) {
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

    // ── Mini Cart Logic ──
    const cartIcon = this.querySelector('#headerCartIcon');
    const cartBadge = this.querySelector('#headerCartBadge');
    const miniCartDrawer = this.querySelector('#miniCartDrawer');
    const closeMiniCartBtn = this.querySelector('#closeMiniCart');
    const cartOverlay = this.querySelector('#cartOverlay');
    const miniCartItems = this.querySelector('#miniCartItems');
    const miniCartTotal = this.querySelector('#miniCartTotal');

    const toggleCart = () => {
      miniCartDrawer.classList.toggle('open');
      cartOverlay.classList.toggle('open');
      document.body.classList.toggle('cart-open-lock');
    };

    cartIcon.addEventListener('click', toggleCart);
    closeMiniCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', toggleCart);

    // ── Auth UI Initialization ──
    const initAuthUI = () => {
      const myAccountLink = this.querySelector('#myAccountLink');
      const logoutLi = this.querySelector('#logoutLi');
      const logoutBtn = this.querySelector('#logoutBtn');

      const getCookieVal = (name) => {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(';').shift();
        return null;
      };

      const token = getCookieVal("accessToken") || localStorage.getItem("accessToken");

      if (token) {
        let role = getCookieVal("userRole") || localStorage.getItem("userRole");
        if (!role) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            role = payload.role || payload.roles || (payload.authorities && payload.authorities[0]) || payload.scope || "USER";
            if (Array.isArray(role)) role = role[0];
          } catch (e) {
            role = "USER";
          }
        }

        const isAdmin = role && String(role).toUpperCase() === 'ADMIN';

        if (myAccountLink) {
          myAccountLink.href = isAdmin ? "/admin/index.html" : "/dashboard/dashboard.html";
          myAccountLink.textContent = isAdmin ? "Admin Dashboard" : "Dashboard";
        }

        if (logoutLi) logoutLi.style.display = 'block';

        if (logoutBtn && !logoutBtn.dataset.listenerAttached) {
          logoutBtn.dataset.listenerAttached = 'true';
          logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            if (typeof window.adminLogout === 'function') {
              await window.adminLogout();
            } else {
              try {
                let rToken = getCookieVal('refreshToken');
                if (typeof api !== 'undefined' && typeof ENDPOINTS !== 'undefined') {
                  await api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken: rToken }, { silent401: true });
                }
              } catch (err) {
                // Ignore
              }
              document.cookie = "accessToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
              document.cookie = "refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
              document.cookie = "userRole=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
              localStorage.removeItem("accessToken");
              localStorage.removeItem("refreshToken");
              localStorage.removeItem("userRole");
              if (window.location.pathname === "/index.html" || window.location.pathname === "/") {
                window.location.reload();
              } else {
                window.location.href = "/index.html";
              }
            }
          });
        }
      }
    };

    // Run Auth UI immediately
    initAuthUI();

    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    };

    const ensureDependencies = async () => {
      if (typeof ENDPOINTS === 'undefined') {
        await loadScript('/assets/js/config.js?v=' + Date.now());
      }
      if (typeof api === 'undefined') {
        await loadScript('/assets/js/api.js?v=' + Date.now());
      }
    };

    const initCart = async () => {
      try {
        await ensureDependencies();
      } catch (e) {
        console.error('Could not load cart dependencies', e);
        return;
      }

      const token = localStorage.getItem("accessToken") || (document.cookie.includes("accessToken="));
      if (!token) {
        miniCartItems.innerHTML = '<div class="text-center py-4 text-muted">Please <a href="/my-account.html">log in</a> to view your cart.</div>';
        return;
      }

      try {
        const cart = await api.get(ENDPOINTS.CART, {}, { silent401: true });

        const items = cart.cartItems || [];
        cartBadge.textContent = items.length;

        if (items.length > 0) {
          miniCartItems.innerHTML = items.map(item => {
            let addonsHtml = '';
            if (item.addons && item.addons.length > 0) {
              addonsHtml = item.addons.map(a => `<span style="font-size:0.75rem; background:#f3ecfb; color:var(--purple); padding:2px 6px; border-radius:4px; margin-right:4px;">${escapeHtml(a.addonName)} (x${a.quantity})</span>`).join('');
            }
            return `
            <div class="mini-cart-item d-flex justify-content-between align-items-center py-2 border-bottom">
              <div>
                <strong style="font-size: 0.95rem; color: var(--text);">${escapeHtml(item.productName)}</strong>
                <div style="font-size: 0.8rem; color: var(--text-muted);">Qty: ${item.quantity}</div>
                ${addonsHtml ? `<div class="mt-1">${addonsHtml}</div>` : ''}
              </div>
              <div class="fw-bold" style="color: var(--purple-deep);">$${Number(item.totalPrice || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            </div>
            `;
          }).join('');
        } else {
          miniCartItems.innerHTML = '<div class="text-center py-4 text-muted">Your cart is empty.</div>';
        }

        miniCartTotal.textContent = '$' + Number(cart.cartTotal || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });
      } catch (e) {
        miniCartItems.innerHTML = '<div class="text-center py-4 text-muted">Could not load cart.</div>';
      }
    };

    // Need a tiny helper to escape HTML for product names
    function escapeHtml(str) {
      if (!str) return '';
      return String(str).replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[m]));
    }

    // Defer initialization to avoid blocking render
    const initDynamicMenu = async () => {
      try {
        await ensureDependencies();
      } catch (e) {
        console.error('Could not load menu dependencies', e);
        return;
      }

      try {
        // Use the CATEGORIES_TREE endpoint to fetch mega menu structure filtered by isNavbar
        const categoriesTree = await api.get(ENDPOINTS.CATEGORIES_TREE, { isNavbar: true }).catch(() => []);

        const norm = (s) => (s || '').toLowerCase().trim();

        const staticMenuItems = Array.from(
          this.querySelectorAll('#mainNavMenu > .menu-item-has-children')
        ).filter(li => !li.classList.contains('dynamic-cat-item'));

        const matchedCategoryIds = new Set();

        staticMenuItems.forEach(li => {
          const staticKey = norm(li.dataset.staticCat) ||
            norm(li.querySelector(':scope > a')?.textContent);
          if (!staticKey) return;

          const matchedCat = (categoriesTree || []).find(c => {
            const nSlug = norm(c.slug);
            const nName = norm(c.name || c.categoryName);
            return nSlug === staticKey ||
              nName === staticKey ||
              (nSlug && nSlug.includes(staticKey)) ||
              (nName && nName.includes(staticKey)) ||
              (nSlug && staticKey.includes(nSlug)) ||
              (nName && staticKey.includes(nName));
          });
          if (!matchedCat) return;

          const catId = matchedCat.id || matchedCat.categoryId;
          matchedCategoryIds.add(catId);

          const subMenu = li.querySelector(':scope > ul.sub-menu');
          if (!subMenu) return;

          // Remove previously injected items so re-runs don't duplicate
          subMenu.querySelectorAll('.dynamic-static-item').forEach(item => item.remove());

          const subs = matchedCat.subCategories || [];

          // Products are now pre-filtered by the backend inside the tree
          const directProds = matchedCat.products || [];

          let html = '';

          // Sub-categories become links to their category listing page
          html += subs.map(sub =>
            `<li class="dynamic-static-item"><a href="/product/category.html?categoryId=${sub.id || sub.categoryId}">${escapeHtml(sub.name || sub.categoryName)}</a></li>`
          ).join('');

          // Products become links to their product detail page
          html += directProds.map(prod =>
            `<li class="dynamic-static-item"><a href="/product/product-detail.html?${prod.slug ? 'slug=' + prod.slug : 'id=' + (prod.id || prod.productId)}">${escapeHtml(prod.name || prod.productName)}</a></li>`
          ).join('');

          const nStaticKey = norm(staticKey);
          if (nStaticKey.includes('program') || nStaticKey.includes('school')) {
            html += `<li class="dynamic-static-item"><a href="/programs/school-specific.html">School-Specific Programs</a></li>`;
          }

          if (html) subMenu.insertAdjacentHTML('beforeend', html);
        });

        // Top-level categories that DIDN'T match a static item become brand-new dynamic top-level entries
        const topLevelCats = (categoriesTree || []).filter(c => {
          return !matchedCategoryIds.has(c.id || c.categoryId);
        });

        const getCategoryUrl = (parentSlug, subCat) => `/product/category.html?categoryId=${subCat.id || subCat.categoryId}`;

        let menuHtml = '';
        topLevelCats.forEach(cat => {
          const subs = cat.subCategories || [];
          const catName = cat.name || cat.categoryName;
          const catId = cat.id || cat.categoryId;

          // Products are now pre-filtered by the backend inside the tree
          const directProds = cat.products || [];

          if (subs.length > 0 || directProds.length > 0) {
            const subsHtml = subs.map(sub =>
              `<li><a href="${getCategoryUrl(cat.slug, sub)}">${escapeHtml(sub.name || sub.categoryName)}</a></li>`
            ).join('');

            const prodsHtml = directProds.map(prod =>
              `<li><a href="/product/product-detail.html?${prod.slug ? 'slug=' + prod.slug : 'id=' + (prod.id || prod.productId)}">${escapeHtml(prod.name || prod.productName)}</a></li>`
            ).join('');

            // Append School-Specific Programs link after dynamic products for Programs/School categories
            let schoolSpecificHtml = '';
            const nCat = norm(catName);
            const nCatSlug = norm(cat.slug || '');
            if (nCat.includes('program') || nCat.includes('school') || nCatSlug.includes('program') || nCatSlug.includes('school')) {
              schoolSpecificHtml = `<li><a href="/programs/school-specific.html">School-Specific Programs</a></li>`;
            }

            menuHtml += `
              <li class="menu-item-has-children position-relative dynamic-cat-item">
                <a href="#">${escapeHtml(catName)} <i class="fas fa-caret-down"></i></a>
                <ul class="sub-menu">
                  ${subsHtml}
                  ${prodsHtml}
                  ${schoolSpecificHtml}
                </ul>
              </li>
            `;
          } else {
            menuHtml += `
              <li class="dynamic-cat-item"><a href="/product/category.html?categoryId=${cat.id || cat.categoryId}">${escapeHtml(catName)}</a></li>
            `;
          }
        });

        // Insert at the beginning of mainNavMenu
        const mainNavMenu = this.querySelector('#mainNavMenu');
        if (mainNavMenu) {
          mainNavMenu.querySelectorAll('.dynamic-cat-item').forEach(item => item.remove());
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = menuHtml;
          Array.from(tempDiv.children).reverse().forEach(el => {
            mainNavMenu.insertBefore(el, mainNavMenu.firstChild);
          });
        }
      } catch (err) {
        console.error('Failed to load dynamic categories/products for menu:', err);
      }
    };

    setTimeout(initDynamicMenu, 100);
    setTimeout(initCart, 200);

    // Listen for cart additions from other scripts
    window.addEventListener('cartUpdated', () => {
      initCart();
      // Optionally open the cart drawer to show the user it was added
      if (!miniCartDrawer.classList.contains('open')) {
        toggleCart();
      }
    });
  }
}

customElements.define('site-header', SiteHeader);