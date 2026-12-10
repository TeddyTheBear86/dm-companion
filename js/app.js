/* DM Companion — avvio, navigazione e azioni */
const App = (() => {
  const S = () => Store.s;
  const viewEl = document.getElementById('view');
  const navEl = document.getElementById('nav');
  const dialog = document.getElementById('dialog');
  const toastEl = document.getElementById('toast');
  let route = { name: 'home', sub: null };
  let draft = null; // bozza nei dialoghi (playlist o pad)

  /* ---------- utilità ---------- */
  let toastT = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }
  function applyTheme() {
    document.documentElement.dataset.theme = S().theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = S().theme === 'light' ? '#f4efe6' : '#14131a';
  }
  function mb(bytes) { return (bytes / 1048576).toFixed(1).replace('.', ',') + ' MB'; }

  /* ---------- navigazione ---------- */
  function parseHash() {
    const parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    const name = ['home', 'gioco', 'musiche', 'impostazioni'].includes(parts[0]) ? parts[0] : 'home';
    return { name, sub: parts[1] || null };
  }
  function render(keepScroll = true) {
    const scrolls = keepScroll ? [...viewEl.querySelectorAll('.scroll')].map((el) => el.scrollTop) : [];
    let html = '';
    if (route.name === 'home') html = Views.home();
    else if (route.name === 'gioco') html = Views.game();
    else if (route.name === 'musiche') html = Views.music();
    else html = Views.settings(route.sub);
    viewEl.innerHTML = html;
    if (keepScroll) viewEl.querySelectorAll('.scroll').forEach((el, i) => { if (scrolls[i] != null) el.scrollTop = scrolls[i]; });
    navEl.hidden = route.name === 'home';
    if (!navEl.hidden) navEl.innerHTML = Views.navbar(route.name);
    if (route.name === 'impostazioni') updateSpace();
  }
  function onRoute() {
    const prev = route.name + '/' + route.sub;
    route = parseHash();
    render(prev === route.name + '/' + route.sub);
    if (route.name !== 'home') viewEl.focus({ preventScroll: true });
  }

  /* Aggiorna solo il player e l'evidenziazione dei brani (non tocca la posizione del testo) */
  function refreshPlayer() {
    document.querySelectorAll('.player').forEach((el) => { el.outerHTML = Views.player(); });
    const cur = S().current.trackId;
    document.querySelectorAll('[data-action="play-track"]').forEach((b) => {
      const row = b.closest('.trk') || b;
      row.classList.toggle('now', b.dataset.id === cur);
    });
    if (route.name === 'gioco') {
      const lp = document.querySelector('.list-panel');
      const { pl } = Player.current();
      if (lp && pl && !lp.querySelector(`[data-pl="${pl.id}"]`) && pl.tracks.length) render();
    }
  }

  async function updateSpace() {
    const box = document.getElementById('space-meter');
    if (!box) return;
    const est = await DB.estimate();
    if (!est || !est.quota) { box.querySelector('span:last-child').textContent = 'n/d'; return; }
    box.querySelector('.row span:last-child').textContent = mb(est.usage || 0) + ' di ' + (est.quota > 2 ** 30 ? (est.quota / 2 ** 30).toFixed(1).replace('.', ',') + ' GB' : mb(est.quota));
    box.querySelector('.meter > div').style.width = Math.min(100, ((est.usage || 0) / est.quota) * 100).toFixed(1) + '%';
  }

  /* ---------- YouTube ---------- */
  function parseYt(raw) {
    let u;
    try { u = new URL(raw.trim()); } catch (e) { return null; }
    const host = u.hostname.replace(/^www\.|^m\.|^music\./, '');
    if (host !== 'youtube.com' && host !== 'youtu.be' && host !== 'youtube-nocookie.com') return null;
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (u.searchParams.get('v')) id = u.searchParams.get('v');
    else {
      const m = u.pathname.match(/\/(embed|shorts|live|v)\/([\w-]{6,})/);
      if (m) id = m[2];
    }
    const list = u.searchParams.get('list');
    if (id && /^[\w-]{6,}$/.test(id)) return { ytId: id };
    if (list && /^[\w-]{6,}$/.test(list)) return { ytList: list };
    return null;
  }
  async function ytTitle(url) {
    try {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), 4000);
      const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url), { signal: ctrl.signal });
      if (r.ok) { const j = await r.json(); if (j && j.title) return j.title; }
    } catch (e) {}
    return null;
  }

  /* ---------- import file ---------- */
  async function importFiles(files) {
    const pl = Store.playlist(App.importTarget || S().selPl) || S().playlists[0];
    if (!pl || !files.length) return;
    let ok = 0;
    toast('Importazione in corso…');
    for (const f of files) {
      if (f.type && !f.type.startsWith('audio/') && !/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i.test(f.name)) continue;
      const fileId = Store.uid();
      try {
        await DB.put(fileId, f);
        pl.tracks.push({ id: Store.uid(), title: f.name.replace(/\.[^.]+$/, ''), src: 'local', fileId, size: mb(f.size) });
        ok++;
      } catch (e) {
        toast('Spazio insufficiente o errore nel salvataggio di ' + f.name);
      }
    }
    Store.save();
    DB.persist();
    render();
    toast(ok ? `${ok} ${ok === 1 ? 'brano aggiunto' : 'brani aggiunti'} a «${pl.name}»` : 'Nessun file audio riconosciuto');
  }

  async function removeTrack(plId, trackId) {
    const pl = Store.playlist(plId);
    if (!pl) return;
    const tr = pl.tracks.find((t) => t.id === trackId);
    if (!tr) return;
    Player.stopIfTrack(trackId);
    pl.tracks = pl.tracks.filter((t) => t.id !== trackId);
    if (tr.fileId) { try { await DB.del(tr.fileId); } catch (e) {} }
    Store.save();
    render();
    toast('Brano eliminato');
  }

  /* ---------- dialoghi ---------- */
  const COLORS = ['amber', 'red', 'green', 'blue', 'purple'];
  function colorsHTML(sel) {
    return `<div class="colors" role="group" aria-label="Colore">${COLORS.map((c) => `<button type="button" data-action="dlg-color" data-c="${c}" aria-pressed="${c === sel}" aria-label="${c}" style="background: ${TINTS[c][1]}"></button>`).join('')}</div>`;
  }
  function openDialog(html) {
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    const first = dialog.querySelector('input:not([type=file]):not([type=checkbox])');
    if (first) setTimeout(() => first.focus(), 50);
  }
  function closeDialog() { if (dialog.open) dialog.close(); draft = null; }
  dialog.addEventListener('close', () => { draft = null; });

  function plDialog(pl, confirmDelete = false) {
    draft = { kind: 'pl', id: pl.id, color: draft && draft.kind === 'pl' ? draft.color : pl.color };
    openDialog(`<h2>Playlist</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(pl.name)}" maxlength="40"></label>
        <div class="field"><span>Colore</span>${colorsHTML(draft.color)}</div>
      </div>
      <div class="dlg-actions">
        ${S().playlists.length > 1 ? `<button type="button" class="btn danger" data-action="pl-delete" style="margin-right: auto">${confirmDelete ? 'Confermi? Tocca ancora' : 'Elimina'}</button>` : ''}
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="pl-save">Salva</button>
      </div>`);
    draft.confirm = confirmDelete;
  }

  function padDialog(i) {
    const bank = S().banks[S().bank];
    const p = bank.pads[i];
    draft = { kind: 'pad', i, file: null, loop: p ? p.loop : false };
    openDialog(`<h2>${p ? 'Modifica pad' : 'Nuovo pad'}</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(p ? p.name : '')}" placeholder="Es. Spade" maxlength="24"></label>
        <div class="field"><span>Suono</span>
          <div class="row"><span class="grow ellipsis muted" id="dlg-file">${p && p.fileId ? 'Suono assegnato' : 'Nessun suono'}</span>
          <label class="btn">${icon('folder', 18)} Scegli file<input type="file" accept="audio/*" data-input="pad-file" class="sr"></label></div>
        </div>
        <label class="check-row"><span>Ripeti in loop (per suoni d'ambiente)</span><input type="checkbox" id="dlg-loop"${p && p.loop ? ' checked' : ''}></label>
      </div>
      <div class="dlg-actions">
        ${p ? '<button type="button" class="btn danger" data-action="pad-remove" style="margin-right: auto">Svuota pad</button>' : ''}
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="pad-save">Salva</button>
      </div>`);
  }

  /* ---------- trascinamento dei brani ---------- */
  function startDrag(handle, e) {
    const row = handle.closest('.trk');
    const list = document.getElementById('track-list');
    if (!row || !list) return;
    e.preventDefault();
    row.classList.add('dragging');
    // Ascolto su tutto il documento: spostare la riga nel DOM farebbe perdere la "cattura" del dito
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      ev.preventDefault();
      const rows = [...list.querySelectorAll('.trk')].filter((r) => r !== row);
      const after = rows.find((r) => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; }) || null;
      if (row.nextElementSibling !== after && !(after === null && row === list.lastElementChild)) list.insertBefore(row, after);
      const lb = list.getBoundingClientRect();
      if (ev.clientY < lb.top + 30) list.scrollTop -= 8; else if (ev.clientY > lb.bottom - 30) list.scrollTop += 8;
    };
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      row.classList.remove('dragging');
      const pl = Store.playlist(S().selPl);
      const order = [...list.querySelectorAll('.trk')].map((r) => r.dataset.track);
      pl.tracks.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      Store.save();
      render();
    };
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  }

  /* ---------- barra di avanzamento ---------- */
  function startSeek(bar, e) {
    const at = (ev) => { const r = bar.getBoundingClientRect(); Player.seek((ev.clientX - r.left) / r.width); };
    bar.setPointerCapture(e.pointerId);
    at(e);
    const move = (ev) => at(ev);
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
  }

  /* ---------- azioni ---------- */
  const actions = {
    soon: (el) => toast(`«${el.dataset.what}» arriva in una prossima versione`),
    go: (el) => { location.hash = el.dataset.to; },
    theme: () => { S().theme = S().theme === 'light' ? 'dark' : 'light'; Store.save(); applyTheme(); render(); },
    scene: (el) => {
      const n = Store.ADVENTURE.scenes.length;
      S().scene = Math.max(0, Math.min(n - 1, S().scene + +el.dataset.d));
      Store.save(); render(false);
    },
    'text-size': (el) => { S().storySize = Math.max(15, Math.min(28, S().storySize + +el.dataset.d)); Store.save(); render(); },
    hp: (el) => {
      const c = S().pcs.find((x) => x.id === el.dataset.id);
      if (!c) return;
      c.hp = Math.max(0, Math.min(c.max, c.hp + +el.dataset.d));
      Store.save(); render();
    },
    toggle: () => Player.toggle(),
    prev: () => Player.prev(),
    next: () => Player.next(),
    repeat: () => { S().repeat = !S().repeat; Store.save(); refreshPlayer(); },
    shuffle: () => { S().shuffle = !S().shuffle; Store.save(); refreshPlayer(); },
    'play-track': (el) => Player.play(el.dataset.pl, el.dataset.id),
    'yt-close': () => Player.ytClose(),
    'sel-pl': (el) => { S().selPl = el.dataset.id; App.importTarget = el.dataset.id; Store.save(); render(); },
    'new-pl': () => {
      const pl = { id: Store.uid(), name: 'Nuova playlist', color: COLORS[S().playlists.length % COLORS.length], tracks: [] };
      S().playlists.push(pl); S().selPl = pl.id; Store.save(); render(); plDialog(pl);
    },
    'edit-pl': () => { const pl = Store.playlist(S().selPl); if (pl) plDialog(pl); },
    'dlg-color': (el) => {
      if (!draft) return;
      draft.color = el.dataset.c;
      dialog.querySelectorAll('[data-action="dlg-color"]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === draft.color));
    },
    'dlg-close': () => closeDialog(),
    'pl-save': () => {
      const pl = Store.playlist(draft.id);
      const name = dialog.querySelector('#dlg-name').value.trim();
      if (pl) { pl.name = name || pl.name; pl.color = draft.color; }
      Store.save(); closeDialog(); render();
    },
    'pl-delete': async () => {
      const pl = Store.playlist(draft.id);
      if (!pl) return;
      if (!draft.confirm) { draft.color = dialog.querySelector('[aria-pressed="true"]')?.dataset.c || pl.color; plDialog(pl, true); return; }
      for (const t of pl.tracks) { Player.stopIfTrack(t.id); if (t.fileId) { try { await DB.del(t.fileId); } catch (e) {} } }
      S().playlists = S().playlists.filter((p) => p.id !== pl.id);
      S().selPl = S().playlists[0] ? S().playlists[0].id : null;
      Store.save(); closeDialog(); render(); toast('Playlist eliminata');
    },
    'rm-track': (el) => removeTrack(S().selPl, el.dataset.id),
    'del-track': (el) => removeTrack(el.dataset.pl, el.dataset.id),
    'edit-pads': () => { App.editingPads = !App.editingPads; render(); },
    bank: (el) => { S().bank = +el.dataset.i; Store.save(); render(); },
    pad: (el) => {
      const i = +el.dataset.i;
      if (App.editingPads) { padDialog(i); return; }
      FX.trigger(S().bank, i);
    },
    'pad-save': async () => {
      const bank = S().banks[S().bank];
      const name = dialog.querySelector('#dlg-name').value.trim();
      const loop = dialog.querySelector('#dlg-loop').checked;
      const old = bank.pads[draft.i];
      if (!name) { dialog.querySelector('#dlg-name').classList.add('err'); toast('Dai un nome al pad'); return; }
      const pad = old ? { ...old } : { name, loop, fileId: null };
      pad.name = name; pad.loop = loop;
      if (draft.file) {
        const fid = Store.uid();
        try { await DB.put(fid, draft.file); } catch (e) { toast('Spazio insufficiente per il file'); return; }
        if (old && old.fileId) { FX.stopKey(S().bank + '-' + draft.i); try { await DB.del(old.fileId); } catch (e) {} }
        pad.fileId = fid;
        DB.persist();
      }
      if (old && old.loop !== loop) FX.stopKey(S().bank + '-' + draft.i);
      bank.pads[draft.i] = pad;
      Store.save(); closeDialog(); render();
    },
    'pad-remove': async () => {
      const bank = S().banks[S().bank];
      const old = bank.pads[draft.i];
      FX.stopKey(S().bank + '-' + draft.i);
      if (old && old.fileId) { try { await DB.del(old.fileId); } catch (e) {} }
      bank.pads[draft.i] = null;
      Store.save(); closeDialog(); render();
    },
    'stop-fx': () => { FX.stopAll(); toast('Effetti fermati'); },
    'add-yt': async () => {
      const input = document.getElementById('yt-url');
      const url = input.value;
      const parsed = parseYt(url);
      if (!parsed) { input.classList.add('err'); toast('Questo non sembra un link di YouTube'); return; }
      const pl = Store.playlist(App.importTarget || S().selPl) || S().playlists[0];
      const custom = (document.getElementById('yt-name') || {}).value;
      const title = (custom && custom.trim()) || (await ytTitle(url)) || (parsed.ytList ? 'Playlist YouTube' : 'Video YouTube');
      pl.tracks.push({ id: Store.uid(), title, src: 'yt', ...parsed, url: url.trim() });
      Store.save(); render();
      toast(`Link aggiunto a «${pl.name}»`);
    },
    reset: (el) => {
      if (el.dataset.sure) { Store.reset(); return; }
      el.dataset.sure = '1';
      el.textContent = 'Sicuro? Tocca di nuovo per azzerare tutto';
    }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.dataset.action === 'seek') return;
    const fn = actions[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('[data-handle]');
    if (h) return startDrag(h, e);
    const bar = e.target.closest('[data-action="seek"]');
    if (bar) startSeek(bar, e);
  });
  document.addEventListener('keydown', (e) => {
    const bar = e.target.closest && e.target.closest('[data-action="seek"]');
    if (bar && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const t = Player.time;
      if (t.dur) Player.seek((t.cur + (e.key === 'ArrowRight' ? 10 : -10)) / t.dur);
    }
  });
  document.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.input;
    if (k === 'music-vol') Player.setVol(+e.target.value);
    if (k === 'fx-vol') FX.setVol(+e.target.value);
  });
  document.addEventListener('change', (e) => {
    const k = e.target.dataset && e.target.dataset.input;
    if (k === 'import-target') {
      App.importTarget = e.target.value;
      document.querySelectorAll('[data-input="import-target"]').forEach((s) => { s.value = e.target.value; });
    }
    if (k === 'import-files') { importFiles([...e.target.files]); e.target.value = ''; }
    if (k === 'pad-file' && draft) {
      const f = e.target.files[0];
      if (f) { draft.file = f; const l = dialog.querySelector('#dlg-file'); l.textContent = f.name; l.classList.remove('muted'); }
    }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'yt-url') e.target.classList.remove('err'); });

  /* ---------- avvio ---------- */
  function start() {
    applyTheme();
    Player.onChange(refreshPlayer);
    window.addEventListener('hashchange', onRoute);
    if (!location.hash) history.replaceState(null, '', '#/home');
    onRoute();
    Player.restore();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  return { start, toast, render, editingPads: false, importTarget: null };
})();

App.start();
