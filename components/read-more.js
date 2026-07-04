/* ════════════════════════════════════════════════════════
   Reusable Read More / Show Less component
   Auto-initializes any .rm-btn on the page — no per-page
   JS needed. Include this script (deferred) on any page
   that uses the .rm-content / .rm-btn markup.
   ════════════════════════════════════════════════════════ */

(function () {
  function initReadMoreButtons() {
    document.querySelectorAll(".rm-btn").forEach((btn) => {
      // Avoid double-binding if this ever runs twice
      if (btn.dataset.rmInit) return;
      btn.dataset.rmInit = "true";

      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-target"));
        if (!target) return;

        const expanded = target.classList.toggle("rm-expanded");
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");

        const label = btn.querySelector("span");
        if (label) {
          label.textContent = expanded
            ? btn.dataset.labelExpanded || "Show Less"
            : btn.dataset.labelCollapsed || "Read More";
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReadMoreButtons);
  } else {
    initReadMoreButtons();
  }
})();