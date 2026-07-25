/**
 * Chess NYC — All Products / Programs Page (pgx- redesign)
 *
 * - Loads categories (GET /api/categories) to build filter chips.
 * - Loads products (GET /api/products) with search / categoryId / sort / pagination.
 * - Renders into the .pgx-* card grid. The ENTIRE card is clickable and
 *   opens Quick View (except the explicit "View Program" detail button,
 *   which still navigates straight to product-detail.html).
 * - Quick View no longer shows an image or a "starting price" teaser —
 *   price is only ever used internally for sorting/totals math. Instead
 *   Quick View loads the SAME data the detail page uses (attributes,
 *   attribute options + dependencies, add-ons, login/student state) and
 *   renders the real purchase form right there, so a visitor can
 *   configure options and Add to Cart without leaving the grid.
 * - Quick View still includes a "View Full Program" button that links
 *   to product-detail.html?slug=<slug> for anyone who wants the full
 *   page (gallery, long description, etc).
 */

(function () {
  'use strict';

  const PAGE_SIZE = 12;
  const DETAIL_PAGE = '/product/product-detail.html'; // adjust path if different in your project

  let state = {
    search: '',
    categoryId: null,
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0
  };

  let categories = [];
  let searchDebounceTimer = null;

  // ── Quick View session state (re-fetched fresh every time a card opens) ──
  let qv = {
    product: null,
    isLoggedIn: false,
    userStudents: [],
    allAttributeOptions: [],
    allAttributeDefinitions: [],
    allAddons: [],
    allAddonOptions: [],
    allDependencies: []
  };

  function escHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function fmt(n) {
    return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  document.addEventListener('DOMContentLoaded', init);

  async function init() {
    bindToolbar();
    bindModalShell();
    await loadCategories();
    await loadProducts();
  }

  // ── Categories → filter chips ──
  async function loadCategories() {
    try {
      categories = await api.get(ENDPOINTS.CATEGORIES, {}, { silent401: true }) || [];
    } catch (err) {
      console.warn('Could not load categories:', err);
      categories = [];
    }

    const statCats = document.getElementById('pgxStatCats');
    if (statCats) statCats.textContent = categories.length;

    const chipRow = document.getElementById('pgxChipRow');
    if (!chipRow) return;

    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pgx-chip';
      btn.dataset.cat = String(cat.id);
      btn.textContent = cat.name;
      chipRow.appendChild(btn);
    });

    chipRow.addEventListener('click', (e) => {
      const btn = e.target.closest('.pgx-chip');
      if (!btn) return;
      chipRow.querySelectorAll('.pgx-chip').forEach(b => b.classList.remove('pgx-active'));
      btn.classList.add('pgx-active');
      state.categoryId = btn.dataset.cat === 'all' ? null : btn.dataset.cat;
      state.page = 0;
      loadProducts();
    });
  }

  // ── Toolbar: search + sort ──
  function bindToolbar() {
    const searchInput = document.getElementById('pgxSearch');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          state.search = searchInput.value.trim();
          state.page = 0;
          loadProducts();
        }, 350);
      });
    }

    const sortSelect = document.getElementById('pgxSort');
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        const [sortBy, sortDir] = sortSelect.value.split('-');
        state.sortBy = sortBy;
        state.sortDir = sortDir;
        state.page = 0;
        loadProducts();
      });
    }
  }

  // ── Fetch + render products ──
  async function loadProducts() {
    const grid = document.getElementById('pgxGrid');
    if (!grid) return;

    renderSkeleton(grid);

    try {
      const res = await api.get(ENDPOINTS.PRODUCTS, {
        search: state.search || undefined,
        categoryId: state.categoryId || undefined,
        status: 'ACTIVE',
        page: state.page,
        size: PAGE_SIZE,
        sortBy: state.sortBy,
        sortDir: state.sortDir
      }, { silent401: true });

      const content = (res && res.content) || [];
      const totalElements = (res && res.totalElements) || 0;

      const statTotal = document.getElementById('pgxStatTotal');
      if (statTotal && state.page === 0 && !state.search && !state.categoryId) {
        statTotal.textContent = totalElements;
      }

      const resultsCount = document.getElementById('pgxResultsCount');
      if (resultsCount) resultsCount.textContent = totalElements;

      if (content.length === 0) {
        renderEmptyState(grid);
        renderPagination(null);
        return;
      }

      renderCards(grid, content);
      renderPagination(res);
    } catch (err) {
      console.error('Failed to load products:', err);
      grid.innerHTML = `
        <div class="col-12 pgx-empty">
          <div class="pgx-empty-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>
          <h5>Something went wrong</h5>
          <p>Couldn't load programs right now. Please try again shortly.</p>
        </div>`;
      renderPagination(null);
    }
  }

  function renderSkeleton(grid) {
    let html = '';
    for (let i = 0; i < 6; i++) {
      html += `
        <div class="col-12 col-sm-6 col-lg-4">
          <div class="pgx-skel-card">
            <div class="pgx-skel-img"></div>
            <div class="pgx-skel-line" style="width:50%"></div>
            <div class="pgx-skel-line" style="width:80%"></div>
            <div class="pgx-skel-line" style="width:65%; margin-bottom:1.4rem;"></div>
          </div>
        </div>`;
    }
    grid.innerHTML = html;
  }

  function renderEmptyState(grid) {
    grid.innerHTML = `
      <div class="col-12 pgx-empty">
        <div class="pgx-empty-icon"><i class="fa-solid fa-chess-board"></i></div>
        <h5>No programs found</h5>
        <p>Try a different search term or category.</p>
      </div>`;
  }

  function categoryName(catId, fallback) {
    if (fallback) return fallback;
    const cat = categories.find(c => String(c.id) === String(catId));
    return cat ? cat.name : '';
  }

  function renderCards(grid, products) {
    grid.innerHTML = products.map(p => cardHtml(p)).join('');

    // Whole card opens Quick View. The detail button (and anything
    // tagged pgx-no-card-open) is excluded so it keeps its own behavior.
    grid.querySelectorAll('.pgx-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.pgx-no-card-open')) return;
        openQuickView(card.dataset.slug);
      });
    });
  }

  function cardHtml(p) {
    const img = p.imageUrl || '/assets/images/product/chess-deals-hero.jpg';
    const cat = categoryName(p.categoryId, p.categoryName);
    const detailUrl = `${DETAIL_PAGE}?slug=${encodeURIComponent(p.slug)}`;

    let badge = '';
    if (p.featuredProduct) {
      badge = `<span class="pgx-badge pgx-badge-featured"><i class="fa-solid fa-star"></i> Featured</span>`;
    } else if (p.status === 'OUT_OF_STOCK') {
      badge = `<span class="pgx-badge pgx-badge-soldout">Sold Out</span>`;
    } else if (p.isMembership) {
      badge = `<span class="pgx-badge pgx-badge-membership">Membership</span>`;
    }

    return `
      <div class="col-12 col-sm-6 col-lg-4">
        <div class="pgx-card" data-slug="${escHtml(p.slug)}" role="button" tabindex="0" aria-label="Quick view ${escHtml(p.name)}">
          <div class="pgx-card-img-wrap">
            ${badge}
            <img src="${escHtml(img)}" alt="${escHtml(p.name)}" class="pgx-card-img"
                 onerror="this.src='/assets/images/product/chess-deals-hero.jpg'">
          </div>
          <div class="pgx-card-body">
            ${cat ? `<div class="pgx-card-cat">${escHtml(cat)}</div>` : ''}
            <div class="pgx-card-title">${escHtml(p.name)}</div>
            <p class="pgx-card-desc">${escHtml(p.shortDescription || '')}</p>
            <a href="${detailUrl}" class="pgx-card-btn pgx-no-card-open">
              View Program <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>`;
  }

  // ── Pagination ──
  function renderPagination(res) {
    const wrap = document.getElementById('pgxPagination');
    if (!wrap) return;

    if (!res || res.totalPages <= 1) {
      wrap.innerHTML = '';
      return;
    }

    const current = res.number || 0;
    const total = res.totalPages;
    let html = '';

    html += `<button class="pgx-page-btn" data-page="${current - 1}" ${current === 0 ? 'disabled' : ''}><i class="fa-solid fa-chevron-left"></i></button>`;

    const start = Math.max(0, current - 2);
    const end = Math.min(total - 1, current + 2);
    for (let i = start; i <= end; i++) {
      html += `<button class="pgx-page-btn ${i === current ? 'pgx-active' : ''}" data-page="${i}">${i + 1}</button>`;
    }

    html += `<button class="pgx-page-btn" data-page="${current + 1}" ${current >= total - 1 ? 'disabled' : ''}><i class="fa-solid fa-chevron-right"></i></button>`;

    wrap.innerHTML = html;
    wrap.querySelectorAll('.pgx-page-btn:not([disabled])').forEach(btn => {
      btn.addEventListener('click', () => {
        state.page = parseInt(btn.dataset.page, 10);
        loadProducts();
        const grid = document.getElementById('pgxGrid');
        if (grid) window.scrollTo({ top: grid.offsetTop - 130, behavior: 'smooth' });
      });
    });
  }

  // ═══════════════════════════════════════════════════════════════
  //  QUICK VIEW — full options + add-ons + student + Add to Cart,
  //  same data model as product-detail.js, no image, no price teaser.
  // ═══════════════════════════════════════════════════════════════

  function bindModalShell() {
    const overlay = document.getElementById('pgxModalOverlay');
    if (!overlay) return;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeQuickView();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('pgx-open')) closeQuickView();
    });
  }

  function openModalShell() {
    const overlay = document.getElementById('pgxModalOverlay');
    if (!overlay) return;
    overlay.classList.add('pgx-open');
    document.body.classList.add('pgx-modal-lock');
  }

  function closeQuickView() {
    const overlay = document.getElementById('pgxModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('pgx-open');
    document.body.classList.remove('pgx-modal-lock');
  }

  async function openQuickView(slug) {
    const modal = document.getElementById('pgxModal');
    if (!modal || !slug) return;

    modal.innerHTML = `
      <button type="button" class="pgx-modal-close" id="pgxModalCloseBtn" aria-label="Close">&times;</button>
      <div class="pgx-modal-loading"><i class="fa-solid fa-spinner fa-spin"></i></div>`;
    bindCloseBtn();
    openModalShell();

    try {
      const product = await api.get(ENDPOINTS.PRODUCT_BY_SLUG(slug), {}, { silent401: true });
      if (!product || !product.id) {
        modal.innerHTML = `
          <button type="button" class="pgx-modal-close" id="pgxModalCloseBtn" aria-label="Close">&times;</button>
          <div class="pgx-modal-body"><p class="text-muted text-center py-4">Program not found.</p></div>`;
        bindCloseBtn();
        return;
      }

      const productId = product.id;

      const [meRes, studentsRes, allOptsRes, allDefsRes, addonsRes, addonOptsRes, depsRes] = await Promise.all([
        api.get(ENDPOINTS.USERS_ME, {}, { silent401: true }).catch(() => null),
        api.get(ENDPOINTS.STUDENTS, {}, { silent401: true }).catch(() => []),
        api.get(ENDPOINTS.ATTRIBUTE_OPTIONS, {}, { silent401: true }).catch(() => []),
        api.get(ENDPOINTS.ATTRIBUTE_DEFINITIONS, {}, { silent401: true }).catch(() => []),
        api.get('/api/addons', {}, { silent401: true }).catch(() => []),
        api.get('/api/addon-options', {}, { silent401: true }).catch(() => []),
        api.get('/api/attribute-option-dependencies', {}, { silent401: true }).catch(() => [])
      ]);

      qv.product = product;
      qv.isLoggedIn = !!meRes;
      qv.userStudents = Array.isArray(studentsRes) ? studentsRes : [];
      qv.allAttributeOptions = Array.isArray(allOptsRes) ? allOptsRes : [];
      qv.allAttributeDefinitions = Array.isArray(allDefsRes) ? allDefsRes : [];
      qv.allAddons = (Array.isArray(addonsRes) ? addonsRes : []).filter(a => String(a.productId) === String(productId));
      qv.allAddonOptions = Array.isArray(addonOptsRes) ? addonOptsRes : [];
      qv.allDependencies = Array.isArray(depsRes) ? depsRes : [];

      renderQuickViewForm();
    } catch (err) {
      console.error('Quick view failed:', err);
      modal.innerHTML = `
        <button type="button" class="pgx-modal-close" id="pgxModalCloseBtn" aria-label="Close">&times;</button>
        <div class="pgx-modal-body"><p class="text-muted text-center py-4">Couldn't load this program right now.</p></div>`;
      bindCloseBtn();
    }
  }

  function renderQuickViewForm() {
    const modal = document.getElementById('pgxModal');
    const p = qv.product;
    const cat = categoryName(p.categoryId, p.categoryName);
    const detailUrl = `${DETAIL_PAGE}?slug=${encodeURIComponent(p.slug)}`;

    modal.innerHTML = `
      <button type="button" class="pgx-modal-close" id="pgxModalCloseBtn" aria-label="Close">&times;</button>
      <div class="pgx-modal-scroll">
        <div class="pgx-modal-body">
          ${cat ? `<div class="pgx-modal-eyebrow"><i class="fa-solid fa-layer-group"></i> ${escHtml(cat)}</div>` : ''}
          <div class="pgx-modal-title">${escHtml(p.name)}</div>
          <p class="pgx-modal-desc">${escHtml(p.shortDescription || '')}</p>

          <form id="pgxQvForm">
            <div id="pgxQvDynamicFields"></div>
            <div id="pgxQvAddonFields"></div>
            <div id="pgxQvStudentField"></div>

            <div class="pgx-modal-price-box">
              <span class="pgx-modal-price-label">Total</span>
              <span class="pgx-modal-price-val" id="pgxQvFinalAmt">${fmt(p.price)}</span>
            </div>
          </form>
        </div>
      </div>
      <div class="pgx-modal-footer">
        ${qv.isLoggedIn ? `
          <button type="submit" form="pgxQvForm" class="pgx-modal-cta" id="pgxQvAddToCartBtn">
            Add to Cart <i class="fa-solid fa-cart-plus"></i>
          </button>
        ` : `
          <button type="button" class="pgx-modal-cta" id="pgxQvLoginBtn">
            Join / Sign In to Continue <i class="fa-solid fa-right-to-bracket"></i>
          </button>
        `}
        <a href="${detailUrl}" class="pgx-modal-detail-link">
          View Full Program Details <i class="fa-solid fa-arrow-right"></i>
        </a>
        <p class="pgx-modal-secure"><i class="fa-solid fa-lock"></i> Secure checkout</p>
      </div>`;

    bindCloseBtn();
    renderQvDynamicFields();
    bindQvAttributeDependencies();
    renderQvAddonFields();
    renderQvStudentField();
    bindQvTotals();

    const loginBtn = document.getElementById('pgxQvLoginBtn');
    if (loginBtn) {
      loginBtn.addEventListener('click', () => {
        closeQuickView();
        // Reuse the site's existing sign-in entry point.
        window.location.href = `${detailUrl}#login`;
      });
    }

    bindQvAddToCart();
  }

  function renderQvDynamicFields() {
    const container = document.getElementById('pgxQvDynamicFields');
    if (!container) return;

    const p = qv.product;
    let html = '';

    if (p.attributes && p.attributes.length > 0) {
      const sortedAttrs = [...p.attributes].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      sortedAttrs.forEach(attr => {
        const def = qv.allAttributeDefinitions.find(d => String(d.id) === String(attr.attributeDefinitionId));
        const matchingOpts = qv.allAttributeOptions.filter(o => String(o.attributeDefinitionId) === String(attr.attributeDefinitionId) && o.active);
        html += qvAttributeFieldHtml(attr, def, matchingOpts);
      });
    }

    container.innerHTML = html;
  }

  function qvAttributeFieldHtml(attr, def, matchingOpts) {
    const reqStar = attr.required ? '<span class="req">*</span>' : '';
    const requiredAttr = attr.required ? 'required' : '';
    const defId = attr.attributeDefinitionId;
    const labelText = escHtml(attr.attributeDefinitionName || (def && def.name) || 'Field');
    const type = (def ? def.fieldType : 'TEXT').toUpperCase();

    if (type === 'LABEL') {
      const valText = escHtml((def && (def.description || def.defaultValue)) || attr.attributeDefinitionName || '');
      return `<div class="pgx-field-note"><i class="fa-solid fa-circle-info"></i> <strong>${valText}</strong></div>`;
    }

    let inputHtml = '';
    if (matchingOpts && matchingOpts.length > 0) {
      inputHtml = `<select class="form-select qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr}>
        <option value="0" data-price="0" data-address="">-- Select --</option>`;
      matchingOpts.forEach(o => {
        const priceText = o.priceDelta ? ` – ${fmt(o.priceDelta)}` : '';
        inputHtml += `<option value="${escHtml(o.label)}" data-price="${o.priceDelta || 0}" data-opt-id="${o.id}" data-address="${escHtml(o.address || '')}">${escHtml(o.label)}${priceText}</option>`;
      });
      inputHtml += `</select>`;
    } else if (type === 'TEXTAREA') {
      inputHtml = `<textarea class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter details..."></textarea>`;
    } else if (type === 'NUMBER') {
      inputHtml = `<input type="number" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter number..." />`;
    } else if (type === 'DATE') {
      inputHtml = `<input type="date" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} />`;
    } else if (type === 'TIME') {
      inputHtml = `<input type="time" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} />`;
    } else if (type === 'EMAIL') {
      inputHtml = `<input type="email" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="name@example.com" />`;
    } else if (type === 'PHONE') {
      inputHtml = `<input type="tel" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="123-456-7890" />`;
    } else if (type === 'BOOLEAN') {
      inputHtml = `<div class="form-check">
        <input type="checkbox" class="form-check-input qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} id="qv_bool_${defId}" />
        <label class="form-check-label" for="qv_bool_${defId}">Yes / Confirm</label>
      </div>`;
    } else {
      inputHtml = `<input type="text" class="form-control qv-select" data-type="attribute" data-def-id="${defId}" ${requiredAttr} placeholder="Enter value..." />`;
    }

    return `
      <div class="pgx-field-group" data-def-id-group="${defId}">
        <div class="pgx-field-label">${labelText} ${reqStar}</div>
        ${inputHtml}
      </div>`;
  }

  function bindQvAttributeDependencies() {
    const selects = document.querySelectorAll('#pgxQvDynamicFields select[data-type="attribute"]');
    if (!qv.allDependencies || qv.allDependencies.length === 0) return;

    selects.forEach(sel => {
      sel.addEventListener('change', () => applyQvDependencyFilters(sel));
    });
    selects.forEach(sel => applyQvDependencyFilters(sel, true));
  }

  function applyQvDependencyFilters(changedSelect, silent) {
    const parentDefId = changedSelect.dataset.defId;
    const relevantRules = qv.allDependencies.filter(d =>
      String(d.parentAttributeDefinitionId) === String(parentDefId) && d.active !== false
    );
    if (relevantRules.length === 0) return;

    const selectedOption = changedSelect.options[changedSelect.selectedIndex];
    const parentOptionId = selectedOption ? selectedOption.dataset.optId : null;
    const childDefIds = [...new Set(relevantRules.map(r => String(r.childAttributeDefinitionId)))];

    childDefIds.forEach(childDefId => {
      const childSelect = document.querySelector(`#pgxQvDynamicFields select[data-def-id="${childDefId}"]`);
      if (!childSelect) return;

      const allowedChildOptionIds = relevantRules
        .filter(r => String(r.childAttributeDefinitionId) === String(childDefId) && String(r.parentOptionId) === String(parentOptionId))
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
        .map(r => String(r.childOptionId));

      const allChildOpts = qv.allAttributeOptions.filter(o =>
        String(o.attributeDefinitionId) === String(childDefId) && o.active
      );

      const optionsToShow = (parentOptionId && parentOptionId !== '0')
        ? allChildOpts.filter(o => allowedChildOptionIds.includes(String(o.id)))
        : [];

      const placeholder = `<option value="0" data-price="0" data-address="">-- Select --</option>`;
      childSelect.innerHTML = placeholder + optionsToShow.map(o => {
        const priceText = o.priceDelta ? ` – ${fmt(o.priceDelta)}` : '';
        return `<option value="${escHtml(o.label)}" data-price="${o.priceDelta || 0}" data-opt-id="${o.id}" data-address="${escHtml(o.address || '')}">${escHtml(o.label)}${priceText}</option>`;
      }).join('');

      if (!silent && typeof bindQvTotals._recalc === 'function') bindQvTotals._recalc();
    });
  }

  function renderQvAddonFields() {
    const container = document.getElementById('pgxQvAddonFields');
    if (!container || qv.allAddons.length === 0) return;

    let html = `<div class="pgx-addons-group"><span class="pgx-addons-label"><i class="fa-solid fa-circle-plus"></i> Optional Add-Ons</span>`;

    qv.allAddons.forEach(addon => {
      const options = qv.allAddonOptions.filter(o => String(o.addonId) === String(addon.id));
      const reqStar = addon.required ? '<span class="req">*</span>' : '';

      if ((addon.type === 'RADIO' || addon.type === 'SELECT') && options.length > 0) {
        html += `
          <div class="pgx-field-group">
            <div class="pgx-field-label">${escHtml(addon.name)} ${reqStar}</div>
            <select class="form-select qv-addon-select" data-addon-id="${addon.id}" ${addon.required ? 'required' : ''}>
              <option value="" data-price="0">No, Thank You</option>
              ${options.map(o => `<option value="${o.id}" data-price="${o.price || 0}">${escHtml(o.label)} – ${fmt(o.price)}</option>`).join('')}
            </select>
          </div>`;
      } else if (addon.type === 'TEXT') {
        html += `
          <div class="pgx-field-group">
            <div class="pgx-field-label">${escHtml(addon.name)} ${reqStar}</div>
            <input type="text" class="form-control qv-addon-text" data-addon-id="${addon.id}" ${addon.required ? 'required' : ''} placeholder="Enter value..." />
          </div>`;
      } else if (options.length > 0) {
        html += `<div class="pgx-field-group addon-field" data-addon-id="${addon.id}" data-addon-type="${addon.type}">
          <div class="pgx-field-label">${escHtml(addon.name)} ${reqStar}</div>`;
        options.forEach(opt => {
          html += `
            <div class="form-check mb-2">
              <input class="form-check-input qv-addon-input" type="checkbox" value="${opt.id}" data-price="${opt.price || 0}">
              <label class="form-check-label">${escHtml(opt.label)} – ${fmt(opt.price)}</label>
            </div>`;
        });
        html += `</div>`;
      }
    });

    html += `</div>`;
    container.innerHTML = html;
  }

  function renderQvStudentField() {
    const container = document.getElementById('pgxQvStudentField');
    if (!container) return;

    if (!qv.isLoggedIn) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <div class="pgx-student-group">
        <div class="pgx-field-label"><i class="fa-solid fa-user-graduate"></i> Select Student <span class="req">*</span></div>
        <select class="form-select qv-student-select" required>
          <option value="" disabled selected>-- Choose Student --</option>
          ${qv.userStudents.length === 0 ? '<option value="" disabled>(No students found — add one in Dashboard)</option>' : ''}
          ${qv.userStudents.map(s => `<option value="${s.id}">${escHtml(s.name)}</option>`).join('')}
        </select>
      </div>`;
  }

  function bindQvTotals() {
    const finalEl = document.getElementById('pgxQvFinalAmt');
    if (!finalEl) return;

    function recalc() {
      let optionsTotal = 0;

      document.querySelectorAll('.qv-select').forEach(input => {
        if (input.tagName === 'SELECT') {
          const selected = input.options[input.selectedIndex];
          if (selected && selected.dataset.price) optionsTotal += parseFloat(selected.dataset.price) || 0;
        }
      });

      document.querySelectorAll('.qv-addon-select').forEach(sel => {
        const selected = sel.options[sel.selectedIndex];
        if (selected && selected.dataset.price) optionsTotal += parseFloat(selected.dataset.price) || 0;
      });

      document.querySelectorAll('.qv-addon-input').forEach(input => {
        if (input.type === 'checkbox' && input.checked) optionsTotal += parseFloat(input.dataset.price || 0);
      });

      const basePrice = qv.product.price || 0;
      finalEl.textContent = fmt(basePrice + optionsTotal);
    }

    document.querySelectorAll('.qv-select, .qv-addon-select, .qv-addon-input').forEach(el => {
      el.addEventListener('change', recalc);
      el.addEventListener('input', recalc);
    });

    bindQvTotals._recalc = recalc;
    recalc();
  }

  function bindQvAddToCart() {
    const form = document.getElementById('pgxQvForm');
    const btn = document.getElementById('pgxQvAddToCartBtn');
    if (!form || !btn || !qv.isLoggedIn) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const studentSelect = document.querySelector('.qv-student-select');
      const selects = document.querySelectorAll('.qv-select');
      let allValid = true;

      if (studentSelect && !studentSelect.value) {
        studentSelect.style.borderColor = 'red';
        allValid = false;
      } else if (studentSelect) {
        studentSelect.style.borderColor = '';
      }

      selects.forEach(sel => {
        const isFilled = sel.type === 'checkbox' ? sel.checked : (!!sel.value && sel.value !== '0');
        if (sel.required && !isFilled) {
          sel.style.borderColor = 'red';
          allValid = false;
        } else {
          sel.style.borderColor = '';
        }
      });

      document.querySelectorAll('.qv-addon-select[required]').forEach(sel => {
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
          const val = sel.type === 'checkbox' ? (sel.checked ? 'true' : 'false') : sel.value;
          const isFilled = sel.type === 'checkbox' ? sel.checked : (!!val && val !== '0');
          if (isFilled) {
            dynamicFields.push({
              attributeDefinitionId: parseInt(sel.dataset.defId),
              attributeName: sel.closest('.pgx-field-group')?.querySelector('.pgx-field-label')?.textContent?.replace('*', '').trim(),
              selectedValue: val
            });
          }
        });

        const addons = [];
        document.querySelectorAll('.qv-addon-select').forEach(sel => {
          if (sel.value) addons.push({ addonId: parseInt(sel.value), quantity: 1 });
        });
        document.querySelectorAll('.addon-field').forEach(field => {
          field.querySelectorAll('.qv-addon-input[type="checkbox"]:checked').forEach(inp => {
            addons.push({ addonId: parseInt(inp.value), quantity: 1 });
          });
        });

        const payload = {
          productId: qv.product.id,
          studentId: studentSelect ? parseInt(studentSelect.value) : null,
          quantity: 1,
          dynamicFields: dynamicFields,
          addons: addons
        };

        await api.post(ENDPOINTS.CART_ITEMS, payload);

        btn.innerHTML = '<i class="fa-solid fa-circle-check"></i> Added ✓';
        window.dispatchEvent(new Event('cartUpdated'));

        setTimeout(() => {
          closeQuickView();
          btn.innerHTML = originalHtml;
          btn.disabled = false;
        }, 1200);
      } catch (err) {
        console.error('Add to cart failed:', err);
        btn.innerHTML = originalHtml;
        btn.disabled = false;
        alert(err.message || 'Error adding to cart.');
      }
    });
  }

  function bindCloseBtn() {
    const btn = document.getElementById('pgxModalCloseBtn');
    if (btn) btn.addEventListener('click', closeQuickView);
  }

})();