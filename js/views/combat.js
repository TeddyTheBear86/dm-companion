/* COMBATTIMENTO: iniziativa, statistiche, musica e effetti */
(() => {
  const S = () => Store.s;
  let kp = null;        // tastierino { id, val }
  let addOpen = false;

  // il gruppo viene dall'avventura aperta: campagna ('c:id') o one shot ('o:id')
  function combat() {
    const own = Store.ownerKey();
    const o = Store.owner(own);
    const pcs = (o && o.pcs) || [];
    let cb = S().combat;
    if (!cb || cb.own !== own) {
      cb = S().combat = {
        own, round: 1, turn: 0, sel: null,
        rows: pcs.map((p) => ({ id: 'r' + Store.uid(), kind: 'pc', ref: p.id, name: p.name, init: 10 }))
      };
      Store.save();
    }
    // giocatori aggiunti dopo
    pcs.forEach((p) => { if (!cb.rows.some((r) => r.ref === p.id)) cb.rows.push({ id: 'r' + Store.uid(), kind: 'pc', ref: p.id, name: p.name, init: 10 }); });
    cb.rows = cb.rows.filter((r) => r.kind !== 'pc' || pcs.some((p) => p.id === r.ref));
    if (cb.turn >= cb.rows.length) cb.turn = 0;
    if (!cb.sel || !cb.rows.some((r) => r.id === cb.sel)) cb.sel = cb.rows[cb.turn] ? cb.rows[cb.turn].id : (cb.rows[0] || {}).id;
    return cb;
  }
  // per i PG i dati stanno nel gruppo (PF condivisi con la pagina Avventura)
  function stats(r) {
    if (r.kind === 'pc') {
      const o = Store.owner(S().combat.own);
      const p = o && o.pcs.find((x) => x.id === r.ref);
      return p ? { obj: p, pc: p, name: p.name, player: p.player || '', sub: Views.pcSub(p), hp: p.hp, max: p.max, ca: p.ca, notes: '' } : { obj: r, name: r.name, hp: 0, max: 0, ca: '—', notes: '' };
    }
    return { obj: r, name: r.name, hp: r.hp, max: r.max, ca: r.ca, notes: r.notes || '' };
  }
  const KIND = { pc: ['PG', 'var(--blue)'], mon: ['Mostro', 'var(--red)'], png: ['PNG', 'var(--amber)'] };

  function rowHTML(r, i, cb) {
    const s = stats(r);
    const ratio = s.max ? s.hp / s.max : 0;
    const turn = i === cb.turn, sel = r.id === cb.sel;
    const down = s.max && s.hp <= 0;
    return `<div class="ini-row${turn ? ' turn' : ''}${sel ? ' sel' : ''}${down ? ' down' : ''}" data-row="${r.id}">
      <button type="button" class="ini-num" data-action="ini-kp" data-id="${r.id}" aria-label="Iniziativa di ${esc(s.name)}: ${r.init}. Tocca per modificare">${r.init}</button>
      <button type="button" class="ini-main" data-action="ini-sel" data-id="${r.id}">
        <span class="grow" style="min-width: 0">
          <span class="ellipsis" style="display: block; font-size: 15px; font-weight: 600">${turn ? '▶ ' : ''}${esc(s.name)}</span>
          ${s.player || s.sub ? `<span class="pc-meta ellipsis">${esc(s.player)}${s.player && s.sub ? ' · ' : ''}${esc(s.sub || '')} · CA ${esc(s.ca)}</span>` : ''}
          <span class="row" style="gap: 6px; margin-top: 4px"><span class="hp-bar" style="max-width: 120px"><span style="width: ${Math.round(ratio * 100)}%; background: ${Views.hpColor(ratio)}"></span></span><span class="muted" style="font-size: 12px">${s.max ? s.hp + '/' + s.max : '—'}</span></span>
        </span>
        <span style="font-size: 11px; font-weight: 600; color: ${KIND[r.kind][1]}">${KIND[r.kind][0]}</span>
        <span class="grip" aria-hidden="true">${icon('grip', 16, 3)}</span>
      </button>
    </div>`;
  }

  App.route('combattimento', {
    nav: 'combattimento',
    render() {
      const cb = combat();
      const c = Store.owner(cb.own);
      const selRow = cb.rows.find((r) => r.id === cb.sel);
      const s = selRow ? stats(selRow) : null;
      const ratio = s && s.max ? s.hp / s.max : 0;
      const battle = S().playlists;
      const curPl = S().current.plId;
      return `<div class="combat">
        <section class="pnl ini" id="ini" aria-label="Ordine di iniziativa">
          <div class="row" style="justify-content: space-between; padding: 0 4px 4px">
            <div><div class="h-serif" style="font-size: 24px">Iniziativa</div><div class="muted ellipsis" style="font-size: 12px">${c ? esc((cb.own[0] === 'o' ? 'One shot · ' : '') + c.title) : 'Nessuna avventura'}</div></div>
            <div class="row" style="gap: 6px"><span class="round-chip">Round ${cb.round}</span>
              <button type="button" class="icon-btn" data-action="cb-reset" aria-label="Nuovo combattimento">${icon('refresh', 18)}</button></div>
          </div>
          <div class="ini-list scroll" id="ini-list">${cb.rows.map((r, i) => rowHTML(r, i, cb)).join('') || '<div class="empty">Nessun combattente.</div>'}</div>
          <button type="button" class="btn dashed" data-action="cb-add" style="color: var(--amber)">${icon('plus', 18)} Aggiungi PNG o mostro</button>
          <div class="muted ini-hint">Tocca il numero per l'iniziativa · tieni premuto un nome per spostarlo o trascinarlo nel cestino.</div>
          <div class="row" style="margin-top: auto; gap: 8px">
            <button type="button" class="icon-btn boxed" data-action="cb-sort" aria-label="Ordina per iniziativa" title="Ordina per iniziativa">${icon('sliders', 20)}</button>
            <button type="button" class="btn primary grow" data-action="cb-next">Prossimo turno ${icon('right', 18)}</button>
          </div>
          <div class="trash-zone" id="trash-zone" hidden>${icon('trash', 26)}<span>Trascina qui per togliere dal combattimento</span></div>
        </section>

        <section class="pnl cb-stats scroll" aria-label="Statistiche">
          ${s ? `<div><div class="cap" style="color: ${KIND[selRow.kind][1]}">${KIND[selRow.kind][0]}</div>
              <div class="h-serif" style="font-size: 30px; line-height: 1.15; margin-top: 2px">${esc(s.name)}</div>
              ${selRow.kind === 'pc' ? `<div class="pc-meta" style="font-size: 13px; margin-top: 2px">${s.player ? 'Giocatore: ' + esc(s.player) : 'Giocatore da indicare'}</div>${s.sub ? `<div style="font-size: 14px; color: var(--soft); margin-top: 2px">${esc(s.sub)}</div>` : ''}` : ''}</div>
            <div class="row" style="gap: 8px; flex-wrap: wrap">
              <span class="stat-chip"><strong>CA</strong> ${esc(s.ca)}</span>
              <span class="stat-chip"><strong>Init.</strong> ${selRow.init}</span>
              ${selRow.kind !== 'pc' ? `<button type="button" class="stat-chip btnlike" data-action="cb-editstat" aria-label="Modifica statistiche">${icon('edit', 16)} Modifica</button>`
                : `<button type="button" class="stat-chip btnlike" data-action="pc-open" data-own="${cb.own}" data-id="${selRow.ref}" aria-label="Modifica giocatore">${icon('edit', 16)} Modifica</button>`}
            </div>
            <div class="hp-box">
              <div class="row" style="justify-content: space-between; align-items: baseline">
                <span class="cap">Punti ferita</span>
                <span><span style="font-size: 30px; font-weight: 700; color: ${Views.hpColor(ratio)}">${s.hp}</span><span class="muted" style="font-size: 16px"> / ${s.max}</span></span>
              </div>
              <div class="hp-big"><div style="width: ${Math.round(ratio * 100)}%; background: ${Views.hpColor(ratio)}"></div></div>
              <div class="hp-btns">
                ${[-5, -1, 1, 5].map((d) => `<button type="button" class="${d < 0 ? 'dmg' : 'heal'}" data-action="cb-hp" data-d="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join('')}
              </div>
            </div>
            ${selRow.kind === 'pc'
              ? `<div class="muted" style="font-size: 13px; line-height: 1.45">I PF sono gli stessi della pagina Avventura. Tocca «Modifica» per cambiare giocatore, classe, razza o CA.</div>`
              : `<div class="field"><span class="cap">Note e azioni</span><textarea class="input area" rows="5" data-input="cb-notes" placeholder="Attacchi, tratti, tattica…">${esc(s.notes)}</textarea></div>
                 <button type="button" class="btn danger" data-action="cb-remove" style="margin-top: auto">${icon('trash', 18)} Togli dal combattimento</button>`}`
          : '<div class="empty">Seleziona un combattente.</div>'}
        </section>

        <div class="cb-side">
          ${Views.player({ compact: true })}
          <section class="pnl cb-music" aria-label="Musiche di battaglia">
            <div class="cap">Musiche</div>
            <div class="row" style="gap: 6px; flex-wrap: wrap">
              ${battle.map((p) => { const t = TINTS[p.color] || TINTS.amber; return `<button type="button" class="pill big" data-action="cb-pl" data-id="${p.id}" aria-pressed="${p.id === curPl}" style="${p.id === curPl ? `background: ${t[1]}; color: var(--ink)` : `border-color: ${t[1]}`}">${esc(p.name)}</button>`; }).join('')}
            </div>
          </section>
          <section class="pnl cb-fx" aria-label="Effetti sonori">
            ${Views.pads({ small: true })}
          </section>
        </div>
      </div>`;
    },
    mount(el) {
      const list = el.querySelector('#ini-list');
      const trash = el.querySelector('#trash-zone');
      if (!list) return null;
      let lp = null, drag = null;
      const touchBlock = (e) => { if (drag) e.preventDefault(); };
      document.addEventListener('touchmove', touchBlock, { passive: false });

      const down = (e) => {
        const main = e.target.closest('.ini-main');
        if (!main) return;
        const row = main.closest('.ini-row');
        const sx = e.clientX, sy = e.clientY;
        lp = { t: setTimeout(() => {
          lp = null;
          App.suppressClick = true;
          try { navigator.vibrate && navigator.vibrate(35); } catch (err) {}
          const r = row.getBoundingClientRect();
          drag = { row, id: row.dataset.row, pid: e.pointerId, dy: sy - r.top, overTrash: false };
          row.classList.add('dragging');
          row.style.width = r.width + 'px';
          row.style.left = r.left + 'px';
          row.style.top = r.top + 'px';
          const ph = document.createElement('div');
          ph.className = 'ini-ph'; ph.style.height = r.height + 'px';
          row.parentNode.insertBefore(ph, row);
          drag.ph = ph;
          document.body.appendChild(row);
          trash.hidden = false;
        }, 450), sx, sy };
      };
      const move = (e) => {
        if (lp && Math.hypot(e.clientX - lp.sx, e.clientY - lp.sy) > 10) { clearTimeout(lp.t); lp = null; }
        if (!drag || e.pointerId !== drag.pid) return;
        drag.row.style.top = (e.clientY - drag.dy) + 'px';
        const others = [...list.querySelectorAll('.ini-row')];
        const after = others.find((r) => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; }) || null;
        if (drag.ph.nextElementSibling !== after) list.insertBefore(drag.ph, after);
        const tb = trash.getBoundingClientRect();
        drag.overTrash = e.clientY > tb.top && e.clientY < tb.bottom && e.clientX > tb.left && e.clientX < tb.right;
        trash.classList.toggle('over', drag.overTrash);
        const lb = list.getBoundingClientRect();
        if (e.clientY < lb.top + 30) list.scrollTop -= 8; else if (e.clientY > lb.bottom - 30 && !drag.overTrash) list.scrollTop += 8;
      };
      const up = (e) => {
        if (lp) { clearTimeout(lp.t); lp = null; }
        if (!drag || e.pointerId !== drag.pid) return;
        const d = drag; drag = null;
        const cb = S().combat;
        const moved = cb.rows.find((r) => r.id === d.id);
        const turnId = cb.rows[cb.turn] && cb.rows[cb.turn].id;
        if (d.overTrash) {
          d.row.remove(); d.ph.remove();
          if (moved.kind === 'pc') { App.toast('I personaggi dei giocatori restano nel combattimento'); App.render(); return; }
          removeRow(moved.id); return;
        }
        const order = [...list.children].map((x) => (x === d.ph ? d.id : x.dataset && x.dataset.row)).filter(Boolean);
        d.row.remove(); d.ph.remove();
        cb.rows.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        cb.turn = Math.max(0, cb.rows.findIndex((r) => r.id === turnId));
        Store.save(); App.render();
      };
      list.addEventListener('pointerdown', down);
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
      document.addEventListener('pointercancel', up);
      list.addEventListener('contextmenu', (e) => e.preventDefault());
      return () => {
        document.removeEventListener('touchmove', touchBlock);
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        document.removeEventListener('pointercancel', up);
        if (drag) { drag.row.remove(); drag = null; }
      };
    }
  });

  function removeRow(id) {
    const cb = S().combat;
    const i = cb.rows.findIndex((r) => r.id === id);
    if (i < 0) return;
    const turnId = cb.rows[cb.turn] && cb.rows[cb.turn].id;
    const [r] = cb.rows.splice(i, 1);
    if (cb.sel === id) cb.sel = null;
    cb.turn = Math.max(0, cb.rows.findIndex((x) => x.id === turnId));
    if (turnId === id) cb.turn = Math.min(i, cb.rows.length - 1);
    Store.save(); App.render();
    App.toast(`«${r.name}» tolto dal combattimento`, { undo: () => { cb.rows.splice(i, 0, r); Store.save(); App.render(); } });
  }

  function keypad() {
    const r = S().combat.rows.find((x) => x.id === kp.id);
    App.openDialog(`<div class="kp"><div class="cap">Iniziativa di</div><div style="font-size: 18px; font-weight: 600">${esc(stats(r).name)}</div>
      <div class="kp-val" id="kp-val">${kp.val === '' ? '–' : kp.val}</div>
      <div class="kp-keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k) => `<button type="button" data-action="kp-key" data-k="${k}" class="${k === 'OK' ? 'ok' : k === 'C' ? 'clr' : ''}">${k === 'C' ? '⌫' : k}</button>`).join('')}</div>
      <button type="button" class="btn ghost" data-action="dlg-close">Annulla</button></div>`, 'narrow');
  }

  function addDialog() {
    const c = Store.owner(S().combat.own);
    const pngs = c && (c.world || c.npcs) ? (c.world || c.npcs).entities.filter((e) => e.type === 'png' && !e.dead) : [];
    App.openDialog(`<h2>Aggiungi al combattimento</h2><div class="dlg-body">
      <div class="cap">Mostri comuni</div>
      <div class="add-grid">${DATA.MONSTERS.map((m, i) => `<button type="button" class="add-opt" data-action="cb-addmon" data-i="${i}"><strong>${esc(m[0])}</strong><span class="muted">CA ${m[1]} · PF ${m[2]}</span></button>`).join('')}</div>
      ${pngs.length ? `<div class="cap">${S().combat.own[0] === 'o' ? 'PNG della one shot' : 'PNG della campagna'}</div><div class="add-grid">${pngs.map((e) => `<button type="button" class="add-opt" data-action="cb-addpng" data-id="${e.id}"><strong>${esc(e.name)}</strong><span class="muted">${e.png && DATA.CATS[e.png.cat] ? esc(DATA.CATS[e.png.cat][0]) : 'PNG'}</span></button>`).join('')}</div>` : ''}
      <div class="cap">Personalizzato</div>
      <div class="row" style="gap: 8px; align-items: flex-end; flex-wrap: wrap">
        <label class="field grow"><span>Nome</span><input class="input" id="dlg-name" placeholder="Es. Capo dei banditi" maxlength="30"></label>
        <label class="field" style="width: 80px"><span>CA</span><input class="input" id="dlg-ca" type="number" value="12"></label>
        <label class="field" style="width: 80px"><span>PF</span><input class="input" id="dlg-hp" type="number" value="10"></label>
        <label class="field" style="width: 80px"><span>Quanti</span><input class="input" id="dlg-n" type="number" value="1" min="1" max="12"></label>
      </div>
    </div><div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Chiudi</button><button type="button" class="btn primary" data-action="cb-addcustom">Aggiungi</button></div>`);
  }
  function addRows(base, n, kind) {
    const cb = S().combat;
    const same = cb.rows.filter((r) => r.base === base.name).length;
    for (let k = 0; k < n; k++) {
      const num = same + k + 1;
      const roll = 1 + Math.floor(Math.random() * 20);
      cb.rows.push({ id: 'r' + Store.uid(), kind, base: base.name, name: n > 1 || same ? base.name + ' ' + num : base.name, init: roll, hp: base.hp, max: base.hp, ca: base.ca, notes: base.notes || '' });
    }
    cb.sel = cb.rows[cb.rows.length - 1].id;
    Store.save(); App.closeDialog(); App.render();
    App.toast(n > 1 ? `${n} × ${base.name} aggiunti (iniziativa tirata a caso)` : `${base.name} aggiunto · iniziativa ${cb.rows[cb.rows.length - 1].init}`);
  }

  App.onInput({ 'cb-notes': (el) => { const r = S().combat.rows.find((x) => x.id === S().combat.sel); if (r) { r.notes = el.value; Store.save(); } } });
  App.act({
    'ini-sel': (el) => { S().combat.sel = el.dataset.id; Store.save(); App.render(); },
    'ini-kp': (el) => { kp = { id: el.dataset.id, val: '' }; keypad(); },
    'kp-key': (el) => {
      const k = el.dataset.k;
      if (k === 'C') kp.val = kp.val.slice(0, -1);
      else if (k === 'OK') {
        const r = S().combat.rows.find((x) => x.id === kp.id);
        if (r && kp.val !== '') r.init = +kp.val;
        Store.save(); App.closeDialog(); App.render(); return;
      } else if (kp.val.length < 2) kp.val += k;
      App.dialog.querySelector('#kp-val').textContent = kp.val === '' ? '–' : kp.val;
    },
    'cb-sort': () => {
      const cb = S().combat, turnId = cb.rows[cb.turn] && cb.rows[cb.turn].id;
      cb.rows.sort((a, b) => b.init - a.init);
      cb.turn = Math.max(0, cb.rows.findIndex((r) => r.id === turnId));
      Store.save(); App.render(); App.toast('Ordinati per iniziativa');
    },
    'cb-next': () => {
      const cb = S().combat;
      if (!cb.rows.length) return;
      cb.turn++;
      if (cb.turn >= cb.rows.length) { cb.turn = 0; cb.round++; App.toast('Round ' + cb.round); }
      cb.sel = cb.rows[cb.turn].id;
      Store.save(); App.render();
    },
    'cb-hp': (el) => {
      const r = S().combat.rows.find((x) => x.id === S().combat.sel); if (!r) return;
      const s = stats(r);
      s.obj.hp = Math.max(0, Math.min(s.max, s.hp + +el.dataset.d));
      Store.save(); App.render();
      if (s.obj.hp === 0 && s.hp > 0) App.toast(`${s.name} è a terra`);
    },
    'cb-remove': () => { const id = S().combat.sel; if (id) removeRow(id); },
    'cb-reset': (el) => {
      if (!App.confirmTap(el, 'Nuovo?')) return;
      S().combat = null; combat(); Store.save(); App.render(); App.toast('Nuovo combattimento: restano solo i personaggi');
    },
    'cb-add': () => addDialog(),
    'cb-addmon': (el) => { const m = DATA.MONSTERS[+el.dataset.i]; addRows({ name: m[0], ca: m[1], hp: m[2], notes: m[3] }, 1, 'mon'); },
    'cb-addpng': (el) => {
      const c = Store.owner(S().combat.own), e = c && (c.world || c.npcs) && (c.world || c.npcs).entities.find((x) => x.id === el.dataset.id);
      if (e) addRows({ name: e.name, ca: 10, hp: 8, notes: e.desc || '' }, 1, 'png');
    },
    'cb-addcustom': () => {
      const name = App.val('dlg-name').trim();
      if (!name) { App.dialog.querySelector('#dlg-name').classList.add('err'); return; }
      addRows({ name, ca: +App.val('dlg-ca') || 10, hp: Math.max(1, +App.val('dlg-hp') || 1), notes: '' }, Math.max(1, Math.min(12, +App.val('dlg-n') || 1)), 'mon');
    },
    'cb-editstat': () => {
      const r = S().combat.rows.find((x) => x.id === S().combat.sel); if (!r) return;
      App.openDialog(`<h2>${esc(r.name)}</h2><div class="dlg-body"><div class="row" style="gap: 8px; align-items: flex-end">
        <label class="field grow"><span>Nome</span><input class="input" id="dlg-name" value="${esc(r.name)}"></label>
        <label class="field" style="width: 80px"><span>CA</span><input class="input" id="dlg-ca" type="number" value="${r.ca}"></label>
        <label class="field" style="width: 90px"><span>PF max</span><input class="input" id="dlg-hp" type="number" value="${r.max}"></label></div></div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn primary" data-action="cb-statsave">Salva</button></div>`);
    },
    'cb-statsave': () => {
      const r = S().combat.rows.find((x) => x.id === S().combat.sel); if (!r) return;
      r.name = App.val('dlg-name').trim() || r.name; r.ca = +App.val('dlg-ca') || r.ca;
      const m = Math.max(1, +App.val('dlg-hp') || r.max); r.hp = Math.min(r.hp + (m - r.max), m); r.hp = Math.max(0, r.hp); r.max = m;
      Store.save(); App.closeDialog(); App.render();
    },
    'cb-pl': (el) => {
      const pl = Store.playlist(el.dataset.id);
      if (!pl || !pl.tracks.length) { App.toast('Playlist vuota: aggiungi brani da Impostazioni › Musica'); return; }
      S().selPl = pl.id;
      Player.play(pl.id, pl.tracks[0].id).then(() => App.render());
    }
  });
})();
