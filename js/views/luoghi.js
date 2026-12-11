/* LUOGHI: mappe del mondo con punti di interesse, città e luoghi importanti (condivisi con la galassia) */
(() => {
  const S = () => Store.s;
  const KINDS = {
    citta: ['Città o villaggio', '#d9a441', 't-amber', 'M3 21h18M5 21V9l3-2 3 2v12M13 21V5l3-2 3 2v16M8 12h.01M16 9h.01M16 13h.01'],
    regione: ['Regione', '#9fc98a', 't-green', 'M3 20l6-11 4 7 2-3 6 7z'],
    locanda: ['Locanda', '#e0a060', 't-amber', 'M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM15 11h2a2 2 0 0 1 0 4h-2M7 4v1M10 3v2M13 4v1'],
    negozio: ['Negozio', '#6cc4b8', 't-blue', 'M4 9l1-5h14l1 5M4 9v11h16V9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5'],
    tempio: ['Tempio o chiesa', '#b39ddb', 't-purple', 'M12 2v4M10 4h4M5 21V11l7-5 7 5v10M9 21v-5a3 3 0 0 1 6 0v5'],
    dungeon: ['Dungeon', '#d98a8a', 't-red', 'M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4 3 5v3h8v-3c1.7-1 3-2.5 3-5a7 7 0 0 0-7-7zM9 11h.01M15 11h.01M10 18v3M14 18v3'],
    altro: ['Altro', '#7fb3d5', 't-blue', 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM9.5 10a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0']
  };
  const svgp = (d, size = 18, color = 'currentColor', sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  let sel = null, mapId = null, placing = null, movedAt = 0, forcedOwner = null;
  const views = {};   // id mappa -> { z, px, py }
  let G = null;       // mappa montata

  function camp() {
    // la campagna o la one shot che stai giocando; le one shot hanno i loro luoghi ma nessuna galassia
    try { const f = sessionStorage.getItem('dmc-place-owner'); if (f) { sessionStorage.removeItem('dmc-place-owner'); forcedOwner = f; } } catch (e) {}
    const k = (forcedOwner && Store.owner(forcedOwner) ? forcedOwner : null) || Store.ownerKey();
    const c = (k && Store.owner(k)) || Store.curCampaign();
    if (c && !c.places) c.places = { maps: [], info: {} };
    if (c && !c.world && !c.locs) c.locs = [];
    return c;
  }
  const ents = (c) => (c.world ? c.world.entities : c.locs);
  const ent = (c, id) => ents(c).find((e) => e.id === id);
  const info = (c, id) => c.places.info[id] || (c.places.info[id] = { kind: 'altro', parent: null });
  const kindOf = (c, id) => KINDS[info(c, id).kind] || KINDS.altro;
  const placeIds = (c) => ents(c).filter((e) => e.type === 'luogo').map((e) => e.id);

  let sample = null;
  function sampleMap() {
    if (sample) return sample;
    const trees = [[620, 120], [660, 150], [700, 110], [740, 160], [690, 190], [760, 120], [800, 180], [720, 220], [650, 210]].map(([x, y]) => `<path d="M${x} ${y - 24}l16 30h-32z"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="700" viewBox="0 0 900 700"><rect width="900" height="700" fill="#eadcbc"/>
<path d="M0 0H360C330 60 280 90 250 150S170 250 90 260 0 300 0 300Z" fill="#a9c3c9" stroke="#7d9aa1" stroke-width="3"/>
<text x="70" y="110" font-family="Georgia,serif" font-size="26" font-style="italic" fill="#4f6a70">Mare Grigio</text>
<path d="M420 400C470 360 560 370 610 410S700 520 640 570 500 600 450 560 380 440 420 400Z" fill="#9aa786"/>
<g stroke="#6b7a58" stroke-width="2"><path d="M460 450h30M520 470h26M480 510h34M560 520h28M600 470h22M530 550h30"/></g>
<path d="M250 150C320 230 380 260 400 330S430 420 470 430" fill="none" stroke="#7d9aa1" stroke-width="5" stroke-linecap="round"/>
<g fill="#7f9a62">${trees}</g><text x="660" y="260" font-family="Georgia,serif" font-size="22" font-style="italic" fill="#5a6b45">Bosco Antico</text>
<g fill="#8c7a5c"><path d="M150 560l40-70 40 70z"/><path d="M200 590l50-90 50 90z"/><path d="M270 600l35-60 35 60z"/></g>
<text x="150" y="630" font-family="Georgia,serif" font-size="20" font-style="italic" fill="#6b5a3e">Colli di Pietra</text>
<g transform="translate(800 590)"><circle r="44" fill="none" stroke="#8a7656" stroke-width="2"/><path d="M0-54L9 0 0 54-9 0Z" fill="#8a7656"/></g>
<text x="450" y="680" text-anchor="middle" font-family="Georgia,serif" font-size="16" fill="#8a7656">Mappa di esempio · carica la tua con «Carica mappa»</text></svg>`;
    return (sample = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  }
  // le immagini stanno nel tablet (IndexedDB): si caricano dopo il disegno della pagina
  async function fillImages(root) {
    for (const el of root.querySelectorAll('[data-img]')) {
      try { const u = await DB.url(el.dataset.img); if (u && el.isConnected) el.src = u; } catch (e) {}
    }
  }
  function readSize(file) {
    return new Promise((resolve) => {
      const u = URL.createObjectURL(file), img = new Image();
      img.onload = () => { resolve(img.naturalWidth / img.naturalHeight || 1.3); URL.revokeObjectURL(u); };
      img.onerror = () => { resolve(1.3); URL.revokeObjectURL(u); };
      img.src = u;
    });
  }

  function tree(c) {
    const ids = placeIds(c), out = [];
    const walk = (parent, depth) => {
      ids.filter((id) => (info(c, id).parent && ids.includes(info(c, id).parent) ? info(c, id).parent : null) === parent)
        .sort((a, b) => ent(c, a).name.localeCompare(ent(c, b).name))
        .forEach((id) => {
          const k = kindOf(c, id);
          out.push(`<button type="button" class="lg-item${id === sel ? ' on' : ''}" data-action="lg-sel" data-id="${id}" style="padding-left: ${12 + depth * 20}px; ${id === sel ? 'border-color:' + k[1] : ''}">
            ${svgp(k[3], 18, k[1])}<span class="grow" style="min-width: 0"><span class="ellipsis" style="display: block; font-weight: 600; font-size: 14px">${esc(ent(c, id).name)}</span><span class="muted" style="font-size: 11px">${k[0]}</span></span></button>`);
          if (depth < 5) walk(id, depth + 1);
        });
    };
    walk(null, 0);
    return out.join('') || '<div class="muted" style="padding: 10px; font-size: 13px">Nessun luogo ancora: crea la prima città con «Nuovo luogo».</div>';
  }

  function detail(c) {
    const e = sel && ent(c, sel);
    if (!e) return '<div class="muted" style="margin: auto; text-align: center; font-size: 14px; line-height: 1.6">Scegli un luogo dall’elenco<br>o tocca un punto sulla mappa.</div>';
    const i = info(c, sel), k = kindOf(c, sel);
    const par = i.parent && ent(c, i.parent);
    const kids = placeIds(c).filter((id) => info(c, id).parent === sel);
    const links = c.world ? c.world.links.filter((l) => l[0] === sel || l[1] === sel) : [];
    const people = links.map((l) => ent(c, l[0] === sel ? l[1] : l[0])).filter((x) => x && x.type !== 'luogo').slice(0, 6);
    const onMap = c.places.maps.some((m) => m.pins.some((p) => p.place === sel));
    const tile = (key, label, ic, add) => i[key]
      ? `<button type="button" class="lg-tile" data-action="lg-view" data-k="${key}" aria-label="Apri ${label.toLowerCase()}"><img data-img="${i[key]}" alt=""></button>`
      : `<label class="lg-tile empty">${svgp(ic, 22)}<span>${add}</span><input type="file" accept="image/*" class="sr" data-input="lg-up" data-k="${key}"></label>`;
    return `<div class="row" style="gap: 12px; align-items: flex-start">
        <span class="lg-badge" style="background: var(--${k[2]}); color: ${k[1]}">${svgp(k[3], 24, 'currentColor', 1.8)}</span>
        <div class="grow" style="min-width: 0"><div class="cap" style="color: ${k[1]}">${k[0]}</div>
          <div class="h-serif" style="font-size: 25px; line-height: 1.15">${esc(e.name)}</div>
          ${par ? `<button type="button" class="linklike" data-action="lg-sel" data-id="${par.id}">in ${esc(par.name)}</button>` : ''}</div>
        <button type="button" class="icon-btn boxed" data-action="lg-edit" aria-label="Modifica il luogo">${icon('edit', 18)}</button>
      </div>
      <div class="lg-tiles">
        <div><div class="cap">Esterno</div>${tile('ext', 'Esterno', 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01', 'Aggiungi foto')}</div>
        <div><div class="cap">Planimetria</div>${tile('plan', 'Planimetria', 'M3 3h18v18H3zM3 12h8M11 3v6M15 12v9M15 16h6', 'Aggiungi pianta')}</div>
      </div>
      <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--soft)">${esc(e.desc || 'Nessuna descrizione.')}</p>
      ${kids.length ? `<div><div class="cap">${['citta', 'regione'].includes(i.kind) ? 'Luoghi importanti' : 'Al suo interno'}</div>
        <div class="row" style="gap: 6px; flex-wrap: wrap; margin-top: 6px">${kids.map((id) => `<button type="button" class="pill" data-action="lg-sel" data-id="${id}" style="border-color: ${kindOf(c, id)[1]}">${esc(ent(c, id).name)}</button>`).join('')}</div></div>` : ''}
      <button type="button" class="btn dashed small lg-inside" data-action="lg-new" data-parent="${sel}">+ Aggiungi un luogo qui dentro<span class="muted">locanda, negozio, tempio…</span></button>
      ${c.world ? '' : '<div class="muted" style="font-size: 12px">One shot: i luoghi restano qui, senza galassia.</div>'}
      ${!c.world ? '' : `<div class="lg-galaxy"><div class="cap" style="color: var(--purple)">Nella galassia · ${links.length} collegamenti</div>
        ${people.length ? `<div class="row" style="gap: 4px; flex-wrap: wrap">${people.map((p) => `<span class="glink">${esc(p.name)}</span>`).join('')}</div>` : ''}
        <button type="button" class="linklike" data-action="lg-galaxy" style="color: var(--purple); font-weight: 600">Vedi nella galassia →</button></div>`}
      <button type="button" class="btn" data-action="lg-place" style="margin-top: auto">${icon('pin', 18)} ${onMap ? 'Sposta sulla mappa' : 'Metti sulla mappa'}</button>`;
  }

  App.route('luoghi', {
    nav: 'luoghi',
    render() {
      const c = camp();
      if (!c) return `<div class="page">${App.header({ title: 'Luoghi', fallback: '#/gioco' })}<div class="empty pnl">Crea prima una campagna.</div></div>`;
      try {
        const f = sessionStorage.getItem('dmc-place-focus');
        if (f && ent(c, f)) { sessionStorage.removeItem('dmc-place-focus'); sel = f; const m = c.places.maps.find((mm) => mm.pins.some((p) => p.place === f)); if (m) mapId = m.id; }
      } catch (e) {}
      if (sel && !ent(c, sel)) sel = null;
      if (!sel) sel = placeIds(c)[0] || null;
      const map = c.places.maps.find((m) => m.id === mapId) || c.places.maps[0] || null;
      mapId = map ? map.id : null;
      const pins = map ? map.pins.filter((p) => ent(c, p.place)).map((p) => {
        const k = kindOf(c, p.place);
        return `<button type="button" class="lg-pin${p.place === sel ? ' on' : ''}" data-action="lg-pin" data-id="${p.place}" style="left: ${p.x}%; top: ${p.y}%" aria-label="${esc(ent(c, p.place).name)}">
          <span class="lg-drop" style="background: ${k[1]}">${svgp(k[3], 18, '#14131a', 2.2)}</span><span class="lg-plabel">${esc(ent(c, p.place).name)}</span></button>`;
      }).join('') : '';
      return `<div class="page">
        ${App.header({ cap: (c.world ? '' : 'One shot · ') + (c.title || 'Senza titolo'), title: 'Luoghi', fallback: '#/gioco', right: `
          <label class="btn">${svgp('M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14', 18, 'var(--green)')} Carica mappa<input type="file" accept="image/*" class="sr" data-input="lg-map"></label>
          <button type="button" class="btn primary" data-action="lg-new">${icon('plus', 18)} Nuovo luogo</button>` })}
        <div class="lg">
          <aside class="pnl lg-list" aria-label="Città e luoghi"><div class="h-serif" style="font-size: 22px; padding: 0 6px">Città e luoghi</div>
            <div class="scroll" style="flex: 1; display: flex; flex-direction: column; gap: 4px">${tree(c)}</div></aside>
          <section class="lg-mapcol" aria-label="Mappa">
            <div class="row lg-maps">${c.places.maps.map((m) => `<button type="button" class="pill" data-action="lg-map" data-id="${m.id}" aria-pressed="${map && m.id === map.id}">${esc(m.name)}</button>`).join('')}
              ${map ? `<button type="button" class="icon-btn" data-action="lg-mapedit" aria-label="Rinomina o elimina la mappa">${icon('edit', 16)}</button>` : ''}</div>
            <div class="lg-viewer" id="lg-viewer">
              ${map ? `<div class="lg-box${placing ? ' placing' : ''}" id="lg-box" data-ar="${map.ar || 1.3}">
                  <img ${map.sample ? `src="${sampleMap()}"` : `data-img="${map.fileId}"`} alt="Mappa: ${esc(map.name)}" draggable="false">${pins}</div>
                <div class="lg-zoom"><button type="button" class="zb" data-action="lg-zoom" data-f="1.4" aria-label="Ingrandisci la mappa">+</button>
                  <button type="button" class="zb" data-action="lg-zoom" data-f="0.714" aria-label="Rimpicciolisci la mappa">−</button>
                  <button type="button" class="zb" data-action="lg-zoom" data-f="0" aria-label="Mostra tutta la mappa">${svgp('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', 18)}</button>
                  <span class="lg-zlabel" id="lg-zlabel">100%</span></div>
                ${placing ? `<div class="lg-banner" role="status"><span class="grow">${placing === true ? 'Tocca la mappa nel punto che vuoi segnare' : 'Tocca la mappa dove si trova «' + esc(ent(c, placing).name) + '»'}</span><button type="button" class="btn small" data-action="lg-cancel">Annulla</button></div>`
                  : `<button type="button" class="btn lg-addpin" data-action="lg-addpin">${icon('plus', 18)} Punto di interesse</button>`}
                ${map.sample ? '<span class="lg-sample">Mappa di esempio</span>' : ''}`
              : '<div class="muted" style="text-align: center; line-height: 1.6">Nessuna mappa.<br>Tocca «Carica mappa» per aggiungere l’immagine del tuo mondo.</div>'}
            </div>
          </section>
          <aside class="pnl lg-detail scroll" aria-label="Scheda del luogo">${detail(c)}</aside>
        </div>
      </div>`;
    },
    mount(el) {
      fillImages(el);
      const c = camp(), viewer = el.querySelector('#lg-viewer'), box = el.querySelector('#lg-box');
      if (!c || !viewer || !box) { G = null; return null; }
      const v = views[mapId] || (views[mapId] = { z: 1, px: 0, py: 0 });
      G = { c, viewer, box, v };
      const fit = () => {
        const ar = +box.dataset.ar || 1.3, W = viewer.clientWidth, H = viewer.clientHeight;
        let w = W, h = W / ar; if (h > H) { h = H; w = H * ar; }
        box.style.width = Math.round(w) + 'px'; box.style.height = Math.round(h) + 'px';
        G.w = w; G.h = h; apply();
      };
      const ro = new ResizeObserver(fit); ro.observe(viewer); fit();

      const ptrs = new Map(); let drag = null, pinch = null;
      const rel = (e) => { const r = viewer.getBoundingClientRect(); return { x: e.clientX - (r.left + r.width / 2), y: e.clientY - (r.top + r.height / 2) }; };
      const down = (e) => {
        if (e.target.closest('button, .lg-banner')) return;
        const q = rel(e); ptrs.set(e.pointerId, q);
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: v.z, px: v.px, py: v.py, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; drag = null; }
        else if (ptrs.size === 1) drag = { x: q.x, y: q.y, px: v.px, py: v.py, moved: false };
      };
      const move = (e) => {
        if (!ptrs.has(e.pointerId)) return;
        const q = rel(e); ptrs.set(e.pointerId, q);
        if (pinch && ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          const z = clampZ(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d), k = z / pinch.z;
          setView(z, (a.x + b.x) / 2 - (pinch.cx - pinch.px) * k, (a.y + b.y) / 2 - (pinch.cy - pinch.py) * k);
          movedAt = Date.now();
        } else if (drag) {
          const dx = q.x - drag.x, dy = q.y - drag.y;
          if (!drag.moved && Math.hypot(dx, dy) < 6) return;
          drag.moved = true; movedAt = Date.now();
          setView(v.z, drag.px + dx, drag.py + dy);
        }
      };
      const up = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; if (!ptrs.size) drag = null; };
      const wheel = (e) => { e.preventDefault(); const q = rel(e); zoomAt(v.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), q.x, q.y); };
      const tap = (e) => {
        if (!placing || Date.now() - movedAt < 350 || e.target.closest('button')) return;
        const r = box.getBoundingClientRect();
        const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 10, y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 10;
        if (x < 0 || x > 100 || y < 0 || y > 100) return;
        const map = c.places.maps.find((m) => m.id === mapId);
        if (placing !== true) {
          map.pins = map.pins.filter((p) => p.place !== placing);
          map.pins.push({ id: 'p' + Store.uid(), x, y, place: placing });
          placing = null; Store.save(); App.render(); App.toast('Punto messo sulla mappa');
          return;
        }
        placing = null; App.render();
        placeDialog({ pin: { x, y } });
      };
      viewer.addEventListener('pointerdown', down);
      viewer.addEventListener('pointermove', move);
      viewer.addEventListener('pointerup', up);
      viewer.addEventListener('pointercancel', up);
      viewer.addEventListener('wheel', wheel, { passive: false });
      box.addEventListener('click', tap);
      return () => { ro.disconnect(); G = null; };
    }
  });

  const clampZ = (z) => Math.max(1, Math.min(5, z));
  function setView(z, px, py) {
    if (!G) return;
    z = clampZ(z);
    const mx = (z - 1) * (G.w || 600) / 2 + 40, my = (z - 1) * (G.h || 500) / 2 + 40;
    if (z === 1) { px = 0; py = 0; }
    Object.assign(G.v, { z, px: Math.max(-mx, Math.min(mx, px)), py: Math.max(-my, Math.min(my, py)) });
    apply();
  }
  function zoomAt(z, qx, qy) { const v = G.v, k = clampZ(z) / v.z; setView(v.z * k, qx - (qx - v.px) * k, qy - (qy - v.py) * k); }
  function apply() {
    if (!G) return;
    const v = G.v;
    G.box.style.transform = `translate(${v.px}px, ${v.py}px) scale(${v.z})`;
    G.box.style.setProperty('--k', 1 / v.z);
    const l = document.getElementById('lg-zlabel'); if (l) l.textContent = Math.round(v.z * 100) + '%';
  }

  /* ---------- finestra del luogo ---------- */
  function placeDialog(o = {}) {
    const c = camp(); if (!c) return;
    const e = o.id ? ent(c, o.id) : null, i = o.id ? info(c, o.id) : {};
    const kind = i.kind || o.kind || (o.parent ? 'locanda' : 'citta');
    App.draft = { id: o.id || null, kind, pin: o.pin || null, ext: null, plan: null, dropExt: false, dropPlan: false };
    const others = placeIds(c).filter((id) => id !== o.id).sort((a, b) => ent(c, a).name.localeCompare(ent(c, b).name));
    const parent = o.id ? i.parent || '' : o.parent || '';
    App.openDialog(`<h2>${o.id ? 'Modifica luogo' : o.pin ? 'Nuovo punto sulla mappa' : 'Nuovo luogo'}</h2><div class="dlg-body">
      ${o.pin ? `<label class="field"><span>Che luogo è?</span><select class="input" id="dlg-existing" data-input="lg-existing"><option value="">Un luogo nuovo</option>${others.map((id) => `<option value="${id}">${esc(ent(c, id).name)} (già creato)</option>`).join('')}</select></label>` : ''}
      <div class="lg-newfields">
        <div class="form2"><label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(e ? e.name : '')}" placeholder="Es. Porto Brumoso" maxlength="50" autocomplete="off"></label>
          <label class="field"><span>Si trova in</span><select class="input" id="dlg-parent"><option value="">— nessun luogo —</option>${others.map((id) => `<option value="${id}"${id === parent ? ' selected' : ''}>${esc(ent(c, id).name)} (${kindOf(c, id)[0]})</option>`).join('')}</select></label></div>
        <div class="field"><span>Tipo</span><div class="row" style="gap: 6px; flex-wrap: wrap">${Object.keys(KINDS).map((k) => `<button type="button" class="pill" data-action="dlg-pick" data-k="kind" data-v="${k}" aria-pressed="${k === kind}">${svgp(KINDS[k][3], 16, KINDS[k][1])}${KINDS[k][0]}</button>`).join('')}</div></div>
        <label class="field"><span>Descrizione</span><textarea class="input area" id="dlg-desc" rows="3" placeholder="Com’è, chi ci vive, cosa si trova qui…">${esc(e ? e.desc || '' : '')}</textarea></label>
        <div class="form2">
          <div class="field"><span>Foto dell'esterno</span><label class="lg-tile empty small" id="dlg-ext-tile">${i.ext ? `<img data-img="${i.ext}" alt="">` : '<span>Scegli un’immagine</span>'}<input type="file" accept="image/*" class="sr" data-input="lg-fimg" data-k="ext"></label></div>
          <div class="field"><span>Planimetria</span><label class="lg-tile empty small" id="dlg-plan-tile">${i.plan ? `<img data-img="${i.plan}" alt="">` : '<span>Scegli un’immagine</span>'}<input type="file" accept="image/*" class="sr" data-input="lg-fimg" data-k="plan"></label></div>
        </div>
      </div>
    </div><div class="dlg-actions">
      ${o.id ? '<button type="button" class="btn danger" data-action="lg-del" style="margin-right: auto">Elimina luogo</button>' : ''}
      <button type="button" class="btn" data-action="dlg-close">Annulla</button>
      <button type="button" class="btn primary" data-action="lg-save" id="dlg-save">${o.id ? 'Salva' : 'Crea luogo'}</button></div>`, 'wide');
    fillImages(App.dialog);
    if (!o.id && !o.pin) setTimeout(() => { const n = App.dialog.querySelector('#dlg-name'); if (n) n.focus(); }, 60);
  }
  function setParent(c, id, parent) {
    info(c, id).parent = parent || null;
    if (!c.world) return;
    c.world.links = c.world.links.filter((l) => !(l[0] === id && l[2] === 'si trova in'));
    if (parent && !c.world.links.some((l) => (l[0] === id && l[1] === parent) || (l[0] === parent && l[1] === id))) c.world.links.push([id, parent, 'si trova in']);
  }

  App.onChange({
    'lg-map': async (el) => {
      const f = el.files && el.files[0]; el.value = '';
      const c = camp(); if (!f || !c) return;
      const fid = 'img' + Store.uid();
      try { await DB.put(fid, f); } catch (e) { App.toast('Spazio insufficiente per l’immagine'); return; }
      DB.persist();
      const m = { id: 'm' + Store.uid(), name: f.name.replace(/\.[^.]+$/, '') || 'Nuova mappa', fileId: fid, ar: await readSize(f), pins: [] };
      c.places.maps.push(m); mapId = m.id; Store.save(); App.render();
      App.toast('Mappa caricata: tocca «Punto di interesse» per segnare i luoghi');
    },
    'lg-up': async (el) => {
      const f = el.files && el.files[0]; el.value = '';
      const c = camp(); if (!f || !c || !sel) return;
      const fid = 'img' + Store.uid();
      try { await DB.put(fid, f); } catch (e) { App.toast('Spazio insufficiente per l’immagine'); return; }
      DB.persist();
      info(c, sel)[el.dataset.k] = fid; Store.save(); App.render();
    },
    'lg-fimg': (el) => {
      const f = el.files && el.files[0]; el.value = '';
      if (!f || !App.draft) return;
      App.draft[el.dataset.k] = f;
      const t = App.dialog.querySelector(`#dlg-${el.dataset.k}-tile`);
      const old = t.querySelector('img, span'); if (old) old.remove();
      const img = document.createElement('img'); img.alt = ''; img.src = URL.createObjectURL(f); t.prepend(img);
    },
    'lg-existing': (el) => {
      const nf = App.dialog.querySelector('.lg-newfields'); nf.hidden = !!el.value;
      App.dialog.querySelector('#dlg-save').textContent = el.value ? 'Aggiungi punto' : 'Crea luogo';
    }
  });

  App.act({
    'lg-sel': (el) => { sel = el.dataset.id; placing = null; const c = camp(); const m = c.places.maps.find((mm) => mm.pins.some((p) => p.place === sel)); if (m) mapId = m.id; App.render(); },
    'lg-pin': (el) => { if (Date.now() - movedAt < 350) return; sel = el.dataset.id; placing = null; App.render(); },
    'lg-map': (el) => { mapId = el.dataset.id; placing = null; App.render(); },
    'lg-zoom': (el) => { if (!G) return; const f = +el.dataset.f; if (!f) setView(1, 0, 0); else zoomAt(G.v.z * f, 0, 0); },
    'lg-addpin': () => { placing = true; App.render(); },
    'lg-cancel': () => { placing = null; App.render(); },
    'lg-place': () => {
      const c = camp();
      if (!c.places.maps.length) { App.toast('Carica prima una mappa'); return; }
      placing = sel; App.render();
    },
    'lg-new': (el) => placeDialog({ parent: el.dataset.parent || (sel && ['citta', 'regione'].includes(info(camp(), sel).kind) ? sel : '') }),
    'lg-edit': () => sel && placeDialog({ id: sel }),
    'lg-galaxy': () => { try { sessionStorage.setItem('dmc-focus', sel); } catch (e) {} App.go('#/galassia/' + camp().id); },
    'lg-view': (el) => {
      const c = camp(), i = info(c, sel), e = ent(c, sel);
      const label = el.dataset.k === 'ext' ? 'esterno' : 'planimetria';
      App.openDialog(`<div class="lightbox"><img data-img="${i[el.dataset.k]}" alt="${esc(e.name)}, ${label}"></div>
        <div class="dlg-actions"><span class="grow muted">${esc(e.name)} · ${label}</span>
        <label class="btn">Cambia<input type="file" accept="image/*" class="sr" data-input="lg-up" data-k="${el.dataset.k}"></label>
        <button type="button" class="btn danger" data-action="lg-imgdel" data-k="${el.dataset.k}">Togli</button>
        <button type="button" class="btn primary" data-action="dlg-close">Chiudi</button></div>`, 'photo');
      fillImages(App.dialog);
    },
    'lg-imgdel': async (el) => {
      const c = camp(), i = info(c, sel), k = el.dataset.k;
      if (!App.confirmTap(el, 'Sicuro?')) return;
      const fid = i[k]; i[k] = null; Store.save(); App.closeDialog(); App.render();
      try { await DB.del(fid); } catch (e) {}
    },
    'lg-save': async () => {
      const c = camp(), d = App.draft; if (!c || !d) return;
      const ex = App.dialog.querySelector('#dlg-existing');
      const map = c.places.maps.find((m) => m.id === mapId);
      if (d.pin && ex && ex.value) {
        map.pins = map.pins.filter((p) => p.place !== ex.value);
        map.pins.push({ id: 'p' + Store.uid(), x: d.pin.x, y: d.pin.y, place: ex.value });
        sel = ex.value; Store.save(); App.closeDialog(); App.render(); App.toast('Punto aggiunto alla mappa'); return;
      }
      const name = App.val('dlg-name').trim();
      if (!name) { const n = App.dialog.querySelector('#dlg-name'); n.classList.add('err'); n.focus(); return; }
      const kind = d.kind || 'citta', desc = App.val('dlg-desc').trim(), parent = App.val('dlg-parent');
      let id = d.id;
      if (!id) { id = 'l' + Store.uid(); ents(c).push({ id, type: 'luogo', name, desc }); c.places.info[id] = { kind, parent: null }; }
      else { const e = ent(c, id); e.name = name; e.desc = desc; info(c, id).kind = kind; }
      for (const k of ['ext', 'plan']) {
        if (!d[k]) continue;
        const fid = 'img' + Store.uid();
        try { await DB.put(fid, d[k]); } catch (e) { App.toast('Spazio insufficiente per un’immagine'); continue; }
        const old = info(c, id)[k]; info(c, id)[k] = fid; if (old) { try { await DB.del(old); } catch (e) {} }
      }
      DB.persist();
      setParent(c, id, parent);
      if (d.pin && map) map.pins.push({ id: 'p' + Store.uid(), x: d.pin.x, y: d.pin.y, place: id });
      sel = id; Store.save(); App.closeDialog(); App.render();
      App.toast(d.id ? 'Luogo aggiornato' : c.world ? `«${name}» creato: lo trovi anche nella galassia` : `«${name}» creato`);
    },
    'lg-del': async (el) => {
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const c = camp(), id = App.draft.id, i = info(c, id);
      if (c.world) {
        c.world.entities = c.world.entities.filter((e) => e.id !== id);
        c.world.links = c.world.links.filter((l) => l[0] !== id && l[1] !== id);
      } else c.locs = c.locs.filter((e) => e.id !== id);
      Object.values(c.places.info).forEach((x) => { if (x.parent === id) x.parent = null; });
      c.places.maps.forEach((m) => { m.pins = m.pins.filter((p) => p.place !== id); });
      delete c.places.info[id];
      sel = null; Store.save(); App.closeDialog(); App.render();
      App.toast(c.world ? 'Luogo eliminato, anche dalla galassia' : 'Luogo eliminato');
      for (const k of ['ext', 'plan']) if (i[k]) { try { await DB.del(i[k]); } catch (e) {} }
    },
    'lg-mapedit': () => {
      const c = camp(), m = c.places.maps.find((x) => x.id === mapId); if (!m) return;
      App.openDialog(`<h2>Mappa</h2><div class="dlg-body"><label class="field"><span>Nome della mappa</span><input class="input" id="dlg-name" value="${esc(m.name)}" maxlength="40"></label></div>
        <div class="dlg-actions"><button type="button" class="btn danger" data-action="lg-mapdel" style="margin-right: auto">Elimina mappa</button>
        <button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn primary" data-action="lg-mapsave">Salva</button></div>`);
    },
    'lg-mapsave': () => { const m = camp().places.maps.find((x) => x.id === mapId); if (m) m.name = App.val('dlg-name').trim() || m.name; Store.save(); App.closeDialog(); App.render(); },
    'lg-mapdel': async (el) => {
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const c = camp(), m = c.places.maps.find((x) => x.id === mapId); if (!m) return;
      c.places.maps = c.places.maps.filter((x) => x !== m); mapId = null;
      Store.save(); App.closeDialog(); App.render(); App.toast('Mappa eliminata (i luoghi restano)');
      if (m.fileId) { try { await DB.del(m.fileId); } catch (e) {} }
    }
  });
  window.addEventListener('hashchange', () => { placing = null; if (/^#\/(gioc|gioca|scrivi)/.test(location.hash)) forcedOwner = null; });
})();
