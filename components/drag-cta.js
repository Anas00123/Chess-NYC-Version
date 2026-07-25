/* ══════════════════════════════════════════════════
   <lesson-drag-cta> — Draggable Floating CTA
   Usage:
   <lesson-drag-cta
     target="#lesson-options"
     label="Jump to lessons"
     icon="fa-chess-board">
   </lesson-drag-cta>

   Attributes:
   - target  (required) CSS selector to scroll to on tap
   - label   (optional) button text, default "Jump to lessons"
   - icon    (optional) Font Awesome class, default "fa-arrow-down"
   ══════════════════════════════════════════════════ */

class LessonDragCta extends HTMLElement {
    connectedCallback() {
        const target = this.getAttribute('target');
        const label = this.getAttribute('label') || 'Jump to lessons';
        const icon = this.getAttribute('icon') || 'fa-arrow-down';
        const storeKey = 'dfabPos:' + location.pathname;

        if (!target) {
            console.warn('<lesson-drag-cta> requires a "target" attribute.');
            return;
        }

        this.innerHTML = `
      <button class="dfab-btn" aria-label="${label}" type="button">
        <i class="fas ${icon}" aria-hidden="true"></i>
        <span class="dfab-txt">${label}</span>
      </button>`;

        const btn = this.querySelector('.dfab-btn');
        let dragging = false;
        let moved = false;
        let startX, startY, origX, origY;

        const collapseAtEdges = (x, maxX) => {
            const edgeZone = 40;
            btn.classList.toggle('dfab-collapsed', x < edgeZone || x > maxX - edgeZone);
        };

        const bounds = () => ({
            maxX: window.innerWidth - btn.offsetWidth - 10,
            maxY: window.innerHeight - btn.offsetHeight - 10
        });

        // Restore last-known position for this page, or default bottom-right
        const restorePosition = () => {
            let saved = null;
            try {
                saved = JSON.parse(sessionStorage.getItem(storeKey) || 'null');
            } catch (e) {
                saved = null;
            }

            if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
                btn.style.left = saved.x + 'px';
                btn.style.top = saved.y + 'px';
                btn.style.right = 'auto';
                btn.style.bottom = 'auto';
                requestAnimationFrame(() => collapseAtEdges(saved.x, bounds().maxX));
            } else {
                btn.style.right = '5px';
                btn.style.bottom = '140px';
            }
        };

        const down = (x, y) => {
            dragging = true;
            moved = false;
            const r = btn.getBoundingClientRect();
            origX = r.left;
            origY = r.top;
            startX = x;
            startY = y;
            btn.classList.add('dfab-dragging');
            btn.classList.remove('dfab-collapsed');
        };

        const move = (x, y) => {
            if (!dragging) return;
            const dx = x - startX;
            const dy = y - startY;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
            if (!moved) return;

            const b = bounds();
            const nx = Math.min(Math.max(6, origX + dx), b.maxX);
            const ny = Math.min(Math.max(6, origY + dy), b.maxY);
            btn.style.left = nx + 'px';
            btn.style.top = ny + 'px';
            btn.style.right = 'auto';
            btn.style.bottom = 'auto';
        };

        const up = () => {
            if (!dragging) return;
            dragging = false;
            btn.classList.remove('dfab-dragging');

            if (moved) {
                const b = bounds();
                const cur = parseFloat(btn.style.left);
                const snapX = cur > b.maxX / 2 ? b.maxX : 6;
                const curY = parseFloat(btn.style.top);
                btn.style.left = snapX + 'px';
                collapseAtEdges(snapX, b.maxX);

                try {
                    sessionStorage.setItem(storeKey, JSON.stringify({ x: snapX, y: curY }));
                } catch (e) {
                    /* storage unavailable, ignore */
                }
            } else {
                const el = document.querySelector(target);
                if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        };

        // Mouse events
        btn.addEventListener('mousedown', (e) => {
            down(e.clientX, e.clientY);
            e.preventDefault();
        });
        window.addEventListener('mousemove', (e) => move(e.clientX, e.clientY));
        window.addEventListener('mouseup', up);

        // Touch events
        btn.addEventListener(
            'touchstart',
            (e) => {
                const t = e.touches[0];
                down(t.clientX, t.clientY);
            },
            { passive: true }
        );
        window.addEventListener(
            'touchmove',
            (e) => {
                const t = e.touches[0];
                move(t.clientX, t.clientY);
            },
            { passive: true }
        );
        window.addEventListener('touchend', up);

        // Keyboard fallback: Enter/Space activates like a tap
        btn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const el = document.querySelector(target);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });

        // Keep button on-screen if the window is resized
        window.addEventListener('resize', () => {
            const b = bounds();
            const curX = parseFloat(btn.style.left);
            const curY = parseFloat(btn.style.top);
            if (!isNaN(curX) && !isNaN(curY)) {
                btn.style.left = Math.min(curX, b.maxX) + 'px';
                btn.style.top = Math.min(curY, b.maxY) + 'px';
                collapseAtEdges(parseFloat(btn.style.left), b.maxX);
            }
        });

        restorePosition();
    }
}

customElements.define('lesson-drag-cta', LessonDragCta);