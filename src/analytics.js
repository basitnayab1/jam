(() => {
  const id = '__MEASUREMENT_ID__';
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  const productionHost = ['www.quicktvpakage.uk', 'quicktvpakage.uk'].includes(window.location.hostname);
  const preferenceKey = 'quicktv-analytics-consent-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const banner = document.querySelector('[data-analytics-banner]');
  let enabled = false, loaded = false;
  function savedChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(preferenceKey));
      if (choice && ['granted', 'denied'].includes(choice.value) && Number.isFinite(choice.at) && Date.now() - choice.at >= 0 && Date.now() - choice.at < lifetime) return choice.value;
    } catch {}
    return null;
  }
  function cleanUrl(value) {
    try { const url = new URL(value); return /^https?:$/.test(url.protocol) ? url.origin + url.pathname : ''; } catch { return ''; }
  }
  function send(name, params) {
    if (enabled) window.gtag('event', name, {send_to: id, ...params});
  }
  function start() {
    if (!productionHost || enabled) return;
    enabled = true;
    window['ga-disable-' + id] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    window.gtag('consent', 'update', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    window.gtag('js', new Date());
    const location = window.location.origin + window.location.pathname;
    const referrer = cleanUrl(document.referrer);
    window.gtag('config', id, {send_page_view: false, cookie_expires: 15552000, cookie_update: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: location, page_referrer: referrer});
    send('page_view', {page_location: location, page_referrer: referrer, page_title: document.title});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.dataset.analyticsTag = id;
    document.head.appendChild(script);
  }
  function stop() {
    const wasLoaded = loaded;
    enabled = false;
    window['ga-disable-' + id] = true;
    const parent = window.location.hostname.replace(/^www\./, '');
    document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]).filter(name => /^_ga(?:_|$)/.test(name)).forEach(name => {
      ['', window.location.hostname, '.' + window.location.hostname, parent, '.' + parent].forEach(domain => {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '');
      });
    });
    if (wasLoaded) window.location.reload();
  }
  function choose(value) {
    try { localStorage.setItem(preferenceKey, JSON.stringify({value, at: Date.now()})); } catch {}
    if (banner) banner.hidden = true;
    if (value === 'granted') start(); else stop();
  }
  document.querySelectorAll('[data-analytics-choice]').forEach(button => button.addEventListener('click', () => choose(button.dataset.analyticsChoice)));
  document.querySelectorAll('[data-cookie-settings]').forEach(button => button.addEventListener('click', () => {
    if (banner) { banner.hidden = false; banner.querySelector('button')?.focus(); }
  }));
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey && loaded && savedChoice() !== 'granted') window.location.reload();
  });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || !enabled) return;
    const url = new URL(link.href, window.location.href);
    const placement = link.closest('.floating-chat') ? 'floating' : link.closest('header') ? 'header' : link.closest('footer') ? 'footer' : link.closest('.plan') ? 'package' : 'content';
    if (url.hostname === 'wa.me') send('whatsapp_click', {contact_method: 'whatsapp', link_placement: placement, page_path: window.location.pathname});
    else if (url.protocol === 'tel:') send('phone_click', {contact_method: 'phone', link_placement: placement, page_path: window.location.pathname});
  });
  const choice = savedChoice();
  if (choice === 'granted') start();
  else if (!choice && banner) banner.hidden = false;
})();
