/* MUSICHE: playlist, brani (riordinabili) e launchpad degli effetti */
(() => {
  const S = () => Store.s;
  const COLORS = ['amber', 'red', 'green', 'blue', 'purple'];

  /* Launchpad riutilizzato anche in Combattimento */
  Views.pads = function (opts = {}) {
    const bank = S().banks[S().bank] || S().banks[0];
    const editing = !!opts.editable && App.editingPads;
    return `<div class="banks" role="tablist" aria-label="Banchi">
        ${S().banks.map((b, i) => {
          const on = i === S().bank;
          return `<button type="button" role="tab" aria-selected="${on}" data-action="bank" data-i="${i}" style="${on ? `background: ${TINTS[b.color][1]}` : ''}">${esc(b.name)}</button>`;
        }).join('')}
      </div>
      <div class="pads${opts.small ? ' small' : ''}">
        ${bank.pads.map((p, i) => {
          const key = S().bank + '-' + i;
          const tint = TINTS[bank.color] || TINTS.amber;
          if (!p) return `<button type="button" class="pad empty${editing ? ' edit' : ''}" data-action="pad" data-i="${i}" style="${editing ? 'color: var(--amber)' : ''}" aria-label="${editing ? 'Aggiungi un suono' : 'Spazio vuoto'}">${editing ? icon('plus', 24) + '<span>Aggiungi</span>' : '<span>Vuoto</span>'}</button>`;
          const on = FX.isOn(key);
          return `<button type="button" class="pad${FX.hasSound(p) ? '' : ' nofile'}${editing ? ' edit' : ''}${on ? ' active' : ''}" data-action="pad" data-i="${i}" data-pad="${key}"
            style="background: ${on ? tint[1] : tint[0]}; color: ${on ? 'var(--ink)' : tint[1]}" aria-label="${editing ? 'Modifica' : 'Suona'} ${esc(p.name)}">
            ${icon(p.loop ? 'repeat' : 'wave', opts.small ? 20 : 24, 1.8)}<span>${esc(p.name)}</span>${p.loop ? '<span class="loop">LOOP</span>' : ''}
          </button>`;
        }).join('')}
      </div>
      <div class="row">
        <label class="vol grow">${icon('volume', 18)}<span style="font-size: 12px">Effetti</span><input type="range" min="0" max="1" step="0.05" value="${S().fxVol}" data-input="fx-vol"></label>
        <button type="button" class="btn small danger" data-action="stop-fx">${icon('stop', 16)} Ferma tutto</button>
      </div>`;
  };

  App.route('musiche', {
    nav: 'musiche',
    render() {
      const sel = Store.playlist(S().selPl) || S().playlists[0];
      const cur = S().current.trackId;
      const editing = App.editingPads;
      const t = TINTS[sel ? sel.color : 'amber'] || TINTS.amber;
      return `<div class="music">
        <section class="pnl" aria-label="Playlist">
          <h2 class="h-serif" style="font-size: 24px; padding: 0 4px">Playlist</h2>
          <div class="scroll" style="flex: 1; display: flex; flex-direction: column; gap: 6px">
            ${S().playlists.map((p) => {
              const pt = TINTS[p.color] || TINTS.amber;
              return `<button type="button" class="pl-item${sel && p.id === sel.id ? ' sel' : ''}" data-action="sel-pl" data-id="${p.id}">
                <span class="swatch" style="background: ${pt[0]}; color: ${pt[1]}">${icon('music', 20, 1.8)}</span>
                <span class="grow" style="min-width: 0"><span class="ellipsis" style="display: block; font-weight: 600; font-size: 14px">${esc(p.name)}</span><span class="muted" style="font-size: 12px">${p.tracks.length} brani</span></span>
              </button>`;
            }).join('')}
          </div>
          <button type="button" class="btn dashed" data-action="new-pl">${icon('plus', 18)} Nuova playlist</button>
        </section>

        <section class="pnl" aria-label="Brani">
          ${sel ? `<div class="tracks-head">
            <span class="swatch" style="width: 60px; height: 60px; border-radius: 14px; background: ${t[0]}; color: ${t[1]}">${icon('music', 30, 1.6)}</span>
            <div class="grow" style="min-width: 0"><div class="cap">Playlist</div><h2 class="h-serif ellipsis" style="font-size: 28px">${esc(sel.name)}</h2></div>
            <button type="button" class="icon-btn boxed" data-action="edit-pl" aria-label="Modifica playlist">${icon('edit', 20)}</button>
            <a class="btn" href="#/impostazioni/musica" aria-label="Aggiungi brani">${icon('plus', 18)}<span class="lbl">Aggiungi brani</span></a>
          </div>
          <div class="scroll" id="track-list" style="flex: 1; display: flex; flex-direction: column; gap: 6px">
            ${sel.tracks.length ? sel.tracks.map((tr, i) => `
              <div class="trk${tr.id === cur ? ' now' : ''}" data-track="${tr.id}">
                <button type="button" class="main" data-action="play-track" data-pl="${sel.id}" data-id="${tr.id}">
                  <span class="n">${i + 1}</span><span class="t-title ellipsis">${esc(tr.title)}</span>
                  <span class="src ${tr.src === 'yt' ? 'yt' : 'local'}">${tr.src === 'yt' ? 'YouTube' : 'Locale'}</span>
                  <span class="muted dur" style="font-size: 13px; width: 44px; text-align: right">${esc(tr.dur || '')}</span>
                </button>
                <span class="icon-btn handle" data-handle="${tr.id}" aria-label="Trascina per spostare" role="img">${icon('grip', 20, 3)}</span>
                <button type="button" class="icon-btn" data-action="rm-track" data-id="${tr.id}" aria-label="Togli ${esc(tr.title)} dalla playlist">${icon('x', 18)}</button>
              </div>`).join('') : `<div class="empty">Questa playlist è vuota.<br>Importa file dal tablet o aggiungi link YouTube da <a href="#/impostazioni/musica" style="color: var(--amber); font-weight: 600">Impostazioni › Musica</a>.</div>`}
          </div>
          <div class="muted" style="font-size: 12px">Tocca un brano per ascoltarlo · trascina la maniglia per cambiare l'ordine.</div>` : ''}
        </section>

        <section class="pnl" aria-label="Launchpad effetti sonori">
          <div class="row" style="justify-content: space-between; flex-wrap: wrap; gap: 8px">
            <h2 class="h-serif" style="font-size: 24px">Launchpad</h2>
            <div class="row" style="gap: 6px">
              <label class="btn small" title="Sostituisci i suoni con i tuoi: ogni file va sul pad con lo stesso nome">${icon('upload', 16)} Pacchetto<input type="file" accept=".zip,application/zip,audio/*" multiple class="sr" data-input="fx-pack"></label>
              <button type="button" class="btn small${editing ? ' primary' : ''}" data-action="edit-pads" aria-pressed="${editing}">${editing ? 'Fatto' : 'Modifica pad'}</button>
            </div>
          </div>
          ${Views.pads({ editable: true })}
        </section>
      </div>`;
    }
  });

  /* ---------- brani ---------- */
  async function removeTrack(plId, trackId, fromLibrary) {
    const pl = Store.playlist(plId);
    if (!pl) return;
    const tr = pl.tracks.find((t) => t.id === trackId);
    if (!tr) return;
    Player.stopIfTrack(trackId);
    const i = pl.tracks.indexOf(tr);
    pl.tracks.splice(i, 1);
    Store.save(); App.render();
    if (fromLibrary) {
      if (tr.fileId) { try { await DB.del(tr.fileId); } catch (e) {} }
      App.toast('Brano eliminato');
      return;
    }
    // il file resta salvato finché il tempo per annullare non è passato
    let undone = false;
    App.toast('Brano tolto dalla playlist', { undo: () => { undone = true; pl.tracks.splice(i, 0, tr); Store.save(); App.render(); } });
    setTimeout(async () => { if (!undone && tr.fileId && !S().playlists.some((p) => p.tracks.some((x) => x.fileId === tr.fileId))) { try { await DB.del(tr.fileId); } catch (e) {} } }, 5600);
  }
  Views.removeTrack = removeTrack;

  function startDrag(handle, e) {
    const row = handle.closest('.trk');
    const list = document.getElementById('track-list');
    if (!row || !list) return;
    e.preventDefault();
    row.classList.add('dragging');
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
      Store.save(); App.render();
    };
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  }
  App.onDown((e) => { const h = e.target.closest && e.target.closest('[data-handle]'); if (!h) return false; startDrag(h, e); return true; });

  /* ---------- finestre ---------- */
  const colorsHTML = (sel) => `<div class="colors" role="group" aria-label="Colore">${COLORS.map((c) => `<button type="button" data-action="dlg-pick" data-k="color" data-v="${c}" aria-pressed="${c === sel}" aria-label="${c}" style="background: ${TINTS[c][1]}"></button>`).join('')}</div>`;
  function plDialog(pl) {
    App.draft = { id: pl.id, color: pl.color };
    App.openDialog(`<h2>Playlist</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(pl.name)}" maxlength="40"></label>
        <div class="field"><span>Colore</span>${colorsHTML(pl.color)}</div>
      </div>
      <div class="dlg-actions">
        ${S().playlists.length > 1 ? `<button type="button" class="btn danger" data-action="pl-delete" style="margin-right: auto">Elimina</button>` : ''}
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="pl-save">Salva</button>
      </div>`);
  }
  function padDialog(i) {
    const bank = S().banks[S().bank];
    const p = bank.pads[i];
    App.draft = { i, file: null };
    App.openDialog(`<h2>${p ? 'Modifica pad' : 'Nuovo pad'}</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome</span><input class="input" id="dlg-name" value="${esc(p ? p.name : '')}" placeholder="Es. Spade" maxlength="24"></label>
        <div class="field"><span>Suono</span>
          <div class="row"><span class="grow ellipsis muted" id="dlg-file">${p && p.fileId ? 'Suono tuo' : p && FX.builtin(p) ? 'Suono incluso nell\u2019app' : 'Nessun suono'}</span>
          <label class="btn">${icon('folder', 18)} Scegli file<input type="file" accept="audio/*" data-input="pad-file" class="sr"></label></div>
          <div class="muted" style="font-size: 12px">Suoni gratuiti e riutilizzabili: freesound.org (filtro CC0), pixabay.com/sound-effects, kenney.nl.</div>
        </div>
        <label class="check-row"><span>Ripeti in loop (per suoni d'ambiente)</span><input type="checkbox" id="dlg-loop"${p && p.loop ? ' checked' : ''}></label>
      </div>
      <div class="dlg-actions">
        ${p ? '<button type="button" class="btn danger" data-action="pad-remove" style="margin-right: auto">Svuota pad</button>' : ''}
        ${p && p.fileId && FX.builtin(p) ? '<button type="button" class="btn" data-action="pad-builtin">Torna al suono incluso</button>' : ''}
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="pad-save">Salva</button>
      </div>`);
  }
  function bankDialog() {
    const b = S().banks[S().bank];
    App.draft = { color: b.color };
    App.openDialog(`<h2>Banco «${esc(b.name)}»</h2><div class="dlg-body">
      <label class="field"><span>Nome del banco</span><input class="input" id="dlg-name" value="${esc(b.name)}" maxlength="20"></label>
      <div class="field"><span>Colore</span>${colorsHTML(b.color)}</div></div>
      <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn primary" data-action="bank-save">Salva</button></div>`);
  }

  App.act({
    'sel-pl': (el) => { S().selPl = el.dataset.id; App.importTarget = el.dataset.id; Store.save(); App.render(); },
    'new-pl': () => {
      const pl = { id: Store.uid(), name: 'Nuova playlist', color: COLORS[S().playlists.length % COLORS.length], tracks: [] };
      S().playlists.push(pl); S().selPl = pl.id; Store.save(); App.render(); plDialog(pl);
    },
    'edit-pl': () => { const pl = Store.playlist(S().selPl); if (pl) plDialog(pl); },
    'pl-save': () => {
      const pl = Store.playlist(App.draft.id);
      if (pl) { pl.name = App.val('dlg-name').trim() || pl.name; pl.color = App.draft.color || pl.color; }
      Store.save(); App.closeDialog(); App.render();
    },
    'pl-delete': async (el) => {
      const pl = Store.playlist(App.draft && App.draft.id);
      if (!pl) return;
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      for (const t of pl.tracks) { Player.stopIfTrack(t.id); if (t.fileId) { try { await DB.del(t.fileId); } catch (e) {} } }
      S().playlists = S().playlists.filter((p) => p.id !== pl.id);
      S().selPl = S().playlists[0] ? S().playlists[0].id : null;
      Store.save(); App.closeDialog(); App.render(); App.toast('Playlist eliminata');
    },
    'rm-track': (el) => removeTrack(S().selPl, el.dataset.id, false),
    'edit-pads': () => { App.editingPads = !App.editingPads; App.render(); },
    bank: (el) => {
      const i = +el.dataset.i;
      if (App.editingPads && i === S().bank) { bankDialog(); return; }
      S().bank = i; Store.save(); App.render();
    },
    'bank-save': () => { const b = S().banks[S().bank]; b.name = App.val('dlg-name').trim() || b.name; b.color = App.draft.color || b.color; Store.save(); App.closeDialog(); App.render(); },
    pad: (el) => {
      const i = +el.dataset.i;
      if (App.editingPads && App.current.name === 'musiche') { padDialog(i); return; }
      FX.trigger(S().bank, i);
    },
    'pad-save': async () => {
      const bank = S().banks[S().bank];
      const d = App.draft;
      const name = App.val('dlg-name').trim();
      const loop = App.dialog.querySelector('#dlg-loop').checked;
      const old = bank.pads[d.i];
      if (!name) { App.dialog.querySelector('#dlg-name').classList.add('err'); App.toast('Dai un nome al pad'); return; }
      const pad = old ? { ...old } : { name, loop, fileId: null };
      pad.name = name; pad.loop = loop;
      if (d.file) {
        const fid = Store.uid();
        try { await DB.put(fid, d.file); } catch (e) { App.toast('Spazio insufficiente per il file'); return; }
        if (old && old.fileId) { FX.stopKey(S().bank + '-' + d.i); try { await DB.del(old.fileId); } catch (e) {} }
        pad.fileId = fid;
        DB.persist();
      }
      if (old && old.loop !== loop) FX.stopKey(S().bank + '-' + d.i);
      bank.pads[d.i] = pad;
      Store.save(); App.closeDialog(); App.render();
    },
    'pad-builtin': async () => {
      const bank = S().banks[S().bank], i = App.draft.i, p = bank.pads[i];
      FX.stopKey(S().bank + '-' + i);
      const old = p.fileId; p.fileId = null; Store.save(); App.closeDialog(); App.render();
      if (old) { try { await DB.del(old); } catch (e) {} }
      App.toast('Il pad usa di nuovo il suono incluso');
    },
    'pad-remove': async () => {
      const bank = S().banks[S().bank];
      const i = App.draft.i, old = bank.pads[i];
      FX.stopKey(S().bank + '-' + i);
      if (old && old.fileId) { try { await DB.del(old.fileId); } catch (e) {} }
      bank.pads[i] = null;
      Store.save(); App.closeDialog(); App.render();
    },
    'stop-fx': () => { FX.stopAll(); App.toast('Effetti fermati'); }
  });
  App.onInput({ 'fx-vol': (el) => FX.setVol(+el.value) });

  /* ---------- pacchetto di effetti: ogni file va sul pad con lo stesso nome ---------- */
  const key = (n) => String(n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.[a-z0-9]{2,4}$/, '').replace(/^\d+[\s._-]*/, '').replace(/[^a-z0-9]+/g, '');
  const AUDIO = /\.(ogg|oga|opus|mp3|m4a|aac|wav|flac|webm)$/i;
  const MIME = { ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', webm: 'audio/webm' };
  // legge uno zip (anche compresso) senza librerie esterne
  async function unzip(file) {
    const buf = new DataView(await file.arrayBuffer()), out = [];
    let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (buf.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('zip');
    const count = buf.getUint16(eocd + 10, true); let p = buf.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    for (let k = 0; k < count; k++) {
      if (buf.getUint32(p, true) !== 0x02014b50) break;
      const method = buf.getUint16(p + 10, true), csize = buf.getUint32(p + 20, true);
      const nl = buf.getUint16(p + 28, true), xl = buf.getUint16(p + 30, true), cl = buf.getUint16(p + 32, true), off = buf.getUint32(p + 42, true);
      const name = dec.decode(new Uint8Array(buf.buffer, p + 46, nl));
      p += 46 + nl + xl + cl;
      const base = name.split('/').pop();
      if (!base || base.startsWith('.') || !AUDIO.test(base)) continue;
      const start = off + 30 + buf.getUint16(off + 26, true) + buf.getUint16(off + 28, true);
      let data = new Blob([new Uint8Array(buf.buffer, start, csize)]);
      if (method === 8) data = await new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      else if (method !== 0) continue;
      const ext = base.split('.').pop().toLowerCase();
      out.push(new File([data], base, { type: MIME[ext] || '' }));
    }
    return out;
  }
  App.onChange({
    'fx-pack': async (el) => {
      const picked = [...(el.files || [])]; el.value = '';
      if (!picked.length) return;
      App.toast('Carico il pacchetto…', { ms: 20000 });
      let files = [];
      for (const f of picked) {
        if (/\.zip$/i.test(f.name) || f.type === 'application/zip') { try { files.push(...await unzip(f)); } catch (e) { App.toast('Non riesco ad aprire «' + f.name + '»'); return; } }
        else if (AUDIO.test(f.name) || (f.type || '').startsWith('audio/')) files.push(f);
      }
      const pads = [];
      S().banks.forEach((b, bi) => b.pads.forEach((p, pi) => { if (p) pads.push({ p, bi, pi, k: key(p.name) }); }));
      let ok = 0; const unknown = [];
      for (const f of files) {
        const k = key(f.name), hit = pads.filter((x) => x.k === k);
        if (!hit.length) { unknown.push(f.name); continue; }
        for (const h of hit) {
          const fid = Store.uid();
          try { await DB.put(fid, f); } catch (e) { App.toast('Spazio insufficiente nel tablet'); Store.save(); App.render(); return; }
          FX.stopKey(h.bi + '-' + h.pi);
          const old = h.p.fileId; h.p.fileId = fid;
          if (old) { try { await DB.del(old); } catch (e) {} }
          ok++;
        }
      }
      DB.persist(); Store.save(); App.render();
      App.toast(ok ? `${ok} effetti caricati sui pad${unknown.length ? ` · ${unknown.length} file senza un pad con lo stesso nome` : ''}` : 'Nessun file ha il nome di un pad: rinomina i file come i pad (es. «Spade.ogg»)', { ms: 5000 });
    }
  });
  App.onChange({
    'pad-file': (el) => {
      const f = el.files[0];
      if (f && App.draft) { App.draft.file = f; const l = App.dialog.querySelector('#dlg-file'); l.textContent = f.name; l.classList.remove('muted'); }
    }
  });
})();
