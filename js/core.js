/* Nucleo dell'app: navigazione, azioni, finestre, avvisi */
const APP_VERSION = '2.3.1';
const App = (() => {
  const S = () => Store.s;
  const viewEl = document.getElementById('view');
  const navEl = document.getElementById('nav');
  const dialog = document.getElementById('dialog');
  const toastEl = document.getElementById('toast');
  const routes = {};
  const actions = {};
  const inputs = {};
  const changes = {};
  const downs = [];
  let route = { name: 'home', params: [], hash: '#/home' };
  let cleanup = null;
  const app = { editingPads: false, importTarget: null, draft: null, suppressClick: false };
  // la pagina aperta in questo momento (getter vero: Object.assign ne copierebbe solo il valore iniziale)
  Object.defineProperty(app, 'current', { get: () => route, enumerable: true });

  /* ---------- avvisi ---------- */
  let toastT = null;
  function toast(msg, opts = {}) {
    toastEl.innerHTML = esc(msg) + (opts.undo ? ' <button type="button" class="toast-btn" data-action="toast-undo">Annulla</button>' : '');
    app._undo = opts.undo || null;
    toastEl.classList.add('show');
    toastEl.classList.toggle('has-btn', !!opts.undo);
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.classList.remove('show'); app._undo = null; }, opts.ms || (opts.undo ? 5000 : 2600));
  }
  actions['toast-undo'] = () => { const u = app._undo; app._undo = null; toastEl.classList.remove('show'); if (u) u(); };

  /* ---------- tema e schermo acceso ---------- */
  function applyTheme() {
    document.documentElement.dataset.theme = S().theme;
    document.documentElement.dataset.font = S().font || 'serif';
    document.documentElement.style.setProperty('--story-size', (S().storySize || 19) + 'px');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = S().theme === 'light' ? '#f4efe6' : '#14131a';
  }
  let wake = null;
  async function keepAwake() {
    try {
      if (!S().settings.awake) { if (wake) { wake.release(); wake = null; } return; }
      if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wake) {
        wake = await navigator.wakeLock.request('screen');
        wake.addEventListener('release', () => { wake = null; });
      }
    } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', keepAwake);

  /* ---------- navigazione ---------- */
  function parse() {
    const parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    let name = parts[0] || 'home';
    if (!routes[name]) name = 'home';
    return { name, params: parts.slice(1), hash: '#/' + [name, ...parts.slice(1)].map(encodeURIComponent).join('/') };
  }
  function trail() { try { return JSON.parse(sessionStorage.getItem('dmc-nav') || '[]'); } catch (e) { return []; } }
  function setTrail(t) { try { sessionStorage.setItem('dmc-nav', JSON.stringify(t.slice(-40))); } catch (e) {} }
  function render(keepScroll = true) {
    const def = routes[route.name];
    const scrolls = keepScroll ? [...viewEl.querySelectorAll('.scroll')].map((el) => el.scrollTop) : [];
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    viewEl.innerHTML = def.render(route.params);
    if (keepScroll) viewEl.querySelectorAll('.scroll').forEach((el, i) => { if (scrolls[i] != null) el.scrollTop = scrolls[i]; });
    navEl.hidden = !def.nav;
    if (def.nav) navEl.innerHTML = Views.navbar(def.nav);
    if (def.mount) cleanup = def.mount(viewEl, route.params) || null;
  }
  function onRoute() {
    const prev = route.hash;
    route = parse();
    const t = trail();
    if (t[t.length - 2] === route.hash) t.pop();
    else if (t[t.length - 1] !== route.hash) t.push(route.hash);
    setTrail(t);
    app.editingPads = false;
    render(prev === route.hash);
    if (dialog.open) dialog.close();
    viewEl.focus({ preventScroll: true });
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function back(fallback) {
    const t = trail();
    if (t.length > 1) history.back();
    else location.hash = fallback || '#/home';
  }
  actions.back = (el) => back(el.dataset.fallback);
  actions.go = (el) => go(el.dataset.to);
  actions.soon = (el) => toast(`«${el.dataset.what}» arriva in una prossima versione`);

  /* ---------- finestre ---------- */
  function openDialog(html, cls) {
    dialog.className = cls || '';
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    const first = dialog.querySelector('[autofocus], input:not([type=file]):not([type=checkbox]):not([type=number])');
    if (first) setTimeout(() => first.focus(), 60);
  }
  function closeDialog() { if (dialog.open) dialog.close(); app.draft = null; }
  dialog.addEventListener('close', () => { app.draft = null; });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });
  actions['dlg-close'] = () => closeDialog();
  const val = (id) => { const el = dialog.querySelector('#' + id); return el ? el.value : ''; };

  /* Conferma in due tocchi sullo stesso bottone (se la conferma è attiva nelle impostazioni) */
  function confirmTap(el, label) {
    if (!S().settings.confirm) return true;
    if (el.dataset.sure === '1') return true;
    el.dataset.sure = '1';
    el.dataset.orig = el.innerHTML;
    el.innerHTML = label || 'Confermi? Tocca ancora';
    setTimeout(() => { if (el.isConnected && el.dataset.sure === '1') { el.dataset.sure = ''; el.innerHTML = el.dataset.orig; } }, 4000);
    return false;
  }

  /* ---------- pressione lunga ---------- */
  let lp = null;
  function startLong(el, e) {
    clearTimeout(lp && lp.t);
    const x = e.clientX, y = e.clientY;
    lp = { el, x, y, t: setTimeout(() => {
      app.suppressClick = true;
      try { navigator.vibrate && navigator.vibrate(35); } catch (err) {}
      const fn = actions[el.dataset.long];
      lp = null;
      app._longFired = true; setTimeout(() => { app._longFired = false; }, 800);
      if (fn) fn(el, e);
    }, 520) };
  }
  document.addEventListener('pointermove', (e) => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) { clearTimeout(lp.t); lp = null; } });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => { if (lp) { clearTimeout(lp.t); lp = null; } }));
  // Sul tablet Chrome apre il menu dei link prima dei 520 ms e annulla il tocco:
  // in quel caso la pressione lunga parte subito.
  function fireLong(el, e) {
    if (lp) { clearTimeout(lp.t); lp = null; }
    app.suppressClick = true;
    try { navigator.vibrate && navigator.vibrate(35); } catch (err) {}
    const fn = actions[el.dataset.long];
    if (fn) fn(el, e);
  }
  document.addEventListener('contextmenu', (e) => {
    const el = e.target.closest && e.target.closest('[data-long]');
    if (!el) return;
    e.preventDefault();
    if (lp && lp.el === el) fireLong(el, e);
    else if (!lp && e.pointerType !== 'mouse' && !app._longFired) fireLong(el, e);
  });

  /* ---------- eventi ---------- */
  document.addEventListener('click', (e) => {
    if (app.suppressClick) { app.suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
    const el = e.target.closest('[data-action]');
    if (!el || el.dataset.action === 'seek') return;
    const fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  }, true);
  document.addEventListener('pointerdown', (e) => {
    app.suppressClick = false;
    const l = e.target.closest && e.target.closest('[data-long]');
    if (l) startLong(l, e);
    for (const fn of downs) { if (fn(e) === true) return; }
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.input;
    if (k && inputs[k]) inputs[k](e.target, e);
    if (e.target.classList && e.target.classList.contains('err')) e.target.classList.remove('err');
  });
  document.addEventListener('change', (e) => {
    const k = e.target.dataset && e.target.dataset.input;
    if (k && changes[k]) changes[k](e.target, e);
  });

  /* ---------- utilità ---------- */
  const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
  function fmtDate(iso, withDay) {
    if (!iso) return 'da fissare';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    return (withDay ? GIORNI[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MESI[d.getMonth()];
  }
  function mb(bytes) { return (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
  function header(opts) {
    return `<header class="page-head">
      <div class="row" style="gap: 16px; min-width: 0">
        <button type="button" class="icon-btn boxed" data-action="back" data-fallback="${opts.fallback || '#/home'}" aria-label="Indietro">${icon('left')}</button>
        <div class="grow" style="min-width: 0">
          <div class="cap ellipsis">${esc(opts.cap || '')}</div>
          <h1 class="h-serif page-title ellipsis">${opts.titleHTML || esc(opts.title)}</h1>
        </div>
      </div>
      <div class="row head-actions">${opts.right || ''}</div>
    </header>`;
  }

  return Object.assign(app, {
    route(name, def) { routes[name] = def; },
    act(obj) { Object.assign(actions, obj); },
    onInput(obj) { Object.assign(inputs, obj); },
    onChange(obj) { Object.assign(changes, obj); },
    onDown(fn) { downs.push(fn); },
    start() {
      applyTheme();
      keepAwake();
      window.addEventListener('hashchange', onRoute);
      if (!location.hash) history.replaceState(null, '', '#/home');
      setTrail([]);
      onRoute();
    },
    render, go, back, toast, applyTheme, keepAwake,
    openDialog, closeDialog, dialog, val, confirmTap,
    fmtDate, mb, header
  });
})();
