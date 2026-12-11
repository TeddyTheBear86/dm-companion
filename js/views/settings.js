/* IMPOSTAZIONI: generale, bottoni scorciatoia, musica, personaggi, aspetto, backup */
(() => {
  const S = () => Store.s;
  const SECTIONS = [['generale', 'Generale', 'sliders'], ['scorciatoie', 'Bottoni scorciatoia', 'quote'], ['musica', 'Musica', 'music'], ['personaggi', 'Personaggi', 'users'], ['aspetto', 'Aspetto', 'sun'], ['backup', 'Backup', 'download']];
  const SC_COLORS = ['#e8d5d5', '#eadfc4', '#d6e3ea', '#edd0c4', '#dbe6d0', '#e2d8ec', '#f0e4b8', '#d9d4cc'];
  const SC_ICONS = ['lock', 'quote', 'd20s', 'swords', 'eye', 'key', 'trap', 'chat', 'map', 'skull', 'star', 'coin', 'heart', 'potion', 'shop', 'flame', 'castle', 'book', 'music', 'user', 'dice', 'crown', 'tree', 'mountain'];
  let scSel = null;
  let pcCid = null;

  const toggle = (k, label, sub) => `<label class="check-row"><span><strong>${label}</strong>${sub ? `<span class="muted" style="display: block; font-size: 12px; font-weight: 400">${sub}</span>` : ''}</span>
    <input type="checkbox" class="switch" data-input="set-toggle" data-k="${k}"${S().settings[k] ? ' checked' : ''}></label>`;
  const seg = (k, opts, cur) => `<div class="seg">${opts.map((o) => `<button type="button" data-action="set-val" data-k="${k}" data-v="${esc(o)}" aria-pressed="${o === cur}">${esc(o)}</button>`).join('')}</div>`;

  /* ---------- sezioni ---------- */
  function general() {
    const st = S().settings;
    return `<div class="pnl set-card">
      <h2 class="h-serif">Generale</h2>
      <div class="field"><span>Sistema di gioco predefinito</span>${seg('system', ['D&D 5e', 'Pathfinder 2e', 'Altro'], st.system)}</div>
      <div class="field"><span>Monete</span>${seg('coins', ['mo · ma · mr', 'oro · argento · rame'], st.coins)}</div>
      <div class="field"><span>Dadi</span>${seg('dice', ['Dadi veri', 'Dadi virtuali'], st.dice)}</div>
      <div class="field"><span>Lingua</span><div class="muted" style="font-size: 14px">Italiano</div></div>
      ${toggle('awake', 'Schermo sempre acceso', 'Il tablet non si spegne mentre l’app è aperta')}
      ${toggle('confirm', 'Chiedi conferma prima di eliminare', 'Le eliminazioni richiedono un secondo tocco')}
    </div>`;
  }

  function shortcuts() {
    const list = S().shortcuts;
    if (!list.some((x) => x.id === scSel)) scSel = list[0] ? list[0].id : null;
    const s = list.find((x) => x.id === scSel);
    return `<div class="sc-layout">
      <div class="pnl set-card">
        <h2 class="h-serif">Bottoni scorciatoia</h2>
        <p class="muted" style="margin: 0; font-size: 13px">Compaiono sopra l'editor della sessione e inseriscono un box preformattato nel testo. Trascina la maniglia per cambiarne l'ordine.</p>
        <div class="scroll" id="sc-list" style="display: flex; flex-direction: column; gap: 6px">
          ${list.map((x) => `<div class="sc-item${x.id === scSel ? ' sel' : ''}" data-sc="${x.id}">
            <button type="button" class="main" data-action="sc-pick" data-id="${x.id}"><span class="sc-ic" style="background: ${x.color}">${icon(x.icon || 'quote', 18)}</span><span class="grow ellipsis" style="font-weight: 600">${esc(x.name)}</span></button>
            <span class="icon-btn handle" data-schandle="${x.id}" aria-label="Trascina per spostare" role="img">${icon('grip', 18, 3)}</span></div>`).join('')}
        </div>
        <button type="button" class="btn dashed" data-action="sc-add" style="color: var(--amber)">${icon('plus', 18)} Aggiungi bottone</button>
      </div>
      <div class="pnl set-card scroll">
        ${s ? `<label class="field"><span>Nome del bottone</span><input class="input" data-input="sc-name" value="${esc(s.name)}" maxlength="24"></label>
          <div class="field"><span>Colore di sfondo del box</span><div class="colors">${SC_COLORS.map((c) => `<button type="button" data-action="sc-color" data-v="${c}" aria-pressed="${c === s.color}" aria-label="Colore ${c}" style="background: ${c}"></button>`).join('')}
            <label class="color-custom" aria-label="Colore personalizzato"><input type="color" data-input="sc-colorpick" value="${esc(s.color)}">${icon('plus', 16)}</label></div></div>
          <div class="field"><span>Icona</span><div class="icon-row hscroll">${SC_ICONS.map((ic) => `<button type="button" class="icon-pick" data-action="sc-icon" data-v="${ic}" aria-pressed="${ic === s.icon}" aria-label="Icona ${ic}">${icon(ic, 22, 1.7)}</button>`).join('')}</div></div>
          <label class="check-row"><span>Testo in <em>corsivo</em></span><input type="checkbox" class="switch" data-input="sc-italic"${s.italic ? ' checked' : ''}></label>
          <label class="check-row"><span>Mostra intestazione nel box</span><input type="checkbox" class="switch" data-input="sc-header"${s.header !== false ? ' checked' : ''}></label>
          <div class="field"><span>Anteprima nel testo</span>
            <div class="box sc-preview" style="background: ${s.color}; font-style: ${s.italic ? 'italic' : 'normal'}">${s.header !== false ? `<div class="box-h">${icon(s.icon || 'quote', 14)}${esc(s.name)}</div>` : ''}<div>Il testo che scrivi dentro il box apparirà così durante la sessione.</div></div></div>
          <button type="button" class="btn danger" data-action="sc-del" style="align-self: flex-start">${icon('trash', 18)} Elimina bottone</button>`
        : '<div class="empty">Nessun bottone selezionato.<br>Aggiungine uno dalla lista.</div>'}
      </div>
    </div>`;
  }

  function plOptions(selId) { return S().playlists.map((p) => `<option value="${p.id}"${p.id === selId ? ' selected' : ''}>${esc(p.name)}</option>`).join(''); }
  function music() {
    const all = [];
    S().playlists.forEach((p) => p.tracks.forEach((t) => all.push({ t, p })));
    const target = App.importTarget || S().selPl;
    return `<div class="opt-grid">
        <div class="opt pnl">
          <div class="row" style="gap: 12px"><span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-amber); color: var(--amber)">${icon('folder', 24, 1.8)}</span>
            <div class="grow"><h2 class="h-serif" style="font-size: 22px">Importa dal tablet</h2><div style="font-size: 12px; color: var(--green); font-weight: 600">Funziona anche offline</div></div></div>
          <p>Scegli i file audio dalla memoria del tablet: vengono copiati nell'app e restano disponibili senza internet.</p>
          <div class="formats"><span>MP3</span><span>M4A</span><span>OGG</span><span>WAV</span><span>FLAC</span></div>
          <div class="wrap-row" style="margin-top: auto">
            <label class="field"><span>Aggiungi alla playlist</span><select class="input" data-input="import-target">${plOptions(target)}</select></label>
            <label class="btn primary">Scegli file<input type="file" accept="audio/*" multiple data-input="import-files" class="sr"></label>
          </div>
        </div>
        <div class="opt pnl">
          <div class="row" style="gap: 12px"><span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-red); color: var(--red)">${icon('youtube', 24, 1.8)}</span>
            <div class="grow"><h2 class="h-serif" style="font-size: 22px">Link YouTube</h2><div style="font-size: 12px; color: #e0a030; font-weight: 600">Serve internet</div></div></div>
          <p>Incolla il link di un video o di una playlist: si ascolta in streaming con il player ufficiale di YouTube.</p>
          <div class="wrap-row"><label class="field"><span>Link</span><input class="input" id="yt-url" type="url" inputmode="url" placeholder="https://www.youtube.com/watch?v=…"></label><label class="field"><span>Titolo (facoltativo)</span><input class="input" id="yt-name" maxlength="60" placeholder="Es. Battaglia epica"></label></div>
          <div class="wrap-row" style="margin-top: auto">
            <label class="field"><span>Aggiungi alla playlist</span><select class="input" data-input="import-target">${plOptions(target)}</select></label>
            <button type="button" class="btn" data-action="add-yt" style="background: var(--red); border-color: var(--red); color: var(--ink)">Aggiungi link</button>
          </div>
        </div>
      </div>
      <div class="pnl lib">
        <div class="row" style="gap: 16px; flex-wrap: wrap">
          <h2 class="h-serif grow" style="font-size: 22px">Libreria musicale <span style="font-family: var(--sans); font-size: 13px; color: var(--muted); font-weight: 500">· ${all.length} brani</span></h2>
          <div style="width: 240px" id="space-meter"><div class="row muted" style="justify-content: space-between; font-size: 12px"><span>Spazio usato</span><span>…</span></div><div class="meter"><div style="width: 0"></div></div></div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px">
          ${all.length ? all.map(({ t, p }) => `<div class="lib-row">
            <span class="src ${t.src === 'yt' ? 'yt' : 'local'}" style="width: 62px; text-align: center">${t.src === 'yt' ? 'YouTube' : 'Locale'}</span>
            <span class="grow ellipsis" style="font-weight: 600; font-size: 14px">${esc(t.title)}</span>
            <span class="muted ellipsis hide-narrow" style="font-size: 13px; max-width: 160px">${esc(p.name)}</span>
            <span class="muted" style="font-size: 13px; width: 64px; text-align: right">${t.src === 'yt' ? 'stream' : esc(t.size || '')}</span>
            <button type="button" class="icon-btn" data-action="del-track" data-pl="${p.id}" data-id="${t.id}" aria-label="Elimina ${esc(t.title)}">${icon('trash', 18)}</button>
          </div>`).join('') : '<div class="empty">Ancora nessun brano. Importa i tuoi file audio o aggiungi un link YouTube.</div>'}
        </div>
      </div>`;
  }

  function characters() {
    const camps = S().campaigns;
    const c = Store.campaign(pcCid) || Store.curCampaign();
    if (!c) return '<div class="pnl set-card"><div class="empty">Crea prima una campagna.</div></div>';
    pcCid = c.id;
    return `<div class="pnl set-card">
      <div class="row" style="flex-wrap: wrap; gap: 10px"><h2 class="h-serif grow">Personaggi dei giocatori</h2>
        <select class="input" style="width: auto" data-input="pc-camp">${camps.map((x) => `<option value="${x.id}"${x.id === c.id ? ' selected' : ''}>${esc(x.title)}</option>`).join('')}</select></div>
      <p class="muted" style="margin: 0; font-size: 13px">Gruppo di «${esc(c.title)}»: compaiono nella schermata di gioco, nel combattimento e nella galassia.</p>
      <div class="pc-table">
        <div class="pc-r head"><span>Nome</span><span>Classe e livello</span><span>PF max</span><span>CA</span><span></span></div>
        ${c.pcs.map((p) => `<div class="pc-r">
          <input class="input" aria-label="Nome" data-input="pc-f" data-id="${p.id}" data-k="name" value="${esc(p.name)}">
          <input class="input" aria-label="Classe e livello" data-input="pc-f" data-id="${p.id}" data-k="cls" value="${esc(p.cls)}" placeholder="Es. Ranger 5">
          <input class="input" type="number" min="1" aria-label="PF massimi" data-input="pc-f" data-id="${p.id}" data-k="max" value="${p.max}">
          <input class="input" type="number" min="1" aria-label="Classe armatura" data-input="pc-f" data-id="${p.id}" data-k="ca" value="${p.ca}">
          <button type="button" class="icon-btn" data-action="pc-del" data-id="${p.id}" aria-label="Elimina ${esc(p.name)}" style="color: var(--red)">${icon('trash', 18)}</button></div>`).join('') || '<div class="empty">Nessun personaggio.</div>'}
      </div>
      <button type="button" class="btn dashed" data-action="pc-add" style="color: var(--amber); align-self: flex-start">${icon('plus', 18)} Aggiungi personaggio</button>
    </div>`;
  }

  function look() {
    const light = S().theme === 'light';
    return `<div class="look-grid"><div class="pnl set-card">
      <h2 class="h-serif">Aspetto</h2>
      <div class="field"><span>Tema</span><div class="seg"><button type="button" data-action="set-theme" data-v="dark" aria-pressed="${!light}">${icon('moon', 16)} Scuro</button><button type="button" data-action="set-theme" data-v="light" aria-pressed="${light}">${icon('sun', 16)} Chiaro</button></div></div>
      <div class="field"><span>Carattere dell'avventura</span><div class="seg"><button type="button" data-action="set-font" data-v="serif" aria-pressed="${S().font !== 'sans'}" style="font-family: var(--serif-face)">Garamond</button><button type="button" data-action="set-font" data-v="sans" aria-pressed="${S().font === 'sans'}">Inter</button></div></div>
      <div class="field"><span>Dimensione del testo</span><div class="row"><button type="button" class="icon-btn boxed" data-action="text-size" data-d="-1" aria-label="Più piccolo">−</button><strong style="min-width: 40px; text-align: center">${S().storySize}</strong><button type="button" class="icon-btn boxed" data-action="text-size" data-d="1" aria-label="Più grande">+</button></div></div>
      <button type="button" class="btn danger" data-action="reset" style="align-self: flex-start; margin-top: auto">${icon('trash', 18)} Azzera tutti i dati dell'app</button>
    </div>
    <div class="pnl set-card"><div class="cap">Anteprima</div>
      <div class="story-preview"><h2>Scena 2 — La sala delle urne</h2><p>La porta cede con un gemito. Davanti a voi si apre una sala bassa, colma di urne di pietra.</p></div>
      <div class="row" style="gap: 8px"><span class="btn primary small">Bottone principale</span><span class="pill" aria-pressed="true">Selezionato</span></div>
    </div></div>`;
  }

  function backup() {
    const last = S().lastLightBackup;
    const autos = S().backups || [];
    return `<div class="opt-grid">
      <div class="opt pnl">
        <div class="row" style="gap: 12px"><span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-green); color: var(--green)">${icon('download', 24, 1.8)}</span>
          <div class="grow"><h2 class="h-serif" style="font-size: 22px">Backup leggero</h2><div class="muted" style="font-size: 12px">Testi, PNG, galassia, playlist e impostazioni · senza audio</div></div></div>
        ${toggle('autoBackup', 'Copia automatica nel tablet', 'Qualche minuto dopo ogni modifica l’app salva una copia di sicurezza (tiene le ultime 5)')}
        <div class="muted" style="font-size: 13px">${last ? 'Ultima copia automatica: ' + new Date(last).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Nessuna copia automatica ancora.'}</div>
        ${autos.length ? `<div class="bk-list">${autos.map((b) => `<div class="lib-row"><span class="grow" style="font-size: 14px">${new Date(b.date).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span><span class="muted" style="font-size: 12px">${(b.size / 1024).toFixed(0)} KB</span>
          <button type="button" class="btn small" data-action="bk-auto-restore" data-id="${b.id}">Ripristina</button></div>`).join('')}</div>` : ''}
        <div class="wrap-row" style="margin-top: auto"><button type="button" class="btn primary" data-action="bk-light">${icon('download', 18)} Scarica backup leggero</button></div>
        <div class="hint">Le copie automatiche restano nel tablet: scarica ogni tanto il file e mettilo su Google Drive. Il salvataggio diretto su Drive arriverà con la prossima versione.</div>
      </div>
      <div class="opt pnl">
        <div class="row" style="gap: 12px"><span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-amber); color: var(--amber)">${icon('folder', 24, 1.8)}</span>
          <div class="grow"><h2 class="h-serif" style="font-size: 22px">Backup completo</h2><div class="muted" style="font-size: 12px">Tutto, compresi musiche ed effetti</div></div></div>
        <p>Si fa a mano ogni tanto e viene salvato nei Download del tablet.</p>
        <div class="row" style="justify-content: space-between"><span class="cap">Peso stimato</span><strong id="bk-size">…</strong></div>
        <div class="wrap-row" style="margin-top: auto">
          <button type="button" class="btn primary" data-action="bk-full">Crea backup completo</button>
          <label class="btn">${icon('upload', 18)} Ripristina da file<input type="file" accept=".json,.zip,application/json,application/zip" data-input="bk-restore" class="sr"></label>
        </div>
        <div id="bk-msg" class="muted" style="font-size: 13px"></div>
      </div>
    </div>`;
  }

  App.route('impostazioni', {
    nav: 'impostazioni',
    render([section]) {
      const sec = SECTIONS.find((s) => s[0] === section) ? section : 'generale';
      const body = { generale: general, scorciatoie: shortcuts, musica: music, personaggi: characters, aspetto: look, backup }[sec]();
      return `<div class="settings">
        <nav class="settings-menu pnl" aria-label="Sezioni delle impostazioni">
          <div class="h-serif" style="font-size: 24px; padding: 4px 8px 8px">Impostazioni</div>
          ${SECTIONS.map(([k, l, ic]) => `<a href="#/impostazioni/${k}"${k === sec ? ' aria-current="page"' : ''}>${icon(ic, 18)}<span>${l}</span></a>`).join('')}
        </nav>
        <div class="settings-body scroll">${body}</div>
      </div>`;
    },
    mount(el, [section]) {
      if (section === 'musica') updateSpace();
      if (section === 'backup') fullSize().then((b) => { const x = document.getElementById('bk-size'); if (x) x.textContent = 'circa ' + App.mb(b + 200000); });
      return null;
    }
  });

  async function updateSpace() {
    const box = document.getElementById('space-meter');
    if (!box) return;
    const est = await DB.estimate();
    if (!est || !est.quota) { box.querySelector('.row span:last-child').textContent = 'n/d'; return; }
    box.querySelector('.row span:last-child').textContent = App.mb(est.usage || 0) + ' di ' + (est.quota > 2 ** 30 ? (est.quota / 2 ** 30).toFixed(1).replace('.', ',') + ' GB' : App.mb(est.quota));
    box.querySelector('.meter > div').style.width = Math.min(100, ((est.usage || 0) / est.quota) * 100).toFixed(1) + '%';
  }

  /* ---------- musica: import e YouTube ---------- */
  function parseYt(raw) {
    let u;
    try { u = new URL(raw.trim()); } catch (e) { return null; }
    const host = u.hostname.replace(/^www\.|^m\.|^music\./, '');
    if (host !== 'youtube.com' && host !== 'youtu.be' && host !== 'youtube-nocookie.com') return null;
    let id = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (u.searchParams.get('v')) id = u.searchParams.get('v');
    else { const m = u.pathname.match(/\/(embed|shorts|live|v)\/([\w-]{6,})/); if (m) id = m[2]; }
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
  async function importFiles(files) {
    const pl = Store.playlist(App.importTarget || S().selPl) || S().playlists[0];
    if (!pl || !files.length) return;
    let ok = 0;
    App.toast('Importazione in corso…');
    for (const f of files) {
      if (f.type && !f.type.startsWith('audio/') && !/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i.test(f.name)) continue;
      const fileId = Store.uid();
      try {
        await DB.put(fileId, f);
        pl.tracks.push({ id: Store.uid(), title: f.name.replace(/\.[^.]+$/, ''), src: 'local', fileId, size: App.mb(f.size) });
        ok++;
      } catch (e) { App.toast('Spazio insufficiente o errore nel salvataggio di ' + f.name); }
    }
    Store.save(); DB.persist(); App.render();
    App.toast(ok ? `${ok} ${ok === 1 ? 'brano aggiunto' : 'brani aggiunti'} a «${pl.name}»` : 'Nessun file audio riconosciuto');
  }

  /* ---------- backup ---------- */
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  }
  const today = () => new Date().toISOString().slice(0, 10);
  function fileIds() {
    const ids = new Set();
    S().playlists.forEach((p) => p.tracks.forEach((t) => t.fileId && ids.add(t.fileId)));
    S().banks.forEach((b) => b.pads.forEach((p) => p && p.fileId && ids.add(p.fileId)));
    return [...ids];
  }
  async function fullSize() {
    let n = 0;
    for (const id of fileIds()) { try { const r = await DB.get(id); if (r) n += r.size || (r.blob && r.blob.size) || 0; } catch (e) {} }
    return n;
  }
  const lightJSON = () => { const d = Store.exportLight(); d.state.backups = []; return JSON.stringify(d); };

  // ZIP senza compressione (i file audio sono già compressi)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  async function makeZip(entries, progress) {
    const parts = [], central = [];
    let offset = 0;
    const enc = new TextEncoder();
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const data = new Uint8Array(await e.blob.arrayBuffer());
      const name = enc.encode(e.name), crc = crc32(data), size = data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true);
      parts.push(h.buffer, name, e.blob);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
      c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      central.push(c.buffer, name);
      offset += 30 + name.length + size;
      if (progress) progress(i + 1, entries.length);
    }
    const cSize = central.reduce((n, b) => n + (b.byteLength || b.length), 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true);
    end.setUint32(12, cSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
  }
  async function readZip(file) {
    const out = {};
    const dec = new TextDecoder();
    let pos = 0;
    while (pos + 30 <= file.size) {
      const h = new DataView(await file.slice(pos, pos + 30).arrayBuffer());
      if (h.getUint32(0, true) !== 0x04034b50) break;
      const size = h.getUint32(18, true), nl = h.getUint16(26, true), xl = h.getUint16(28, true);
      if (h.getUint16(8, true) !== 0) throw new Error('compressed');
      const name = dec.decode(await file.slice(pos + 30, pos + 30 + nl).arrayBuffer());
      const start = pos + 30 + nl + xl;
      out[name] = file.slice(start, start + size);
      pos = start + size;
    }
    return out;
  }
  async function restoreState(data, label) {
    if (!data || data.app !== 'DM Companion' || !data.state) throw new Error('bad');
    Store.replaceAll(data.state);
    App.toast('Ripristinato ' + label + ': riavvio…');
    setTimeout(() => location.reload(), 900);
  }
  async function restoreFile(f) {
    const msg = document.getElementById('bk-msg');
    try {
      if (/\.zip$/i.test(f.name) || f.type === 'application/zip') {
        if (msg) msg.textContent = 'Lettura del backup completo…';
        const files = await readZip(f);
        if (!files['dati.json']) throw new Error('bad');
        const data = JSON.parse(await files['dati.json'].text());
        const meta = files['audio.json'] ? JSON.parse(await files['audio.json'].text()) : {};
        let n = 0;
        for (const name of Object.keys(files)) {
          if (!name.startsWith('audio/')) continue;
          const id = name.slice(6), m = meta[id] || {};
          const blob = new File([files[name]], m.name || id, { type: m.type || '' });
          await DB.put(id, blob); n++;
          if (msg) msg.textContent = `Ripristino audio ${n}…`;
        }
        DB.persist();
        await restoreState(data, 'il backup completo');
      } else {
        await restoreState(JSON.parse(await f.text()), 'il backup leggero');
      }
    } catch (e) {
      if (msg) msg.textContent = '';
      App.toast('Questo file non è un backup di DM Companion');
    }
  }

  // Copie automatiche nel tablet (backup leggero)
  let autoT = null, lastJSON = null;
  async function autoSnapshot() {
    if (!S().settings.autoBackup) return;
    const json = lightJSON();
    if (json === lastJSON) return;
    lastJSON = json;
    const id = 'bk-' + Date.now();
    try {
      await DB.put(id, new File([json], id + '.json', { type: 'application/json' }));
      const list = (S().backups || []).slice();
      list.unshift({ id, date: Date.now(), size: json.length });
      while (list.length > 5) { const old = list.pop(); try { await DB.del(old.id); } catch (e) {} }
      S().backups = list; S().lastLightBackup = Date.now();
      Store.save();
      if (App.current.name === 'impostazioni' && App.current.params[0] === 'backup') App.render();
    } catch (e) {}
  }
  let snapshotting = false;
  Store.onSave(() => {
    if (snapshotting) return;
    clearTimeout(autoT);
    autoT = setTimeout(async () => { snapshotting = true; await autoSnapshot(); setTimeout(() => { snapshotting = false; }, 400); }, 120000);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && autoT) { clearTimeout(autoT); autoT = null; snapshotting = true; autoSnapshot().finally(() => setTimeout(() => { snapshotting = false; }, 400)); } });

  /* ---------- trascinamento dei bottoni scorciatoia ---------- */
  App.onDown((e) => {
    const h = e.target.closest && e.target.closest('[data-schandle]');
    if (!h) return false;
    const row = h.closest('.sc-item'), list = document.getElementById('sc-list');
    e.preventDefault();
    row.classList.add('dragging');
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      ev.preventDefault();
      const rows = [...list.querySelectorAll('.sc-item')].filter((r) => r !== row);
      const after = rows.find((r) => { const b = r.getBoundingClientRect(); return ev.clientY < b.top + b.height / 2; }) || null;
      if (row.nextElementSibling !== after && !(after === null && row === list.lastElementChild)) list.insertBefore(row, after);
    };
    const up = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      const order = [...list.querySelectorAll('.sc-item')].map((r) => r.dataset.sc);
      S().shortcuts.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      Store.save(); App.render();
    };
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    return true;
  });

  const sc = () => S().shortcuts.find((x) => x.id === scSel);
  App.onInput({
    'sc-name': (el) => { const s = sc(); if (s) { s.name = el.value; Store.save(); const n = document.querySelector(`[data-sc="${s.id}"] .ellipsis`); if (n) n.textContent = el.value; const p = document.querySelector('.sc-preview .box-h'); if (p) p.lastChild.textContent = el.value; } },
    'sc-colorpick': (el) => { const s = sc(); if (s) { s.color = el.value; Store.save(); App.render(); } },
    'pc-f': (el) => {
      const c = Store.campaign(pcCid), p = c && c.pcs.find((x) => x.id === el.dataset.id);
      if (!p) return;
      const k = el.dataset.k;
      if (k === 'max') { const v = Math.max(1, +el.value || 1); p.hp = Math.min(p.hp + (v - p.max), v); p.hp = Math.max(0, p.hp); p.max = v; }
      else if (k === 'ca') p.ca = +el.value || p.ca;
      else {
        if (k === 'name') { const e = c.world.entities.find((x) => x.type === 'pg' && x.name === p.name); if (e) e.name = el.value; }
        p[k] = el.value;
      }
      Store.save();
    }
  });
  App.onChange({
    'set-toggle': (el) => { S().settings[el.dataset.k] = el.checked; Store.save(); if (el.dataset.k === 'awake') App.keepAwake(); },
    'sc-italic': (el) => { const s = sc(); if (s) { s.italic = el.checked; Store.save(); App.render(); } },
    'sc-header': (el) => { const s = sc(); if (s) { s.header = el.checked; Store.save(); App.render(); } },
    'import-target': (el) => { App.importTarget = el.value; document.querySelectorAll('[data-input="import-target"]').forEach((s) => { s.value = el.value; }); },
    'import-files': (el) => { importFiles([...el.files]); el.value = ''; },
    'pc-camp': (el) => { pcCid = el.value; App.render(); },
    'bk-restore': (el) => {
      const f = el.files && el.files[0]; el.value = '';
      if (!f) return;
      App.openDialog(`<h2>Ripristinare il backup?</h2><div class="dlg-body"><p style="margin: 0">«${esc(f.name)}» sostituirà <strong>tutti</strong> i dati attuali dell'app (campagne, one shot, PNG, impostazioni${/\.zip$/i.test(f.name) ? ', musiche ed effetti' : ''}). L'operazione non si può annullare.</p></div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn danger" data-action="bk-restore-go">Ripristina</button></div>`);
      App._restoreFile = f;
    }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'yt-url') e.target.classList.remove('err'); });

  App.act({
    'set-val': (el) => { S().settings[el.dataset.k] = el.dataset.v; Store.save(); App.render(); },
    'set-theme': (el) => { S().theme = el.dataset.v; Store.save(); App.applyTheme(); App.render(); },
    'set-font': (el) => { S().font = el.dataset.v; Store.save(); App.applyTheme(); App.render(); },
    reset: (el) => { if (el.dataset.sure) { Store.reset(); return; } el.dataset.sure = '1'; el.textContent = 'Sicuro? Tocca di nuovo per azzerare tutto'; },
    'sc-pick': (el) => { scSel = el.dataset.id; App.render(); },
    'sc-add': () => {
      const s = { id: 'sc' + Store.uid(), name: 'Nuovo bottone', color: SC_COLORS[S().shortcuts.length % SC_COLORS.length], italic: false, header: true, icon: 'star' };
      S().shortcuts.push(s); scSel = s.id; Store.save(); App.render();
      setTimeout(() => { const i = document.querySelector('[data-input="sc-name"]'); if (i) { i.focus(); i.select(); } }, 50);
    },
    'sc-color': (el) => { const s = sc(); if (s) { s.color = el.dataset.v; Store.save(); App.render(); } },
    'sc-icon': (el) => { const s = sc(); if (s) { s.icon = el.dataset.v; Store.save(); App.render(); } },
    'sc-del': (el) => {
      const s = sc(); if (!s) return;
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const i = S().shortcuts.indexOf(s);
      S().shortcuts.splice(i, 1); scSel = null; Store.save(); App.render();
      App.toast(`Bottone «${s.name}» eliminato (i box già scritti restano)`, { undo: () => { S().shortcuts.splice(i, 0, s); scSel = s.id; Store.save(); App.render(); } });
    },
    'del-track': (el) => Views.removeTrack(el.dataset.pl, el.dataset.id, true),
    'add-yt': async () => {
      const input = document.getElementById('yt-url');
      const url = input.value;
      const parsed = parseYt(url);
      if (!parsed) { input.classList.add('err'); App.toast('Questo non sembra un link di YouTube'); return; }
      const pl = Store.playlist(App.importTarget || S().selPl) || S().playlists[0];
      const custom = (document.getElementById('yt-name') || {}).value;
      const title = (custom && custom.trim()) || (await ytTitle(url)) || (parsed.ytList ? 'Playlist YouTube' : 'Video YouTube');
      pl.tracks.push({ id: Store.uid(), title, src: 'yt', ...parsed, url: url.trim() });
      Store.save(); App.render();
      App.toast(`Link aggiunto a «${pl.name}»`);
    },
    'pc-add': () => {
      const c = Store.campaign(pcCid); if (!c) return;
      const p = { id: Store.uid(), name: 'Nuovo personaggio', cls: '', hp: 10, max: 10, ca: 12 };
      c.pcs.push(p);
      c.world.entities.push({ id: 'pg' + Store.uid(), type: 'pg', name: p.name, desc: 'Personaggio giocante.' });
      Store.save(); App.render();
      setTimeout(() => { const i = document.querySelector(`[data-id="${p.id}"][data-k="name"]`); if (i) { i.focus(); i.select(); } }, 50);
    },
    'pc-del': (el) => {
      const c = Store.campaign(pcCid); if (!c) return;
      const i = c.pcs.findIndex((x) => x.id === el.dataset.id); if (i < 0) return;
      if (!App.confirmTap(el, '?')) return;
      const [p] = c.pcs.splice(i, 1); Store.save(); App.render();
      App.toast(`«${p.name}» tolto dal gruppo`, { undo: () => { c.pcs.splice(i, 0, p); Store.save(); App.render(); } });
    },
    'bk-light': () => { download(new Blob([lightJSON()], { type: 'application/json' }), `dm-companion-leggero-${today()}.json`); App.toast('Backup leggero salvato nei Download'); },
    'bk-full': async (el) => {
      const msg = document.getElementById('bk-msg');
      el.disabled = true;
      try {
        const entries = [{ name: 'dati.json', blob: new Blob([lightJSON()]) }];
        const meta = {};
        for (const id of fileIds()) {
          const r = await DB.get(id);
          if (r && r.blob) { entries.push({ name: 'audio/' + id, blob: r.blob }); meta[id] = { name: r.name, type: r.type }; }
        }
        entries.splice(1, 0, { name: 'audio.json', blob: new Blob([JSON.stringify(meta)]) });
        const zip = await makeZip(entries, (i, n) => { if (msg) msg.textContent = `Preparazione ${i} di ${n}…`; });
        download(zip, `dm-companion-completo-${today()}.zip`);
        if (msg) { msg.textContent = 'Backup completo salvato nei Download (' + App.mb(zip.size) + ')'; msg.style.color = 'var(--green)'; }
      } catch (e) {
        if (msg) msg.textContent = 'Non sono riuscito a creare il backup: forse manca spazio.';
      }
      el.disabled = false;
    },
    'bk-restore-go': () => { const f = App._restoreFile; App.closeDialog(); if (f) restoreFile(f); },
    'bk-auto-restore': (el) => {
      App.openDialog(`<h2>Tornare a questa copia?</h2><div class="dlg-body"><p style="margin: 0">I testi, i PNG, la galassia e le impostazioni torneranno com'erano in quel momento. Le musiche restano.</p></div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn danger" data-action="bk-auto-go" data-id="${el.dataset.id}">Ripristina</button></div>`);
    },
    'bk-auto-go': async (el) => {
      const keep = S().backups;
      try {
        const r = await DB.get(el.dataset.id);
        const data = JSON.parse(await r.blob.text());
        data.state.backups = keep;
        App.closeDialog();
        await restoreState(data, 'la copia automatica');
      } catch (e) { App.toast('Copia non leggibile'); }
    }
  });
})();
