class AdminFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <div class="mt-auto px-3 w-100" style="box-sizing: border-box;">
        <footer class="text-center py-3 mt-5" style="border-top: 1px solid var(--admin-border); background: transparent;">
          <p class="mb-0" style="color: var(--admin-muted); font-size: 0.85rem;">
            Copyright &copy; ${new Date().getFullYear()} New York City Chess Inc. All rights reserved. 
            <span class="ms-1">
              <a href="https://barrownz.com" target="_blank" rel="noopener" style="color: var(--purple); font-weight: 700; text-decoration: none;">
                Designed & Developed by Barrownz Group
              </a>
            </span>
          </p>
        </footer>
      </div>
    `;
  }
}

customElements.define('admin-footer', AdminFooter);
