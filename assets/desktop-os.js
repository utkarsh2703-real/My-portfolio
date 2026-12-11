/* ==========================================================================
   HERO PROJECTS DESKTOP OS + SCROLLABLE PORTFOLIO PROJECTS ARCHIVE
   ========================================================================== */

(function () {
  const stage = document.getElementById('hos-stage');
  const windows = Array.from(document.querySelectorAll('.os-window'));
  let zCounter = 40;

  /* 1. Live Hero OS Clock */
  const clockEl = document.getElementById('hos-clock');
  if (clockEl) {
    const tick = () => {
      clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };
    tick();
    setInterval(tick, 15000);
  }

  /* 2. Window Focus, Open, Close, Expand & Drag (contained inside Hero OS stage) */
  function syncDock() {
    document.querySelectorAll('[data-open-win]').forEach((btn) => {
      const id = btn.getAttribute('data-open-win');
      const win = document.getElementById(`win-${id}`);
      if (win && btn.classList.contains('hos-dock-btn')) {
        btn.classList.toggle('is-open', !win.classList.contains('is-closed'));
      }
    });
  }

  function syncExpandBtn(win) {
    const pill = win.querySelector('.win-expand-pill');
    if (pill) pill.textContent = win.classList.contains('is-expanded') ? 'Restore' : 'Expand';
  }

  function focusWin(win) {
    if (!win) return;
    zCounter += 1;
    windows.forEach((w) => w.classList.remove('is-focused'));
    win.classList.add('is-focused');
    win.style.zIndex = String(zCounter);
  }

  function openWin(id, { expand = false } = {}) {
    const win = document.getElementById(`win-${id}`);
    if (!win) return;
    win.classList.remove('is-closed');
    if (expand) {
      win.classList.add('is-expanded');
      syncExpandBtn(win);
    }
    focusWin(win);
    syncDock();
  }

  function closeWin(win) {
    if (!win) return;
    win.classList.add('is-closed');
    win.classList.remove('is-expanded', 'is-focused');
    syncExpandBtn(win);
    syncDock();
  }

  function toggleExpand(win) {
    if (!win) return;
    const run = () => {
      win.classList.toggle('is-expanded');
      syncExpandBtn(win);
      focusWin(win);
    };
    if (document.startViewTransition) document.startViewTransition(run);
    else run();
  }

  windows.forEach((win) => {
    win.addEventListener('pointerdown', () => focusWin(win));

    win.querySelectorAll('[data-win-close]').forEach((b) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); closeWin(win); });
    });

    win.querySelectorAll('[data-win-expand]').forEach((b) => {
      b.addEventListener('click', (e) => { e.stopPropagation(); toggleExpand(win); });
    });

    const bar = win.querySelector('.win-titlebar');
    if (bar && stage) {
      bar.addEventListener('dblclick', () => toggleExpand(win));
      let drag = null;

      bar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button') || win.classList.contains('is-expanded') || window.innerWidth <= 780) return;
        focusWin(win);
        const r = win.getBoundingClientRect();
        const sr = stage.getBoundingClientRect();
        drag = {
          sx: e.clientX, sy: e.clientY,
          ol: r.left - sr.left, ot: r.top - sr.top,
          sw: sr.width, sh: sr.height, ww: r.width,
        };
        bar.setPointerCapture(e.pointerId);
      });

      bar.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const nl = Math.max(-drag.ww + 120, Math.min(drag.sw - 120, drag.ol + (e.clientX - drag.sx)));
        const nt = Math.max(4, Math.min(drag.sh - 56, drag.ot + (e.clientY - drag.sy)));
        win.style.left = `${nl}px`;
        win.style.top = `${nt}px`;
      });

      const end = () => { drag = null; };
      bar.addEventListener('pointerup', end);
      bar.addEventListener('pointercancel', end);
    }
  });

  document.querySelectorAll('[data-open-win]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openWin(btn.getAttribute('data-open-win'), { expand: btn.hasAttribute('data-open-expand') });
    });
  });

  /* 3. Midday-Style Voxis Dashboard Inside Hero OS */
  const VOXIS_SCENARIOS = {
    base: {
      runway: '14.2 mo', delta: '+1.4m', neg: false, burn: '$8,420', rev: '$24,800', cash: '$119.3k',
      stroke: '#2447e5',
      curve: 'M 0 76 C 50 70, 85 58, 140 54 C 195 50, 235 36, 290 26 C 325 20, 345 14, 360 10',
      area: 'M 0 76 C 50 70, 85 58, 140 54 C 195 50, 235 36, 290 26 C 325 20, 345 14, 360 10 L 360 95 L 0 95 Z',
      insight: 'Revenue grew +11.4% MoM. Moving 2 Net-15 vendor contracts to Net-30 smooths payroll dips and adds +1.4 months of runway.',
    },
    hire: {
      runway: '10.6 mo', delta: '-3.6m', neg: true, burn: '$14,850', rev: '$24,800', cash: '$119.3k',
      stroke: '#e04f26',
      curve: 'M 0 32 C 55 38, 100 46, 155 54 C 210 60, 260 62, 310 52 C 335 46, 350 40, 360 36',
      area: 'M 0 32 C 55 38, 100 46, 155 54 C 210 60, 260 62, 310 52 C 335 46, 350 40, 360 36 L 360 95 L 0 95 Z',
      insight: 'Hiring 2 engineers lifts monthly burn to $14.8k. Converting 4 retainers to annual upfront billing restores 12.5 months of runway.',
    },
    spike: {
      runway: '9.1 mo', delta: 'Alert', neg: true, burn: '$13,100', rev: '$22,100', cash: '$108.6k',
      stroke: '#e04f26',
      curve: 'M 0 36 C 60 40, 110 66, 175 74 C 230 80, 278 68, 322 56 C 340 52, 352 48, 360 46',
      area: 'M 0 36 C 60 40, 110 66, 175 74 C 230 80, 278 68, 322 56 C 340 52, 352 48, 360 46 L 360 95 L 0 95 Z',
      insight: 'Anomaly flagged: 3 renewals cluster 48h before payroll. Staggering renewal dates and cutting idle seats saves $3,900/mo.',
    },
  };

  const scenBtns = document.querySelectorAll('[data-midday-scen]');
  scenBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = VOXIS_SCENARIOS[btn.getAttribute('data-midday-scen')];
      if (!s) return;
      scenBtns.forEach((b) => b.classList.toggle('active', b === btn));
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('m-runway', s.runway); set('m-burn', s.burn); set('m-rev', s.rev); set('m-cash', s.cash); set('m-insight', s.insight);
      const d = document.getElementById('m-delta');
      if (d) { d.textContent = s.delta; d.classList.toggle('neg', s.neg); }
      const c = document.getElementById('m-curve'); const a = document.getElementById('m-area');
      if (c) { c.setAttribute('d', s.curve); c.setAttribute('stroke', s.stroke); }
      if (a) a.setAttribute('d', s.area);
    });
  });

  const navBtns = document.querySelectorAll('[data-midday-nav]');
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.getAttribute('data-midday-nav');
      navBtns.forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('[data-midday-panel]').forEach((p) => {
        p.style.display = p.getAttribute('data-midday-panel') === t ? '' : 'none';
      });
    });
  });

  /* 4. Multi-Tab Projects Window (Hero OS) + Scrollable Project Archive (Below) */
  const heroTabs = document.getElementById('hero-proj-tabs');
  const heroTabBody = document.getElementById('hero-proj-body');
  const archiveGrid = document.getElementById('archive-grid');
  const filterBtns = document.querySelectorAll('[data-project-filter]');

  let activeHeroTab = 'security-lab';
  let activeFilter = 'All';

  function getProjects() {
    return Array.isArray(window.UTKARSH_PROJECTS) ? window.UTKARSH_PROJECTS : [];
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderHeroProjectTabs() {
    if (!heroTabs || !heroTabBody) return;
    const all = getProjects();
    if (!all.find((p) => p.id === activeHeroTab) && all.length) activeHeroTab = all[0].id;

    heroTabs.innerHTML = all
      .map((p) => `<button type="button" class="win-tab ${p.id === activeHeroTab ? 'active' : ''}" data-htab="${esc(p.id)}">${esc(p.title)}</button>`)
      .join('');

    heroTabs.querySelectorAll('[data-htab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeHeroTab = b.getAttribute('data-htab');
        renderHeroProjectTabs();
      });
    });

    const cur = all.find((p) => p.id === activeHeroTab) || all[0];
    if (!cur) return;

    heroTabBody.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <span class="archive-badge ${esc(cur.accent || 'cobalt')}">${esc(cur.category)} · ${esc(cur.status)}</span>
        <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);">${esc(cur.year)}</span>
      </div>
      <h3 style="font-family:var(--font-display);font-size:1.25rem;margin-bottom:6px;">${esc(cur.title)}</h3>
      <p style="font-size:0.86rem;color:var(--ink-soft);margin-bottom:12px;">${esc(cur.summary)}</p>
      <div class="spread-tags" style="margin-bottom:14px;">
        ${(cur.tags || []).map((t) => `<span class="spread-tag">${esc(t)}</span>`).join('')}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${cur.id === 'voxis' ? '<button type="button" class="pill-btn primary" id="hos-jump-voxis" style="padding:6px 12px;font-size:0.7rem;">Expand Voxis Dashboard ↗</button>' : ''}
        ${cur.liveUrl ? `<a class="pill-btn" style="padding:6px 12px;font-size:0.7rem;" href="${esc(cur.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>` : ''}
        ${cur.githubUrl ? `<a class="pill-btn" style="padding:6px 12px;font-size:0.7rem;" href="${esc(cur.githubUrl)}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
      </div>
    `;

    const jumpVox = document.getElementById('hos-jump-voxis');
    if (jumpVox) jumpVox.addEventListener('click', () => openWin('voxis', { expand: true }));
  }

  function renderArchive() {
    if (!archiveGrid) return;
    const all = getProjects();
    const list = activeFilter === 'All' ? all : all.filter((p) => p.category === activeFilter);

    archiveGrid.innerHTML = list
      .map((p) => {
        const links = [
          `<button type="button" data-inspect-in-os="${esc(p.id)}">Open in Hero OS ↑</button>`,
        ];
        if (p.liveUrl) links.push(`<a href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Live ↗</a>`);
        if (p.githubUrl) links.push(`<a href="${esc(p.githubUrl)}" target="_blank" rel="noopener">GitHub ↗</a>`);

        return `
          <article class="archive-card">
            <div>
              <div class="archive-card-top">
                <span class="archive-badge ${esc(p.accent || 'cobalt')}">${esc(p.category)}</span>
                <span class="spread-kicker" style="margin:0;">${esc(p.year)} · ${esc(p.status)}</span>
              </div>
              <h3 class="spread-title" style="font-size:1.4rem;margin-top:12px;">${esc(p.title)}</h3>
              <p class="spread-desc">${esc(p.summary)}</p>
              <div class="spread-tags">${(p.tags || []).map((t) => `<span class="spread-tag">${esc(t)}</span>`).join('')}</div>
            </div>
            <div class="archive-links">${links.join('')}</div>
          </article>
        `;
      })
      .join('');

    archiveGrid.querySelectorAll('[data-inspect-in-os]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-inspect-in-os');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (id === 'voxis') {
          openWin('voxis', { expand: true });
        } else {
          activeHeroTab = id;
          renderHeroProjectTabs();
          openWin('projects', { expand: true });
        }
      });
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-project-filter');
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderArchive();
    });
  });

  // Dedicated projects.html expandable Deep-Work-style cards
  const projectsPageGrid = document.getElementById('projects-page-grid');
  const projectsPageFilters = document.querySelectorAll('[data-projects-page-filter]');
  let pageFilter = 'All';

  function renderProjectsPage() {
    if (!projectsPageGrid) return;
    const all = getProjects();
    const list = pageFilter === 'All' ? all : all.filter((p) => p.category === pageFilter);

    projectsPageGrid.innerHTML = list
      .map((p) => {
        const d = p.details || {};
        const links = [];
        if (p.liveUrl) links.push(`<a href="${esc(p.liveUrl)}" target="_blank" rel="noopener">Live Site ↗</a>`);
        if (p.githubUrl) links.push(`<a href="${esc(p.githubUrl)}" target="_blank" rel="noopener">GitHub ↗</a>`);
        if (Array.isArray(p.extraLinks)) {
          p.extraLinks.forEach((lk) => {
            if (lk && lk.url) links.push(`<a href="${esc(lk.url)}" target="_blank" rel="noopener">${esc(lk.label || 'Link')} ↗</a>`);
          });
        }

        return `
          <article class="editorial-card" data-project-detail-card style="cursor: pointer;">
            <div class="archive-card-top" style="margin-bottom: 12px;">
              <span class="archive-badge ${esc(p.accent || 'cobalt')}">${esc(p.category)}</span>
              <span class="spread-kicker" style="margin: 0;">${esc(p.year)} · ${esc(p.status)}</span>
            </div>
            <h2 class="spread-title" style="font-size: 1.65rem;">${esc(p.title)}</h2>
            <p class="spread-desc">${esc(p.summary)}</p>
            <div class="spread-tags" style="margin-bottom: 16px;">
              ${(p.tags || []).map((t) => `<span class="spread-tag">${esc(t)}</span>`).join('')}
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <span class="spread-action" data-project-toggle>Read full breakdown ↓</span>
              <div class="archive-links" style="border:none;padding:0;margin:0;" data-stop-toggle>
                ${links.join('')}
              </div>
            </div>

            <div class="book-notes">
              ${d.problem ? `<strong>The Problem</strong>\n${esc(d.problem)}\n\n` : ''}${d.architecture ? `<strong>Engineering Architecture</strong>\n${esc(d.architecture)}\n\n` : ''}${d.impact ? `<strong>Founder &amp; Product Impact</strong>\n${esc(d.impact)}` : ''}
            </div>
          </article>
        `;
      })
      .join('');

    projectsPageGrid.querySelectorAll('[data-stop-toggle]').forEach((el) => {
      el.addEventListener('click', (e) => e.stopPropagation());
    });

    projectsPageGrid.querySelectorAll('[data-project-detail-card]').forEach((card) => {
      card.addEventListener('click', () => {
        const toggle = () => {
          card.classList.toggle('expanded');
          const lbl = card.querySelector('[data-project-toggle]');
          if (lbl) lbl.textContent = card.classList.contains('expanded') ? 'Close breakdown ↑' : 'Read full breakdown ↓';
        };
        if (document.startViewTransition) document.startViewTransition(toggle);
        else toggle();
      });
    });
  }

  projectsPageFilters.forEach((btn) => {
    btn.addEventListener('click', () => {
      pageFilter = btn.getAttribute('data-projects-page-filter');
      projectsPageFilters.forEach((b) => b.classList.toggle('active', b === btn));
      renderProjectsPage();
    });
  });

  // Book cards on books.html
  document.querySelectorAll('[data-book-card]').forEach((card) => {
    card.addEventListener('click', () => {
      card.classList.toggle('expanded');
      const lbl = card.querySelector('[data-book-toggle]');
      if (lbl) lbl.textContent = card.classList.contains('expanded') ? 'Close notes ↑' : 'Read full notes ↓';
    });
  });

  renderHeroProjectTabs();
  renderArchive();
  renderProjectsPage();
  syncDock();
})();
