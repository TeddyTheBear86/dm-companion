/* PNG: generatore al volo + archivio dei PNG della campagna (condiviso con la galassia) */
(() => {
  const S = () => Store.s;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pickN = (a, n) => [...a].sort(() => Math.random() - 0.5).slice(0, n);
  const path = (d, size = 22, sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const NOCAT = ['Da completare', 'purple', 'M12 8v4M12 16h.01M4 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0', [], []];
  const LOCKN = { name: 'il nome', asp: 'l’aspetto', car: 'il carattere', par: 'la battuta', agg: 'il segreto', shop: 'la bottega' };

  // stato della pagina
  let cat = 'fab';
  let gen = null;        // PNG mostrato
  let savedId = null;    // id nell'archivio se già salvato
  let locks = {};
  let editing = null;    // bozza in modifica
  let query = '';
  let lastCid = null;

  // di chi sono i PNG: la one shot che stai giocando (senza galassia) oppure una campagna
  let forced = null;
  function owner() {
    try { const f = sessionStorage.getItem('dmc-png-owner'); if (f) { sessionStorage.removeItem('dmc-png-owner'); forced = f; } } catch (x) {}
    const k = forced && Store.owner(forced) ? forced : Store.ownerKey();
    return k && k[0] === 'o' && Store.owner(k) ? 'o:' + k.slice(2) : 'c:' + ((Store.owner(k) && k[0] === 'c' ? Store.owner(k) : Store.curCampaign()) || {}).id;
  }
  const camp = () => Store.owner(owner());
  const isOS = () => owner()[0] === 'o';
  function world() {
    const c = camp();
    if (c.world) return c.world;
    if (!c.npcs) c.npcs = { entities: [], links: [] };   // one shot: solo l'elenco dei PNG
    return c.npcs;
  }
  const ent = (id) => world().entities.find((e) => e.id === id);
  const pngOf = (g) => ({ cat: g.cat, race: g.race, age: g.age, asp: g.asp, car: g.car, par: g.par, agg: g.agg, shop: g.shop, items: (g.items || []).map((x) => [...x]) });
  function toGen(e) {
    const p = e.png || { cat: null, race: '', age: '', asp: '—', car: '—', par: '—', agg: '—', shop: '—', items: [] };
    return { name: e.name, ...pngOf(p) };
  }
  function roll(c, lk, keepName) {
    const P = DATA.P, C = DATA.CATS[c];
    const old = gen || {};
    const same = old.cat === c && !keepName, L = same ? lk : {};
    return {
      cat: c, name: keepName || (lk && lk.name && old.name ? old.name : pick(P.first) + ' ' + pick(P.last)),
      race: pick(P.race), age: 18 + Math.floor(Math.random() * 60),
      asp: L.asp ? old.asp : pick(P.asp), car: L.car ? old.car : pick(P.car), par: L.par ? old.par : pick(P.par), agg: L.agg ? old.agg : pick(P.agg),
      shop: L.shop ? old.shop : pick(C[3]), items: L.shop ? old.items : pickN(C[4], 4)
    };
  }
  function ensure() {
    const c = camp();
    if (c && owner() !== lastCid) { lastCid = owner(); gen = null; savedId = null; locks = {}; editing = null; }
    try {
      const f = sessionStorage.getItem('dmc-focus');
      const e = f && ent(f);
      if (e && e.type === 'png') { sessionStorage.removeItem('dmc-focus'); openSaved(e); }
    } catch (x) {}
    if (savedId && !ent(savedId)) { savedId = null; }
    if (savedId) { const e = ent(savedId); gen = toGen(e); if (gen.cat) cat = gen.cat; }
    if (!gen) gen = roll(cat, {});
  }
  function openSaved(e) { gen = toGen(e); savedId = e.id; if (gen.cat) cat = gen.cat; locks = {}; editing = null; }
  const tint = (key) => TINTS[key] || TINTS.amber;

  function lockBtn(k, onPaper) {
    const on = !!locks[k];
    return `<button type="button" class="lk${on ? ' on' : ''}${onPaper ? ' paper' : ''}" data-action="png-lock" data-k="${k}" aria-pressed="${on}" aria-label="${on ? 'Sblocca' : 'Blocca'} ${LOCKN[k]}">${icon('lock', 16)}</button>`;
  }

  function viewCard(C, t, saved, dead) {
    const links = saved ? world().links.filter((l) => l[0] === savedId || l[1] === savedId).map((l) => {
      const o = ent(l[0] === savedId ? l[1] : l[0]);
      return o ? `<span class="glink"><strong>${esc(o.name)}</strong> <span class="muted">· ${esc(l[2])}</span></span>` : '';
    }).join('') : '';
    const n = saved ? world().links.filter((l) => l[0] === savedId || l[1] === savedId).length : 0;
    return `
      <div class="png-traits">
        <div class="trait"><div class="grow"><div class="cap">Aspetto</div><div>${esc(gen.asp)}</div></div>${lockBtn('asp')}</div>
        <div class="trait"><div class="grow"><div class="cap">Carattere</div><div>${esc(gen.car)}</div></div>${lockBtn('car')}</div>
      </div>
      <div class="png-box" style="background: #eadfc4"><div class="grow"><div class="box-cap">Leggi · come parla</div><div class="box-txt" style="font-style: italic">${esc(gen.par)}</div></div>${lockBtn('par', true)}</div>
      <div class="png-box" style="background: #e8d5d5"><div class="grow"><div class="box-cap">Info DM · segreto o aggancio</div><div class="box-txt">${esc(gen.agg)}</div></div>${lockBtn('agg', true)}</div>
      <div class="png-shop">
        <div class="row"><span style="color: ${t[1]}; display: flex">${icon('shop', 20)}</span><div class="grow h-serif" style="font-size: 21px">${esc(gen.shop)}</div>${lockBtn('shop')}</div>
        ${(gen.items || []).map((it) => `<div class="shop-row"><span>${esc(it[0])}</span><span class="price">${esc(it[1])}</span></div>`).join('') || '<div class="muted" style="font-size: 14px">Nessun articolo.</div>'}
      </div>
      ${isOS() ? '' : `<div class="png-galaxy">
        <div class="row"><span style="color: var(--purple); display: flex">${icon('galaxy', 18)}</span>
          <div class="grow cap" style="color: var(--purple)">Nella galassia · ${saved ? n + (n === 1 ? ' collegamento' : ' collegamenti') : 'non ancora'}</div>
          ${saved ? `<button type="button" class="btn small" data-action="png-galaxy" style="border-color: var(--purple)">Vedi nella galassia</button>` : ''}</div>
        <div class="row" style="flex-wrap: wrap; gap: 6px">${links}</div>
        <div class="muted" style="font-size: 12px">${!saved ? 'Salvalo nella campagna: comparirà subito anche nella galassia.' : n ? 'I collegamenti si modificano dalla galassia.' : 'Nessun collegamento: aggiungili dalla galassia con «+ Collega».'}</div>
      </div>`}`;
  }

  function editCard() {
    const d = editing;
    return `
      <div class="form3">
        <label class="field"><span>Mestiere</span><select class="input" data-input="pe-cat">${Object.keys(DATA.CATS).map((k) => `<option value="${k}"${k === d.cat ? ' selected' : ''}>${DATA.CATS[k][0]}</option>`).join('')}</select></label>
        <label class="field"><span>Razza</span><input class="input" data-input="pe-race" value="${esc(d.race)}"></label>
        <label class="field"><span>Età</span><input class="input" type="number" min="1" max="999" data-input="pe-age" value="${esc(d.age)}"></label>
      </div>
      <div class="form2">
        <label class="field"><span>Aspetto</span><textarea class="input area" rows="2" data-input="pe-asp">${esc(d.asp)}</textarea></label>
        <label class="field"><span>Carattere</span><textarea class="input area" rows="2" data-input="pe-car">${esc(d.car)}</textarea></label>
      </div>
      <label class="field"><span>Leggi · come parla</span><textarea class="input area" rows="2" data-input="pe-par">${esc(d.par)}</textarea></label>
      <label class="field"><span>Info DM · segreto o aggancio</span><textarea class="input area" rows="2" data-input="pe-agg">${esc(d.agg)}</textarea></label>
      <div class="png-shop">
        <label class="field"><span>Bottega</span><input class="input" data-input="pe-shop" value="${esc(d.shop)}"></label>
        ${d.items.map((it, i) => `<div class="item-row">
          <input class="input" aria-label="Articolo" data-input="pe-item" data-i="${i}" data-j="0" value="${esc(it[0])}">
          <input class="input" aria-label="Prezzo" data-input="pe-item" data-i="${i}" data-j="1" value="${esc(it[1])}">
          <button type="button" class="icon-btn" data-action="pe-rm" data-i="${i}" aria-label="Togli ${esc(it[0])}" style="color: var(--red)">×</button></div>`).join('')}
        <button type="button" class="btn dashed small" data-action="pe-add" style="color: var(--amber)">+ Aggiungi articolo</button>
      </div>`;
  }

  App.route('png', {
    nav: 'png',
    render() {
      const c = camp();
      if (!c) return `<div class="empty pnl">Crea prima una campagna.</div>`;
      ensure();
      const saved = !!savedId;
      const se = saved ? ent(savedId) : null;
      const dead = !!(se && se.dead);
      const C = DATA.CATS[gen.cat] || NOCAT, t = tint(C[1]);
      const incomplete = !!(se && !se.png);
      const list = world().entities.filter((e) => e.type === 'png');
      const alive = list.filter((e) => !e.dead).length, nd = list.length - alive;
      const q = query.trim().toLowerCase();
      const shown = list.filter((e) => !q || e.name.toLowerCase().includes(q) || (e.png && DATA.CATS[e.png.cat] && DATA.CATS[e.png.cat][0].toLowerCase().includes(q)));
      const own = owner();
      const camps = [...S().campaigns.filter((x) => !x.archived || 'c:' + x.id === own).map((x) => ['c:' + x.id, 'PNG · ' + x.title]),
        ...S().oneshots.map((x) => ['o:' + x.id, 'PNG · One shot · ' + (x.title || 'Senza titolo')])];
      return `<div class="png-page">
        <section class="pnl png-cats" aria-label="Scegli il tipo di PNG">
          <div><div class="h-serif" style="font-size: 24px">Mi serve un…</div>
            <div class="muted" style="font-size: 13px; margin-top: 2px">${incomplete ? 'Scegli il mestiere per completare «' + esc(se.name) + '».' : 'Tocca e il PNG è pronto, con la sua bottega.'}</div></div>
          <div class="cat-grid">${Object.keys(DATA.CATS).map((k) => {
            const on = k === cat && !incomplete, tt = tint(DATA.CATS[k][1]);
            return `<button type="button" class="cat-btn" data-action="png-cat" data-k="${k}" aria-pressed="${on}" ${editing ? 'disabled' : ''} style="${on ? `background: ${tt[0]}; border-color: ${tt[1]}` : ''}">
              <span style="color: ${tt[1]}">${path(DATA.CATS[k][2], 26)}</span>${DATA.CATS[k][0]}</button>`;
          }).join('')}</div>
        </section>
        <section class="pnl png-card" aria-label="PNG">
          <div class="png-head" style="background: ${t[0]}">
            <span class="png-ic" style="color: ${t[1]}">${path(C[2], 32)}</span>
            <div class="grow" style="min-width: 0">
              <div class="cap" style="color: ${t[1]}">${gen.cat ? esc(C[0] + ' · ' + gen.race + ' · ' + gen.age + ' anni') : 'Creato nella galassia · tocca un mestiere a sinistra per completarlo'}</div>
              ${editing ? `<input class="input name-input" aria-label="Nome del PNG" data-input="pe-name" value="${esc(editing.name)}">`
                : `<div class="row" style="gap: 8px; min-width: 0"><div class="h-serif ellipsis png-name" style="${dead ? 'text-decoration: line-through; opacity: .6' : ''}">${esc(gen.name)}</div>${lockBtn('name')}</div>`}
              ${dead ? '<span class="dead-tag">† Deceduto</span>' : ''}
            </div>
            ${editing ? `${saved ? '<button type="button" class="btn danger" data-action="png-del">' + icon('trash', 16) + ' Elimina PNG</button>' : ''}<button type="button" class="btn" data-action="pe-cancel">Annulla</button><button type="button" class="btn primary" data-action="pe-save">Salva modifiche</button>`
              : `<button type="button" class="icon-btn boxed" data-action="png-edit" aria-label="Modifica questo PNG">${icon('edit', 20)}</button>
                 <button type="button" class="icon-btn boxed${dead ? ' dead-on' : ''}" data-action="png-dead" aria-pressed="${dead}" aria-label="${dead ? 'Riporta in vita' : 'Segna come deceduto'}" title="${dead ? 'Riporta in vita' : 'Deceduto'}">${icon('skull', 20)}</button>
                 <button type="button" class="btn primary" data-action="png-roll"${gen.cat ? '' : ' disabled'}>${icon('refresh', 18)} Rigenera</button>`}
          </div>
          <div class="png-body scroll">${editing ? editCard() : viewCard(C, t, saved, dead)}</div>
          <div class="png-foot">
            <div class="grow muted" style="font-size: 12px; line-height: 1.4">Il lucchetto blocca una parte: «Rigenera» cambia solo il resto.</div>
            <button type="button" class="btn ${saved ? 'saved' : 'primary-outline'}" data-action="png-save"${saved || !gen.cat ? ' disabled' : ''}>${saved ? icon('check', 16) + ' Salvato' : (isOS() ? 'Salva nella one shot' : 'Salva nella campagna')}</button>
          </div>
        </section>
        <section class="pnl png-list" aria-label="PNG salvati">
          <div>
            <label class="camp-pick"><span class="sr">Campagna</span><select data-input="png-camp">${camps.map(([k, l]) => `<option value="${k}"${k === own ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
            <div class="muted" style="font-size: 13px">${alive} vivi${nd ? ' · ' + nd + (nd === 1 ? ' deceduto' : ' deceduti') : ''} in ${isOS() ? 'questa one shot' : 'questa campagna'}</div>
          </div>
          <label class="search small">${icon('search', 16)}<input type="search" data-input="png-q" value="${esc(query)}" placeholder="Cerca per nome o mestiere"></label>
          <div class="scroll list-col">
            ${shown.map((e) => {
              const s = toGen(e), sc = DATA.CATS[s.cat] || NOCAT, tt = tint(sc[1]);
              return `<button type="button" class="png-item${e.id === savedId ? ' on' : ''}" data-action="png-open" data-id="${e.id}" style="${e.id === savedId ? `border-color: ${tt[1]}` : ''}">
                <span class="png-ic small" style="background: ${tt[0]}; color: ${tt[1]}; opacity: ${e.dead ? 0.45 : 1}">${path(sc[2], 20)}</span>
                <span class="grow" style="min-width: 0"><span class="ellipsis" style="display: block; font-weight: 600; ${e.dead ? 'text-decoration: line-through; color: var(--muted)' : ''}">${e.dead ? '† ' : ''}${esc(s.name)}</span>
                <span class="ellipsis muted" style="display: block; font-size: 12px; margin-top: 2px">${s.cat ? esc(sc[0]) : 'Da completare'} · ${e.dead ? 'deceduto' : s.cat ? esc(s.shop) : 'creato nella galassia'}</span></span></button>`;
            }).join('') || '<div class="empty">Nessun PNG salvato.</div>'}
          </div>
          <button type="button" class="btn dashed" data-action="png-new">${icon('plus', 18)} Nuovo PNG casuale</button>
        </section>
      </div>`;
    }
  });

  function updSaved(fn) { const e = ent(savedId); if (e) { fn(e); Store.save(); } }

  App.onInput({
    'png-q': (el) => { query = el.value; const pos = el.selectionStart; App.render(); const n = document.querySelector('[data-input="png-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } },
    'pe-name': (el) => { editing.name = el.value; }, 'pe-race': (el) => { editing.race = el.value; }, 'pe-age': (el) => { editing.age = el.value; },
    'pe-asp': (el) => { editing.asp = el.value; }, 'pe-car': (el) => { editing.car = el.value; }, 'pe-par': (el) => { editing.par = el.value; },
    'pe-agg': (el) => { editing.agg = el.value; }, 'pe-shop': (el) => { editing.shop = el.value; },
    'pe-item': (el) => { editing.items[+el.dataset.i][+el.dataset.j] = el.value; }
  });
  App.onChange({
    'pe-cat': (el) => { editing.cat = el.value; },
    'png-camp': (el) => { forced = el.value; if (el.value[0] === 'c') { S().curCampaign = el.value.slice(2); Store.save(); } App.render(); }
  });

  App.act({
    'png-cat': (el) => {
      if (editing) return;
      const k = el.dataset.k;
      const se = savedId && ent(savedId);
      if (se && !se.png) {          // PNG nato nella galassia: si completa tenendo nome e collegamenti
        const g = roll(k, {}, se.name);
        se.png = pngOf(g); Store.save();
        cat = k; gen = g; locks = {};
        App.render(); App.toast('Scheda completata: nome e collegamenti restano');
        return;
      }
      const keep = k === cat ? locks : (locks.name ? { name: true } : {});
      const name = locks.name ? gen.name : null;
      cat = k; gen = roll(k, keep); if (name) gen.name = name;
      savedId = null; locks = keep; App.render();
    },
    'png-lock': (el) => { locks[el.dataset.k] = !locks[el.dataset.k]; App.render(); },
    'png-roll': () => {
      if (!gen.cat) return;
      const prev = { ...gen, items: gen.items.map((x) => [...x]) };
      gen = roll(cat, locks);
      if (savedId) {
        const id = savedId;
        updSaved((e) => { e.name = gen.name; e.png = pngOf(gen); });
        App.render();
        App.toast(`Rigenerato «${prev.name}»`, { undo: () => { const e = ent(id); if (e) { e.name = prev.name; e.png = pngOf(prev); Store.save(); } if (savedId === id) gen = prev; App.render(); } });
        return;
      }
      App.render();
    },
    'png-save': () => {
      if (savedId || !gen.cat) return;
      const C = DATA.CATS[gen.cat];
      const id = 'p' + Store.uid();
      world().entities.unshift({ id, type: 'png', name: gen.name, desc: gen.car + ' ' + C[0] + ' · ' + gen.shop + '.', png: pngOf(gen) });
      savedId = id; Store.save(); App.render();
      App.toast(isOS() ? 'Salvato nella one shot' : 'Salvato: lo trovi anche nella galassia');
    },
    'png-dead': () => {
      if (!savedId) {
        if (!gen.cat) return;
        const C = DATA.CATS[gen.cat];
        const id = 'p' + Store.uid();
        world().entities.unshift({ id, type: 'png', name: gen.name, desc: gen.car + ' ' + C[0] + ' · ' + gen.shop + '.', png: pngOf(gen), dead: true });
        savedId = id; Store.save(); App.render(); return;
      }
      updSaved((e) => { e.dead = !e.dead; });
      App.render();
    },
    'png-open': (el) => { const e = ent(el.dataset.id); if (e) { openSaved(e); App.render(false); } },
    'png-new': () => { savedId = null; locks = {}; editing = null; gen = roll(cat, {}); App.render(); },
    'png-galaxy': () => {
      if (isOS()) return; try { sessionStorage.setItem('dmc-focus', savedId); } catch (e) {} App.go('#/galassia/' + camp().id); },
    'png-edit': () => { editing = { ...gen, cat: gen.cat || 'loc', items: (gen.items || []).map((x) => [...x]) }; App.render(); },
    'pe-cancel': () => { editing = null; App.render(); },
    'png-del': (el) => {
      const w = world(), id = savedId;
      const i = w.entities.findIndex((e) => e.id === id); if (i < 0) return;
      const e = w.entities[i];
      if (!App.confirmTap(el, 'Sicuro? Tocca ancora')) return;
      w.entities.splice(i, 1);
      const removed = w.links.filter((l) => l[0] === id || l[1] === id);
      w.links = w.links.filter((l) => l[0] !== id && l[1] !== id);
      editing = null; savedId = null; gen = roll(cat, {}); locks = {};
      Store.save(); App.render();
      App.toast(isOS() ? `«${e.name}» eliminato` : `«${e.name}» eliminato, anche dalla galassia`, { ms: 6000, undo: () => { w.entities.splice(i, 0, e); w.links.push(...removed); savedId = e.id; gen = toGen(e); Store.save(); App.render(); } });
    },
    'pe-add': () => { editing.items.push(['Nuovo articolo', '1 mo']); App.render(); },
    'pe-rm': (el) => { editing.items.splice(+el.dataset.i, 1); App.render(); },
    'pe-save': () => {
      const d = editing;
      d.name = (d.name || '').trim() || gen.name;
      d.age = +d.age || d.age;
      gen = d; cat = d.cat; editing = null;
      if (savedId) updSaved((e) => { e.name = d.name; e.png = pngOf(d); });
      App.render(); App.toast('Modifiche salvate');
    }
  });
})();
