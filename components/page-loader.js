/**
 * <page-loader> — A premium chess-themed page loader for Chess NYC
 *
 * Features:
 *   • Animated chess knight silhouette with glowing aura
 *   • 4×4 chessboard tiles that cascade in with staggered delays
 *   • Pulsing progress ring around the knight
 *   • Smooth fade-out + scale exit on window load
 *
 * Usage:  Add <page-loader></page-loader> as the first child of <body>.
 *         It covers the viewport and auto-dismisses when the page is ready.
 */

class PageLoader extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: "open" });

    this.shadowRoot.innerHTML = `
      <style>
        /* ── HOST ── */
        :host {
          position: fixed;
          inset: 0;
          z-index: 99999;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(145deg, #1a0530 0%, #0d0118 50%, #120425 100%);
          transition: opacity 0.6s cubic-bezier(.4,0,.2,1),
                      transform 0.6s cubic-bezier(.4,0,.2,1);
          will-change: opacity, transform;
        }

        :host(.loader-exit) {
          opacity: 0;
          transform: scale(1.08);
          pointer-events: none;
        }

        /* ── WRAPPER ── */
        .loader-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        /* ── CHESSBOARD GRID (4×4 behind the knight) ── */
        .board-grid {
          position: absolute;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          grid-template-rows: repeat(4, 1fr);
          width: 260px;
          height: 260px;
          border-radius: 16px;
          overflow: hidden;
          opacity: 0.18;
        }

        .board-cell {
          opacity: 0;
          animation: cellReveal 0.5s ease forwards;
        }

        .board-cell.light { background: rgba(212, 160, 23, 0.45); }
        .board-cell.dark  { background: rgba(87, 5, 139, 0.55); }

        @keyframes cellReveal {
          to { opacity: 1; }
        }

        /* ── KNIGHT CONTAINER ── */
        .knight-container {
          position: relative;
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Glowing aura */
        .knight-glow {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(212,160,23,0.35) 0%, transparent 70%);
          animation: auraPulse 2.5s ease-in-out infinite;
        }

        @keyframes auraPulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50%      { transform: scale(1.35); opacity: 1; }
        }

        /* Spinning progress ring */
        .progress-ring {
          position: absolute;
          width: 110px;
          height: 110px;
          animation: ringRotate 2.4s linear infinite;
        }

        .progress-ring circle {
          fill: none;
          stroke-width: 2.5;
          stroke-linecap: round;
        }

        .ring-track {
          stroke: rgba(87, 5, 139, 0.3);
        }

        .ring-arc {
          stroke: url(#ringGrad);
          stroke-dasharray: 220;
          stroke-dashoffset: 140;
        }

        @keyframes ringRotate {
          to { transform: rotate(360deg); }
        }

        /* Knight SVG */
        .knight-svg {
          position: relative;
          z-index: 2;
          width: 60px;
          height: 60px;
          filter: drop-shadow(0 0 18px rgba(212,160,23,0.5));
          animation: knightFloat 3s ease-in-out infinite;
        }

        @keyframes knightFloat {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }

        /* ── BRAND TEXT ── */
        .brand-text {
          font-family: 'Montserrat', Arial, sans-serif;
          font-weight: 800;
          font-size: 1.3rem;
          letter-spacing: 3px;
          text-transform: uppercase;
          background: linear-gradient(135deg, #d4a017 0%, #f5d77a 50%, #d4a017 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 2.5s linear infinite;
          user-select: none;
        }

        @keyframes shimmer {
          to { background-position: 200% center; }
        }

        /* ── LOADING DOTS ── */
        .loading-dots {
          display: flex;
          gap: 8px;
        }

        .loading-dots span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--gold, #d4a017);
          animation: dotBounce 1.4s ease-in-out infinite both;
        }

        .loading-dots span:nth-child(2) { animation-delay: 0.16s; }
        .loading-dots span:nth-child(3) { animation-delay: 0.32s; }

        @keyframes dotBounce {
          0%, 80%, 100% { transform: scale(0.4); opacity: 0.4; }
          40%           { transform: scale(1);   opacity: 1;   }
        }

        /* ── AMBIENT PARTICLES ── */
        .particles {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .particle {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(212, 160, 23, 0.5);
          animation: particleFloat linear infinite;
        }

        @keyframes particleFloat {
          0%   { transform: translateY(0) scale(1);   opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateY(-100vh) scale(0); opacity: 0; }
        }
      </style>

      <!-- Ambient floating particles -->
      <div class="particles" id="particles"></div>

      <div class="loader-wrapper">

        <!-- 4×4 chessboard behind knight -->
        <div class="board-grid" id="boardGrid"></div>

        <!-- Knight with glow + ring -->
        <div class="knight-container">
          <div class="knight-glow"></div>

          <!-- Progress ring SVG -->
          <svg class="progress-ring" viewBox="0 0 110 110">
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%"   stop-color="#d4a017"/>
                <stop offset="100%" stop-color="#57058b"/>
              </linearGradient>
            </defs>
            <circle class="ring-track" cx="55" cy="55" r="50"/>
            <circle class="ring-arc"   cx="55" cy="55" r="50"/>
          </svg>

          <!-- Chess Knight SVG -->
          <svg class="knight-svg" viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg">
            <g fill="none" fill-rule="evenodd">
              <g fill="#d4a017" stroke="#b8860b" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M 22,10 C 32.5,11 38.5,18 38,39 L 15,39 C 14.5,30 25,32.5 23,18"/>
                <path d="M 24,18 C 24.38,20.91 18.45,25.37 16,27 C 13,29 13.18,31.34 11,31 C 9.958,30.06 12.41,27.96 11,28 C 10,28 11.19,29.23 10,30 C 9,30 5.997,31 6,26 C 6,24 12,14 12,14 C 12,14 13.89,12.1 14,10.5 C 13.27,9.506 13.5,8.5 13.5,7.5 C 14.5,6.5 16.5,10 16.5,10 L 18.5,10 C 18.5,10 19.28,8.008 21,7 C 22,7 22,10 22,10"/>
              </g>
              <!-- Eye -->
              <circle cx="12" cy="13.5" r="1.2" fill="#1a0530"/>
            </g>
          </svg>
        </div>

        <!-- Brand name -->
        <span class="brand-text">Chess NYC</span>

        <!-- Bouncing dots -->
        <div class="loading-dots">
          <span></span><span></span><span></span>
        </div>
      </div>
    `;

    this._buildBoard();
    this._spawnParticles();
    this._scheduleExit();
  }

  /* ── Build the 4×4 chessboard tiles with staggered reveals ── */
  _buildBoard() {
    const grid = this.shadowRoot.getElementById("boardGrid");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cell = document.createElement("div");
        cell.className = `board-cell ${(r + c) % 2 === 0 ? "light" : "dark"}`;
        cell.style.animationDelay = `${(r * 4 + c) * 60}ms`;
        grid.appendChild(cell);
      }
    }
  }

  /* ── Spawn subtle floating particles ── */
  _spawnParticles() {
    const container = this.shadowRoot.getElementById("particles");
    for (let i = 0; i < 18; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.style.left = `${Math.random() * 100}%`;
      p.style.bottom = `-10px`;
      p.style.animationDuration = `${3 + Math.random() * 5}s`;
      p.style.animationDelay = `${Math.random() * 4}s`;
      p.style.width = p.style.height = `${2 + Math.random() * 4}px`;
      container.appendChild(p);
    }
  }

  /* ── Fade-out when the page has loaded ── */
  _scheduleExit() {
    const dismiss = () => {
      /* small buffer so the exit feels intentional, not abrupt */
      setTimeout(() => {
        this.classList.add("loader-exit");
        this.addEventListener("transitionend", () => {
          this.style.display = "none";
          this.remove();
        }, { once: true });
      }, 400);
    };

    if (document.readyState === "complete") {
      dismiss();
    } else {
      window.addEventListener("load", dismiss, { once: true });
    }
  }
}

customElements.define("page-loader", PageLoader);
