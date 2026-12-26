'use strict';
(() => {
  const toggle = document.querySelector('[data-lp-menu-toggle]');
  const menu = document.getElementById('lp-mobile-menu');
  const theme = document.querySelector('[data-lp-theme]');
  const year = document.querySelector('[data-lp-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.classList.toggle('lp-menu-open', open);
  }
  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    menu.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', event => {
      if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 1050) setMenu(false); });
  }

  function syncTheme() {
    if (!theme) return;
    const light = document.documentElement.classList.contains('gx-light');
    theme.setAttribute('aria-label', light ? 'Dunkle Darstellung aktivieren' : 'Helle Darstellung aktivieren');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = light ? '#f7f7f9' : '#070708';
  }
  if (theme) {
    theme.addEventListener('click', () => {
      const light = document.documentElement.classList.toggle('gx-light');
      try { localStorage.setItem('ux-theme', light ? 'light' : 'dark'); } catch (_) { /* Private browsing can block storage. */ }
      syncTheme();
    });
    const system = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');
    if (system && system.addEventListener) system.addEventListener('change', event => {
      try { if (localStorage.getItem('ux-theme')) return; } catch (_) { /* Keep the system preference. */ }
      document.documentElement.classList.toggle('gx-light', event.matches);
      syncTheme();
    });
    syncTheme();
  }
})();
