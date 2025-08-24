// Draggable + resizable windows with localStorage persistence
(function () {
  const CANVAS = document.querySelector('.main-content');
  if (!CANVAS) return;

  const STORAGE_KEY = 'window-layout-v1';

  // Default layout (used if nothing saved yet)
  const DEFAULT_LAYOUT = {
    work:    { left: -172, top: 331,  width: 700, height: 952 },
    about:   { left: 526,  top: 99,   width: 655, height: 342 },
    links:   { left: 863,  top: 513,  width: 561, height: 284 },
    previous:{ left: 342,  top: 1143, width: 470, height: 320 },
    office:  { left: 1181, top: 1274, width: 246, height: 216 }
  };

  function loadLayout() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }
    catch { return {}; }
  }

  function saveLayout(layout) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
  }

  let layout = loadLayout() || {};
  if (!layout || Object.keys(layout).length === 0) {
    layout = { ...DEFAULT_LAYOUT };
  }

  // Apply saved layout
  document.querySelectorAll('.browser-window[data-window-id]').forEach(win => {
    const id = win.getAttribute('data-window-id');
    const s = layout[id];
    if (s) {
      if (typeof s.left === 'number') win.style.left = s.left + 'px';
      if (typeof s.top === 'number') win.style.top = s.top + 'px';
      if (typeof s.width === 'number') win.style.width = s.width + 'px';
      if (typeof s.height === 'number') win.style.height = s.height + 'px';
    }
    // Resize functionality temporarily disabled
    // const rh = document.createElement('div');
    // rh.className = 'resize-handle';
    // win.appendChild(rh);
  });

  // Utilities
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function getCanvasRect() { return CANVAS.getBoundingClientRect(); }

  // Dragging
  let drag = null;
  function onPointerDown(e) {
    const target = e.target;
    const win = target.closest('.browser-window[data-window-id]');
    if (!win) return;

    const isHeader = target.closest('.browser-header');
    const isResize = target.classList.contains('resize-handle');
    const id = win.getAttribute('data-window-id');
    const rect = win.getBoundingClientRect();
    const canvas = getCanvasRect();

    if (isResize) {
      drag = {
        type: 'resize', win, id,
        startX: e.clientX, startY: e.clientY,
        startW: rect.width, startH: rect.height
      };
      e.preventDefault();
      return;
    }

    if (!isHeader) return; // only drag by header
    drag = {
      type: 'move', win, id,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      canvasLeft: canvas.left,
      canvasTop: canvas.top,
      canvasW: canvas.width,
      canvasH: canvas.height,
      winW: rect.width,
      winH: rect.height,
      vpW: window.innerWidth,
      vpH: window.innerHeight
    };
    win.classList.add('dragging');
    e.preventDefault();
  }

  function onPointerMove(e) {
    if (!drag) return;
    if (drag.type === 'move') {
      // Position relative to canvas with relaxed boundaries
      let x = e.clientX - drag.canvasLeft - drag.offsetX; // canvas coords
      let y = e.clientY - drag.canvasTop - drag.offsetY;  // canvas coords
      // Allow windows to go slightly beyond viewport for better positioning
      const minX = -drag.canvasLeft - 100;                // allow going 100px left of screen
      const maxX = drag.vpW - drag.canvasLeft - drag.winW + 100; // allow going 100px right of screen
      const minY = -drag.canvasTop - 100;                 // allow going 100px above screen
      const maxY = drag.vpH - drag.canvasTop - drag.winH + 100; // allow going 100px below screen
      x = clamp(x, minX, Math.max(minX, maxX));
      y = clamp(y, minY, Math.max(minY, maxY));
      drag.win.style.left = x + 'px';
      drag.win.style.top = y + 'px';
    } else if (drag.type === 'resize') {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const w = Math.max(220, drag.startW + dx);
      const h = Math.max(120, drag.startH + dy);
      drag.win.style.width = w + 'px';
      drag.win.style.height = h + 'px';
    }
  }

  function onPointerUp() {
    if (!drag) return;
    const id = drag.id;
    const win = drag.win;
    const rect = win.getBoundingClientRect();
    const canvas = getCanvasRect();
    const left = Math.round(rect.left - canvas.left);
    const top = Math.round(rect.top - canvas.top);
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    layout[id] = { left, top, width, height };
    saveLayout(layout);
    win.classList.remove('dragging');
    drag = null;
  }

  // Dragging temporarily disabled - windows are now fixed in position
  // document.addEventListener('pointerdown', onPointerDown);
  // document.addEventListener('pointermove', onPointerMove);
  // document.addEventListener('pointerup', onPointerUp);
})();


