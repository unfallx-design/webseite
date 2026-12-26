'use strict';
(() => {
  const ios = /iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios) return;
  document.documentElement.classList.add('ios-app-available');

  const appUrl = 'unfallxpartner://go/';
  const storeUrl = 'https://apps.apple.com/de/app/unfallx-connect/id6816758177';
  let pending;

  function offerBrowserLogin(webUrl) {
    let dialog = document.getElementById('ios-app-fallback');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'ios-app-fallback';
      dialog.className = 'ios-app-fallback';
      dialog.setAttribute('aria-labelledby', 'ios-app-fallback-title');
      dialog.innerHTML = '<div class="ios-app-fallback-inner"><span class="ios-app-fallback-kicker">UNFALLX CONNECT</span><h2 id="ios-app-fallback-title">Die App auf deinem iPhone</h2><p>Falls UNFALLX Connect nicht geöffnet wurde, lade die App im Apple App Store. Du kannst dich auch weiterhin im Browser anmelden.</p><a class="ios-app-fallback-primary" href="' + storeUrl + '">Jetzt herunterladen ↗</a><a class="ios-app-fallback-browser" href="' + webUrl + '">Im Browser anmelden →</a><button type="button" class="ios-app-fallback-close">Schließen</button></div>';
      document.body.appendChild(dialog);
      dialog.querySelector('button').addEventListener('click', () => dialog.close());
    } else {
      dialog.querySelector('.ios-app-fallback-browser').href = webUrl;
    }
    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-ios-partner-login], a[href="https://app.unfallx.com/login"], a[href="/login"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const webUrl = link.href;
    clearTimeout(pending);
    let leftPage = false;
    const onLeave = () => { leftPage = true; clearTimeout(pending); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) onLeave(); }, { once: true });
    window.addEventListener('pagehide', onLeave, { once: true });
    pending = setTimeout(() => { if (!leftPage && !document.hidden) offerBrowserLogin(webUrl); }, 1600);
    try { window.location.assign(appUrl); }
    catch (_) { clearTimeout(pending); offerBrowserLogin(webUrl); }
  });
})();
