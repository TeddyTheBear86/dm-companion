/* GALASSIA: una sola mappa per campagna con tutti gli elementi e i loro collegamenti */
(() => {
  const S = () => Store.s;
  const T = () => DATA.TYPES;           // tipo -> [etichetta, colore]
  const views = {};                     // cid -> stato della vista (posizioni, zoom, filtri)
  let G = null;                         // vista montata in questo momento

  function viewFor(c) {
    let v = views[c.id];
    if (!v) v = views[c.id] = { P: {}, hidden: {}, scale: 1, panX: 0, panY: 0, sel: null, alpha: 1, query: '' };
    const n = c.world.entities.length;
    c.world.entities.forEach((e, i) => {
      if (v.P[e.id]) return;
      const a = (i / Math.max(1, n)) * Math.PI * 2, r = 120 + (i % 5) * 40;
      v.P[e.id] = { x: Math.cos(a) * r, y: Math.sin(a) * r, vx: 0, vy: 0, fixed: false };
    });
    return v;
  }
  const W = () => G.c.world;
  const ent = (id) => W().entities.find((e) => e.id === id);
  function degree() {
    const d = {};
    W().links.forEach((l) => { d[l[0]] = (d[l[0]] || 0) + 1; d[l[1]] = (d[l[1]] || 0) + 1; });
    return d;
  }
  const visible = (id) => { const e = ent(id); return e && !G.v.hidden[e.type]; };
  const typeColor = (e) => (e.dead ? '#6e6878' : (T()[e.type] || T().png)[1]);

  /* ---------- simulazione a molle ---------- */
  function step() {
    const v = G.v, P = v.P, a = v.alpha;
    const ids = W().entities.map((e) => e.id).filter(visible);
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const p = P[ids[i]], q = P[ids[j]];
        let dx = q.x - p.x, dy = q.y - p.y; const d2 = dx * dx + dy * dy || 0.01;
        if (d2 > 160000) continue;
        const f = (8200 / d2) * a, d = Math.sqrt(d2);
        dx /= d; dy /= d;
        p.vx -= dx * f; p.vy -= dy * f; q.vx += dx * f; q.vy += dy * f;
      }
    }
    W().links.forEach((l) => {
      if (!visible(l[0]) || !visible(l[1])) return;
      const p = P[l[0]], q = P[l[1]];
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d - 118) * 0.045 * a;
      p.vx += (dx / d) * f; p.vy += (dy / d) * f; q.vx -= (dx / d) * f; q.vy -= (dy / d) * f;
    });
    ids.forEach((id) => {
      const p = P[id];
      p.vx -= p.x * 0.006 * a; p.vy -= p.y * 0.006 * a;
      if (p.fixed) { p.vx = 0; p.vy = 0; return; }
      p.vx *= 0.82; p.vy *= 0.82;
      p.x += Math.max(-12, Math.min(12, p.vx)); p.y += Math.max(-12, Math.min(12, p.vy));
    });
    v.alpha *= 0.985;
  }
  const heat = (x) => { G.v.alpha = Math.max(G.v.alpha, x || 0.5); };
  function toScreen(p) { const v = G.v; return { x: G.w / 2 + v.panX + p.x * v.scale, y: G.h / 2 + v.panY + p.y * v.scale }; }

  /* ---------- disegno ---------- */
  function rebuild() {
    const v = G.v, sel = v.sel;
    const deg = degree();
    const nb = new Set();
    if (sel) W().links.forEach((l) => { if (l[0] === sel) nb.add(l[1]); if (l[1] === sel) nb.add(l[0]); });
    G.nodes.innerHTML = W().entities.filter((e) => visible(e.id)).map((e) => {
      const col = typeColor(e), d = deg[e.id] || 0, isSel = e.id === sel, near = !sel || isSel || nb.has(e.id);
      return `<button type="button" class="gx-node${isSel ? ' sel' : ''}" data-id="${e.id}" data-deg="${d}" aria-label="${esc(e.name)}, ${esc(T()[e.type][0])}"
        style="background: ${col}; opacity: ${near ? 1 : 0.18}; box-shadow: ${isSel ? `0 0 0 6px ${col}55, 0 0 26px ${col}` : near && sel ? `0 0 16px ${col}99` : `0 0 10px ${col}55`}">
        <span style="font-size: ${isSel ? 14 : d >= 5 ? 13 : 12}px; font-weight: ${isSel || d >= 5 ? 700 : 500}">${e.dead ? '† ' : ''}${esc(e.name)}</span></button>`;
    }).join('');
    G.links = W().links.filter((l) => visible(l[0]) && visible(l[1]));
    const selCol = sel && ent(sel) ? typeColor(ent(sel)) : '#6e6878';
    G.svg.innerHTML = G.links.map((l) => {
      const inc = sel && (l[0] === sel || l[1] === sel);
      return `<line stroke="${inc ? selCol : '#6e6878'}" stroke-width="${inc ? 2.5 : 1.2}" stroke-opacity="${sel ? (inc ? 0.95 : 0.08) : 0.45}"></line>`;
    }).join('');
    G.inc = G.links.filter((l) => sel && (l[0] === sel || l[1] === sel));
    G.labels.innerHTML = G.inc.map((l) => `<span class="gx-rel">${esc(l[2])}</span>`).join('');
    draw();
  }
  function draw() {
    if (!G) return;
    const v = G.v, sc = Math.max(0.7, Math.min(1.4, v.scale));
    G.nodes.querySelectorAll('.gx-node').forEach((b) => {
      const p = toScreen(v.P[b.dataset.id]);
      const d = Math.round(Math.min(46, 14 + (+b.dataset.deg) * 3.2) * sc);
      const st = b.style; st.left = p.x + 'px'; st.top = p.y + 'px'; st.width = st.height = d + 'px';
    });
    const lines = G.svg.children;
    G.links.forEach((l, i) => {
      const a = toScreen(v.P[l[0]]), b = toScreen(v.P[l[1]]), el = lines[i];
      if (!el) return;
      el.setAttribute('x1', a.x); el.setAttribute('y1', a.y); el.setAttribute('x2', b.x); el.setAttribute('y2', b.y);
    });
    const spans = G.labels.children;
    G.inc.forEach((l, i) => {
      const a = toScreen(v.P[l[0]]), b = toScreen(v.P[l[1]]);
      if (spans[i]) { spans[i].style.left = (a.x + b.x) / 2 + 'px'; spans[i].style.top = (a.y + b.y) / 2 + 'px'; }
    });
  }

  /* ---------- pannello laterale ---------- */
  const CL = () => Object.fromEntries(Object.entries(DATA.CATS).map(([k, x]) => [k, x[0]]));
  function sideHTML() {
    const v = G.v, sel = v.sel && ent(v.sel);
    const deg = degree();
    if (!sel) {
      const top = [...W().entities].sort((a, b) => (deg[b.id] || 0) - (deg[a.id] || 0)).slice(0, 5);
      return `<div><div class="h-serif" style="font-size: 24px">Tutta la campagna</div>
        <p class="muted" style="margin: 6px 0 0; font-size: 14px; line-height: 1.5">Un'unica galassia con tutto ciò che è emerso nelle sessioni: ${W().entities.length} elementi e ${W().links.length} collegamenti. Più un punto è grande, più è collegato.</p></div>
        <div class="gx-list"><div class="cap">Al centro della storia</div>
        ${top.length ? top.map((e) => `<button type="button" class="gx-item" data-action="gx-sel" data-id="${e.id}"><span class="dot" style="background: ${typeColor(e)}"></span><span class="grow" style="font-weight: 600">${esc(e.name)}</span><span class="muted" style="font-size: 12px">${deg[e.id] || 0} collegamenti</span></button>`).join('') : '<div class="muted" style="font-size: 14px">La galassia è vuota: aggiungi il primo elemento con «Nuovo elemento».</div>'}</div>
        <div class="gx-tip">Aggiungi luoghi, PNG, fazioni, oggetti e misteri con «Nuovo elemento» e uniscili con «+ Collega». I PNG creati nella pagina PNG compaiono qui da soli.</div>`;
    }
    const ls = W().links.filter((l) => l[0] === sel.id || l[1] === sel.id).map((l) => {
      const other = ent(l[0] === sel.id ? l[1] : l[0]);
      return other ? `<button type="button" class="gx-item" data-action="gx-sel" data-id="${other.id}"><span class="dot" style="background: ${typeColor(other)}"></span>
        <span class="grow" style="min-width: 0"><span style="display: block; font-weight: 600">${esc(other.name)}</span><span class="muted" style="display: block; font-size: 12px">${l[0] === sel.id ? '' : '← '}${esc(l[2])}</span></span>
        <span class="gx-unlink" role="button" tabindex="0" data-action="gx-unlink" data-a="${l[0]}" data-b="${l[1]}" aria-label="Togli il collegamento con ${esc(other.name)}">×</span></button>` : '';
    }).join('');
    const col = typeColor(sel), pg = sel.png;
    return `<div class="row" style="gap: 12px">
        <span style="width: 44px; height: 44px; flex-shrink: 0; border-radius: 50%; background: ${col}; box-shadow: 0 0 18px ${col}"></span>
        <div class="grow" style="min-width: 0"><div class="cap" style="color: ${col}">${esc(ONE[sel.type] || T()[sel.type][0])}${sel.dead ? ' · deceduto' : ''}</div>
          <div class="h-serif" style="font-size: 25px; line-height: 1.15; ${sel.dead ? 'text-decoration: line-through' : ''}">${esc(sel.name)}</div></div>
        <button type="button" class="icon-btn" data-action="gx-desel" aria-label="Chiudi scheda">${icon('x', 20)}</button>
      </div>
      ${sel.desc ? `<div><div class="cap">${esc(F(sel.type).desc[0])}</div><p style="margin: 4px 0 0; font-size: 14px; line-height: 1.5; color: var(--soft)">${esc(sel.desc)}</p></div>` : '<p class="muted" style="margin: 0; font-size: 14px">Nessuna nota: tocca «Modifica» per aggiungerne.</p>'}
      ${sel.secret ? `<div class="gx-secret">${icon('lock', 14)}<div><div class="cap">${esc(F(sel.type).secret[0])}</div><div style="font-size: 14px; line-height: 1.45; margin-top: 2px">${esc(sel.secret)}</div></div></div>` : ''}
      ${sel.type === 'png' ? `<div class="gx-png"><div class="cap" style="color: var(--amber)">Scheda PNG</div>
        <div style="font-size: 14px; font-weight: 600">${pg ? esc((CL()[pg.cat] || 'PNG') + ' · ' + pg.race + ' · ' + pg.age + ' anni') : 'Scheda PNG da completare'}</div>
        <div class="muted" style="font-size: 13px">${pg ? esc(pg.shop) : 'Apri la scheda e scegli il mestiere: il nome e i collegamenti restano.'}</div>
        <button type="button" class="btn primary small" data-action="gx-openpng" data-id="${sel.id}" style="align-self: flex-start">Apri scheda PNG →</button></div>` : ''}
      ${sel.type === 'luogo' ? `<div class="gx-place"><div class="cap" style="color: var(--green)">Scheda del luogo</div>
        <div class="muted" style="font-size: 13px">Foto, planimetria e posizione sulla mappa sono nella pagina Luoghi.</div>
        <button type="button" class="btn small" data-action="gx-openplace" data-id="${sel.id}" style="align-self: flex-start; border-color: var(--green)">Apri nei Luoghi →</button></div>` : ''}
      <div class="gx-list"><div class="cap">Collegamenti · ${ls ? W().links.filter((l) => l[0] === sel.id || l[1] === sel.id).length : 0}</div>${ls || '<div class="muted" style="font-size: 14px">Ancora nessun collegamento.</div>'}</div>
      <div class="row" style="margin-top: auto; gap: 8px">
        <button type="button" class="btn grow" data-action="gx-edit">${icon('edit', 16)} Modifica</button>
        <button type="button" class="btn grow dashed" data-action="gx-link" style="color: var(--amber)">+ Collega</button>
      </div>`;
  }
  function refreshSide() { const el = document.getElementById('gx-side'); if (el) el.innerHTML = sideHTML(); }
  function select(id, center = true) {
    G.v.sel = id;
    if (id && center) { const p = G.v.P[id]; G.v.panX = -p.x * G.v.scale; G.v.panY = -p.y * G.v.scale; }
    rebuild(); refreshSide();
  }
  function changed() { Store.save(); rebuild(); refreshSide(); paintTypes(); }
  function paintTypes() {
    const el = document.getElementById('gx-types'); if (!el) return;
    const counts = {};
    W().entities.forEach((e) => { counts[e.type] = (counts[e.type] || 0) + 1; });
    el.innerHTML = Object.keys(T()).map((k) => {
      const off = !!G.v.hidden[k], col = T()[k][1];
      return `<button type="button" class="gx-type" data-action="gx-type" data-k="${k}" aria-pressed="${!off}" style="border-color: ${off ? 'var(--gx-line)' : col + '88'}; color: ${off ? '#6e6878' : '#ece6da'}">
        <span class="dot" style="background: ${off ? 'transparent' : col}; border: 2px solid ${col}"></span>${esc(T()[k][0])} <span style="opacity: .6">${counts[k] || 0}</span></button>`;
    }).join('');
  }

  /* ---------- vista ---------- */
  App.route('galassia', {
    nav: null,
    render([cid]) {
      const c = Store.campaign(cid) || Store.curCampaign();
      if (!c) return `<div class="page">${App.header({ title: 'Nessuna campagna', fallback: '#/campagne' })}</div>`;
      const lp = S().lastPlay;
      const cont = lp && lp.kind === 'session' && lp.cid === c.id ? '#/gioco' : (() => { const s = c.sessions.find((x) => x.status === 'next') || c.sessions[0]; return s ? `#/gioca/s/${c.id}/${s.id}` : '#/campagna/' + c.id; })();
      return `<div class="page">
        ${App.header({ cap: c.title, title: 'Galassia della campagna', fallback: '#/campagna/' + c.id, right: `
          <a class="btn" href="${cont}">${icon('play', 16)} Continua l'avventura</a>
          <label class="search">${icon('search', 18)}<input type="search" data-input="gx-q" placeholder="Cerca nella galassia" value="${esc((views[c.id] || {}).query || '')}"></label>
          <button type="button" class="btn primary" data-action="gx-new">${icon('plus', 18)} Nuovo elemento</button>` })}
        <div class="gx" data-cid="${c.id}">
          <div class="gx-stage" id="gx-stage">
            <svg id="gx-svg" width="100%" height="100%" aria-hidden="true"></svg>
            <div id="gx-labels"></div>
            <div id="gx-nodes"></div>
            <div class="gx-types" id="gx-types" role="group" aria-label="Mostra per tipo"></div>
            <div class="gx-zoom">
              <button type="button" class="zb" data-action="gx-zoom" data-f="1.25" aria-label="Avvicina">+</button>
              <button type="button" class="zb" data-action="gx-zoom" data-f="0.8" aria-label="Allontana">−</button>
              <button type="button" class="zb" data-action="gx-center" aria-label="Centra la galassia">${icon('refresh', 18)}</button>
            </div>
            <div class="gx-hint">Tocca un punto · trascinalo per spostarlo · trascina lo sfondo o usa due dita per muoverti</div>
          </div>
          <aside class="pnl gx-side scroll" id="gx-side"></aside>
        </div>
      </div>`;
    },
    mount(el, [cid]) {
      const c = Store.campaign(cid) || Store.curCampaign();
      if (!c) return null;
      const stage = el.querySelector('#gx-stage');
      G = { c, v: viewFor(c), stage, svg: el.querySelector('#gx-svg'), labels: el.querySelector('#gx-labels'), nodes: el.querySelector('#gx-nodes'), links: [], inc: [], w: stage.clientWidth, h: stage.clientHeight };
      const ro = new ResizeObserver(() => { if (G) { G.w = stage.clientWidth; G.h = stage.clientHeight; draw(); } });
      ro.observe(stage);
      try {
        const f = sessionStorage.getItem('dmc-focus');
        if (f && ent(f)) { sessionStorage.removeItem('dmc-focus'); G.v.sel = f; setTimeout(() => G && G.v.P[f] && select(f), 350); }
      } catch (e) {}
      if (G.v.sel && !ent(G.v.sel)) G.v.sel = null;
      rebuild(); refreshSide(); paintTypes();

      let raf = 0;
      const loop = () => { if (G && G.v.alpha > 0.004) { step(); draw(); } raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);

      /* tocchi: nodo (selezione/trascinamento), sfondo (spostamento), due dita (zoom) */
      const ptrs = new Map();
      let drag = null, pinch = null;
      const down = (e) => {
        if (e.target.closest('.gx-types, .gx-zoom')) return;
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale: G.v.scale, panX: G.v.panX, panY: G.v.panY };
          if (drag && drag.kind === 'node') G.v.P[drag.id].fixed = false;
          drag = null; return;
        }
        const n = e.target.closest('.gx-node');
        if (n) { drag = { kind: 'node', id: n.dataset.id, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: false, pid: e.pointerId }; G.v.P[n.dataset.id].fixed = true; heat(0.3); }
        else drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, px: G.v.panX, py: G.v.panY, moved: false, pid: e.pointerId };
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      };
      const move = (e) => {
        if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pinch && ptrs.size === 2) {
          const [a, b] = [...ptrs.values()];
          const sc = Math.max(0.4, Math.min(2.5, pinch.scale * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.d))), k = sc / pinch.scale;
          Object.assign(G.v, { scale: sc, panX: pinch.panX * k, panY: pinch.panY * k }); draw(); return;
        }
        if (!drag || e.pointerId !== drag.pid) return;
        const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
        if (drag.kind === 'pan') { G.v.panX = drag.px + dx; G.v.panY = drag.py + dy; draw(); return; }
        if (drag.moved) {
          const p = G.v.P[drag.id];
          p.x += (e.clientX - drag.lx) / G.v.scale; p.y += (e.clientY - drag.ly) / G.v.scale;
          drag.lx = e.clientX; drag.ly = e.clientY; heat(0.3); draw();
        }
      };
      const up = (e) => {
        ptrs.delete(e.pointerId);
        if (ptrs.size < 2) pinch = null;
        const d = drag;
        if (!d || e.pointerId !== d.pid) return;
        drag = null;
        if (d.kind === 'node') { if (!d.moved) { G.v.P[d.id].fixed = false; select(d.id === G.v.sel ? null : d.id, false); } heat(0.3); }
        else if (!d.moved && e.type === 'pointerup' && G.v.sel) select(null);
      };
      const wheel = (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 0.9); };
      stage.addEventListener('pointerdown', down);
      stage.addEventListener('pointermove', move);
      stage.addEventListener('pointerup', up);
      stage.addEventListener('pointercancel', up);
      stage.addEventListener('wheel', wheel, { passive: false });
      return () => { cancelAnimationFrame(raf); ro.disconnect(); G = null; };
    }
  });

  function zoom(f) { const v = G.v; v.scale = Math.max(0.4, Math.min(2.5, v.scale * f)); v.panX *= f; v.panY *= f; rebuild(); }

  /* ---------- finestre ---------- */
  const F = (type) => DATA.FORMS[type] || DATA.FORMS.png;
  const ONE = { pg: 'Personaggio', png: 'PNG', luogo: 'Luogo', fazione: 'Fazione', oggetto: 'Oggetto', mistero: 'Mistero', creatura: 'Creatura' };
  function relChips(type) {
    return `<div class="rel-chips">${F(type).rels.map((r) => `<button type="button" class="pill" data-action="gx-rel" data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div>`;
  }
  function targetOptions(exclude, cur) {
    const opts = W().entities.filter((e) => e.id !== exclude).map((e) => [e.id, e.name + ' (' + T()[e.type][0] + ')']).sort((a, b) => a[1].localeCompare(b[1]));
    return `<option value="">— nessuno —</option>${opts.map(([id, n]) => `<option value="${id}"${id === cur ? ' selected' : ''}>${esc(n)}</option>`).join('')}`;
  }
  // finestra di un elemento: i campi cambiano col tipo (mode: 'new' | 'edit')
  function entityDialog(mode, v) {
    const f = F(v.type), e = mode === 'edit' ? ent(G.v.sel) : null;
    App.draft = { mode, type: v.type };
    App.openDialog(`<h2>${mode === 'new' ? 'Nuovo elemento' : 'Modifica ' + esc(v.type === 'png' ? 'PNG' : ONE[v.type].toLowerCase())}</h2><div class="dlg-body">
      <div class="field"><span>Tipo</span><div class="row" style="gap: 6px; flex-wrap: wrap">${Object.keys(T()).map((k) => `<button type="button" class="pill" data-action="gx-ftype" data-v="${k}" aria-pressed="${k === v.type}"><span class="dot" style="background: ${T()[k][1]}"></span>${esc(ONE[k])}</button>`).join('')}</div></div>
      <label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(v.name || '')}" placeholder="${esc(f.name)}" maxlength="50" autocomplete="off"></label>
      <label class="field"><span>${esc(f.desc[0])}</span><textarea class="input area" id="dlg-desc" rows="3" placeholder="${esc(f.desc[1])}">${esc(v.desc || '')}</textarea></label>

      ${v.type === 'png' && mode === 'edit' ? `<label class="check"><input type="checkbox" id="dlg-dead"${v.dead ? ' checked' : ''}> Deceduto</label>` : ''}
      ${mode === 'new' ? `<div class="form2"><label class="field"><span>${esc(f.link)}</span><select class="input" id="dlg-target">${targetOptions(null, v.target)}</select></label>
      <label class="field"><span>${esc(f.rel)}</span><input class="input" id="dlg-rel" value="${esc(v.rel || '')}" placeholder="${esc(f.relPh)}" maxlength="40" autocomplete="off"></label></div>` : ''}
    </div><div class="dlg-actions">
      ${mode === 'edit' ? '<button type="button" class="btn danger" data-action="gx-del" style="margin-right: auto">Elimina elemento</button>' : ''}
      <button type="button" class="btn" data-action="dlg-close">Annulla</button>
      <button type="button" class="btn primary" data-action="${mode === 'new' ? 'gx-create' : 'gx-save'}">${mode === 'new' ? 'Crea' : 'Salva'}</button></div>`, 'wide');
    if (mode === 'new' && !v.name) setTimeout(() => { const i = App.dialog && App.dialog.querySelector('#dlg-name'); if (i) i.focus(); }, 60);
  }
  function readForm() {
    const q = (id) => { const el = App.dialog && App.dialog.querySelector('#' + id); return el ? (el.type === 'checkbox' ? el.checked : el.value) : undefined; };
    return { name: q('dlg-name'), desc: q('dlg-desc'), secret: q('dlg-secret'), target: q('dlg-target'), rel: q('dlg-rel'), dead: q('dlg-dead') };
  }
  function addLink(a, b, rel) {
    if (!b || a === b) return false;
    if (W().links.some((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))) return false;
    W().links.push([a, b, (rel || '').trim() || 'collegato a']); return true;
  }

  App.onInput({
    'gx-q': (el) => {
      if (!G) return;
      G.v.query = el.value;
      const t = el.value.trim().toLowerCase();
      if (t.length < 2) return;
      const hit = W().entities.find((e) => e.name.toLowerCase().includes(t) && !G.v.hidden[e.type]);
      if (hit && hit.id !== G.v.sel) select(hit.id);
    }
  });
  App.act({
    'gx-sel': (el) => select(el.dataset.id),
    'gx-desel': () => select(null),
    'gx-type': (el) => {
      const k = el.dataset.k; G.v.hidden[k] = !G.v.hidden[k];
      const s = G.v.sel && ent(G.v.sel); if (s && s.type === k) G.v.sel = null;
      heat(0.6); rebuild(); refreshSide(); paintTypes();
    },
    'gx-zoom': (el) => zoom(+el.dataset.f),
    'gx-center': () => { Object.assign(G.v, { scale: 1, panX: 0, panY: 0, sel: null }); heat(0.4); rebuild(); refreshSide(); },
    'gx-openplace': (el) => { try { sessionStorage.setItem('dmc-place-focus', el.dataset.id); sessionStorage.setItem('dmc-place-owner', 'c:' + G.c.id); } catch (e) {} S().curCampaign = G.c.id; Store.save(); App.go('#/luoghi'); },
    'gx-openpng': (el) => { try { sessionStorage.setItem('dmc-focus', el.dataset.id); sessionStorage.setItem('dmc-png-owner', 'c:' + G.c.id); } catch (e) {} S().curCampaign = G.c.id; Store.save(); App.go('#/png'); },
    'gx-unlink': (el) => {
      const L = W().links, i = L.findIndex((l) => l[0] === el.dataset.a && l[1] === el.dataset.b);
      if (i < 0) return;
      const [l] = L.splice(i, 1); heat(0.3); changed();
      const w = W();
      App.toast('Collegamento tolto', { undo: () => { w.links.splice(i, 0, l); Store.save(); if (G) changed(); } });
    },
    'gx-new': () => entityDialog('new', { type: 'png', target: G.v.sel || '' }),
    'gx-ftype': (el) => {
      const v = readForm(); v.type = el.dataset.v;
      if (App.draft.mode === 'edit') { const e = ent(G.v.sel); if (e) v.dead = v.dead ?? e.dead; }
      entityDialog(App.draft.mode, v);
    },
    'gx-rel': (el) => {
      const i = App.dialog.querySelector('#dlg-rel'); if (!i) return;
      i.value = el.dataset.v;
      App.dialog.querySelectorAll('[data-action="gx-rel"]').forEach((b) => b.setAttribute('aria-pressed', b === el));
    },
    'gx-create': () => {
      const v = readForm(), name = (v.name || '').trim();
      if (!name) { const i = App.dialog.querySelector('#dlg-name'); i.classList.add('err'); i.focus(); return; }
      const type = App.draft.type || 'png';
      const id = 'x' + Store.uid();
      const e = { id, type, name, desc: (v.desc || '').trim() };
      if ((v.secret || '').trim()) e.secret = v.secret.trim();
      W().entities.push(e);
      const base = v.target && G.v.P[v.target] ? G.v.P[v.target] : { x: -G.v.panX / G.v.scale, y: -G.v.panY / G.v.scale };
      G.v.P[id] = { x: base.x + 40, y: base.y + 30, vx: 0, vy: 0, fixed: false };
      addLink(id, v.target, v.rel);
      G.v.hidden[type] = false; G.v.sel = id; heat(0.6);
      App.closeDialog(); changed();
      if (type === 'png') App.toast('PNG aggiunto: lo trovi anche nella pagina PNG, da completare');
    },
    'gx-edit': () => {
      const e = ent(G.v.sel); if (!e) return;
      entityDialog('edit', { type: e.type, name: e.name, desc: e.desc, secret: e.secret, dead: e.dead });
    },
    'gx-save': () => {
      const e = ent(G.v.sel); if (!e) return;
      const v = readForm();
      e.name = (v.name || '').trim() || e.name;
      e.type = App.draft.type || e.type;
      e.desc = (v.desc || '').trim();
      if (v.dead !== undefined) e.dead = v.dead; else if (e.type !== 'png') delete e.dead;
      App.closeDialog(); changed();
    },
    'gx-del': (el) => {
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const w = W(), id = G.v.sel;
      const i = w.entities.findIndex((x) => x.id === id); if (i < 0) return;
      const [e] = w.entities.splice(i, 1);
      const removed = w.links.filter((l) => l[0] === id || l[1] === id);
      w.links = w.links.filter((l) => l[0] !== id && l[1] !== id);
      G.v.sel = null; App.closeDialog(); heat(0.5); changed();
      App.toast(`«${e.name}» eliminato`, { undo: () => { w.entities.splice(i, 0, e); w.links.push(...removed); Store.save(); if (G) changed(); } });
    },
    'gx-link': () => {
      const e = ent(G.v.sel); if (!e) return;
      const f = F(e.type);
      App.openDialog(`<h2>Collega ${esc(e.name)}</h2><div class="dlg-body">
        <label class="field"><span>Collega a</span><select class="input" id="dlg-target">${targetOptions(e.id, '')}</select></label>
        <label class="field"><span>${esc(f.rel)}</span><input class="input" id="dlg-rel" placeholder="${esc(f.relPh)}" maxlength="40" autocomplete="off"></label>
        <div class="muted" style="font-size: 12px">Si legge così: «${esc(e.name)} <em>legame</em> elemento scelto».</div></div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn primary" data-action="gx-dolink">Collega</button></div>`);
    },
    'gx-dolink': () => {
      const t = App.val('dlg-target');
      if (!t) { App.dialog.querySelector('#dlg-target').classList.add('err'); return; }
      if (!addLink(G.v.sel, t, App.val('dlg-rel'))) { App.toast('Sono già collegati'); return; }
      App.closeDialog(); heat(0.4); changed();
    }
  });
})();
