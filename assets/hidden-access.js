const SECRET_PAGES = [
  { key: '1', label: 'WARROOM', desc: 'raw decisions & doubt', route: '/warroom', password: 'CHANGEME' },
  { key: '2', label: 'GRAVEYARD', desc: 'killed features', route: '/graveyard', password: 'CHANGEME' },
  { key: '3', label: 'UNFILTERED', desc: 'takes & contrarian bets', route: '/unfiltered', password: 'CHANGEME' },
];

const TRIGGER_KEYWORD = 'utkarsh';

(function () {
  const maxBufferLength = TRIGGER_KEYWORD.length;
  let buffer = '';
  let resetTimer = null;
  let overlay = null;
  let selectedIndex = 0;
  let passwordInput = null;
  let statusLine = null;
  let labelLine = null;
  let pageButtons = [];
  let overlayKeyHandler = null;
  let brandClickTimer = null;

  function loadMobileStylesheet() {
    if (document.querySelector('link[href$="assets/mobile.css"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'assets/mobile.css';
    document.head.appendChild(link);
  }

  function isTypingTarget(element) {
    if (!element) return false;
    const tagName = element.tagName;
    return tagName === 'INPUT' || tagName === 'TEXTAREA' || element.isContentEditable;
  }

  function resetBufferSoon() {
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      buffer = '';
    }, 1500);
  }

  function closeOverlay() {
    if (!overlay) return;
    document.removeEventListener('keydown', overlayKeyHandler);
    overlay.remove();
    overlay = null;
    passwordInput = null;
    statusLine = null;
    labelLine = null;
    pageButtons = [];
    overlayKeyHandler = null;
  }

  function updateSelection(index) {
    selectedIndex = (index + SECRET_PAGES.length) % SECRET_PAGES.length;
    const selectedPage = SECRET_PAGES[selectedIndex];

    pageButtons.forEach((button, buttonIndex) => {
      const isSelected = buttonIndex === selectedIndex;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-selected', String(isSelected));
      const marker = button.querySelector('.hidden-access-marker');
      if (marker) marker.textContent = isSelected ? '▶' : '';
    });

    if (labelLine) {
      labelLine.textContent = `ENTER ACCESS CODE FOR: ${selectedPage.label}`;
    }
  }

  function setStatus(message, type) {
    if (!statusLine) return;
    statusLine.textContent = message;
    statusLine.className = `hidden-access-status ${type}`;
  }

  function submitPassword() {
    if (!passwordInput) return;
    const selectedPage = SECRET_PAGES[selectedIndex];

    if (passwordInput.value === selectedPage.password) {
      setStatus('// access granted — routing...', 'is-granted');
      window.setTimeout(() => {
        window.location.assign(selectedPage.route);
      }, 800);
      return;
    }

    setStatus('// access denied: invalid credentials', 'is-denied');
    passwordInput.value = '';
    passwordInput.focus();
  }

  function createPageButton(page, index) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hidden-access-page';
    button.setAttribute('aria-selected', 'false');
    button.innerHTML = `
      <span class="hidden-access-marker" aria-hidden="true"></span>
      <span class="hidden-access-key">[${page.key}]</span>
      <span class="hidden-access-label">${page.label}</span>
      <span class="hidden-access-desc">${page.desc}</span>
    `;
    button.addEventListener('click', () => {
      updateSelection(index);
      passwordInput.focus();
    });
    return button;
  }

  function openOverlay() {
    if (overlay) {
      passwordInput.focus();
      return;
    }

    selectedIndex = 0;
    overlay = document.createElement('div');
    overlay.className = 'hidden-access-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="hidden-access-card" role="document">
        <div class="hidden-access-scanline" aria-hidden="true"></div>
        <div class="hidden-access-content">
          <p class="hidden-access-title">// RESTRICTED ACCESS // IDENTITY UNVERIFIED //</p>
          <p class="hidden-access-section">SELECT DESTINATION</p>
          <div class="hidden-access-list" role="listbox" aria-label="Secret pages"></div>
          <div class="hidden-access-divider"></div>
          <label class="hidden-access-input-label" for="hidden-access-password"></label>
          <div class="hidden-access-input-row">
            <span>root@portfolio:~$</span>
            <input id="hidden-access-password" type="password" autocomplete="off" spellcheck="false">
            <span class="hidden-access-cursor" aria-hidden="true"></span>
          </div>
          <p class="hidden-access-status" aria-live="polite"></p>
          <p class="hidden-access-hint">[ ESC to close · TAB to cycle · ENTER to authenticate ]</p>
        </div>
      </div>
    `;

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) closeOverlay();
    });

    const list = overlay.querySelector('.hidden-access-list');
    pageButtons = SECRET_PAGES.map((page, index) => createPageButton(page, index));
    pageButtons.forEach((button) => list.appendChild(button));
    passwordInput = overlay.querySelector('#hidden-access-password');
    statusLine = overlay.querySelector('.hidden-access-status');
    labelLine = overlay.querySelector('.hidden-access-input-label');

    overlayKeyHandler = (event) => {
      if (!overlay) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
        return;
      }

      if (event.key === 'Tab') {
        event.preventDefault();
        updateSelection(selectedIndex + (event.shiftKey ? -1 : 1));
        passwordInput.focus();
        return;
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        submitPassword();
        return;
      }

      const pageIndex = SECRET_PAGES.findIndex((page) => page.key === event.key);
      if (pageIndex >= 0) {
        event.preventDefault();
        updateSelection(pageIndex);
        passwordInput.focus();
      }
    };

    document.body.appendChild(overlay);
    document.addEventListener('keydown', overlayKeyHandler);
    updateSelection(0);
    passwordInput.focus();
  }

  function handleKeywordEvent(event) {
    if (overlay || isTypingTarget(document.activeElement) || event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }

    if (event.key.length !== 1) return;
    if (!/^[a-z0-9]$/i.test(event.key)) {
      resetBufferSoon();
      return;
    }

    buffer = `${buffer}${event.key.toLowerCase()}`.slice(-maxBufferLength);
    resetBufferSoon();

    if (buffer === TRIGGER_KEYWORD) {
      window.clearTimeout(resetTimer);
      buffer = '';
      openOverlay();
    }
  }

  loadMobileStylesheet();
  window.addEventListener('keydown', handleKeywordEvent, true);

  const brandTrigger = document.querySelector('.os-brand');
  if (brandTrigger) {
    brandTrigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();

      if (brandClickTimer) {
        window.clearTimeout(brandClickTimer);
        brandClickTimer = null;
        openOverlay();
        return;
      }

      brandClickTimer = window.setTimeout(() => {
        brandClickTimer = null;
        window.location.assign(brandTrigger.href);
      }, 320);
    });
  }

  if (new URLSearchParams(window.location.search).get('access') === TRIGGER_KEYWORD) {
    window.setTimeout(openOverlay, 0);
  }
})();
