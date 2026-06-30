class ContactBar extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    // Read optional attributes for customization
    const logoSrc = this.getAttribute("logo-src") || "/assets/images/shared/logo.png";
    const avatarSrc =
      this.getAttribute("avatar-src") || "/assets/images/events/white-logo.png";
    const brandName =
      this.getAttribute("brand-name") || "Chess NYC Play N\u2019 Go\u2122";
    const buttonLabel = this.getAttribute("button-label") || "Contact Us";
    const actionUrl = this.getAttribute("action-url") || "";

    this.innerHTML = `
      <div class="contact-bar">
        <!-- Modal -->
        <div class="cm-modal" id="cm">
          <div class="cm-header">
            <div class="d-flex align-items-center justify-content-center gap-2">
              <img
                src="${logoSrc}"
                style="width:40px;height:40px;object-fit:contain"
                alt="Logo"
              />
              <span class="text-white fw-bold">${brandName}</span>
            </div>
            <button id="cmClose" aria-label="Close">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <form action="${actionUrl}">
            <div class="cm-body">
              <div class="mb-2">
                <label class="form-label" for="cm-name">Name</label>
                <input
                  type="text"
                  id="cm-name"
                  name="name"
                  class="form-control form-control-sm"
                  placeholder="Your full name"
                />
              </div>
              <div class="mb-2">
                <label class="form-label" for="cm-email">Email</label>
                <input
                  type="email"
                  id="cm-email"
                  name="email"
                  class="form-control form-control-sm"
                  placeholder="you@example.com"
                />
              </div>
              <div class="mb-2">
                <label class="form-label" for="cm-msg">Message</label>
                <textarea
                  id="cm-msg"
                  name="cm-message"
                  class="form-control form-control-sm"
                  rows="3"
                  placeholder="How can we help?"
                ></textarea>
              </div>
              <button type="submit" class="btn btn-primary cm-send w-100">Send message</button>
            </div>
          </form>
        </div>

        <!-- Trigger -->
        <a href="/" class="btn-contact-bar" id="cmToggle">
          <span>
            <img src="${avatarSrc}" class="avatar" alt="" />
          </span>
          ${buttonLabel}
        </a>
      </div>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const modal = this.querySelector("#cm");
    const toggle = this.querySelector("#cmToggle");
    const close = this.querySelector("#cmClose");

    toggle.addEventListener("click", (e) => {
      e.preventDefault();
      modal.classList.toggle("active");
    });

    close.addEventListener("click", () => {
      modal.classList.remove("active");
    });

    // Close when clicking outside the modal
    document.addEventListener("click", (e) => {
      if (!this.contains(e.target)) {
        modal.classList.remove("active");
      }
    });
  }
}

customElements.define("contact-bar", ContactBar);

const cm = document.getElementById("cm");

document.getElementById("cmToggle").addEventListener("click", (e) => {
  e.preventDefault();
  cm.classList.toggle("open");
});

document.getElementById("cmClose").addEventListener("click", () => {
  cm.classList.remove("open");
});
