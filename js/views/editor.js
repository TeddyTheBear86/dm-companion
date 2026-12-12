/* EDITOR: scrittura di sessioni e one shot (scene a blocchi con i bottoni scorciatoia) */
(() => {
  const S = () => Store.s;
  const curScene = {};   // id documento -> scena aperta
  let focusId = null;
  let savedLabel = 'Salvato';

  function resolve(params) {
    if (params[0] === 's') {
      const c = Store.campaign(params[1]);
      const s = c && c.sessions.find((x) => x.id === params[2]);
      if (!s) return null;
      return { kind: 's', id: s.id, doc: s, c, cap: c.title + ' · Sessione ' + s.n, title: s.title, back: '#/campagna/' + c.id, play: `#/gioca/s/${c.id}/${s.id}` };
    }
    const o = Store.oneshot(params[1]);
    if (!o) return null;
    return { kind: 'o', id: o.id, doc: o, cap: 'One Shot · ' + o.genre, title: o.title, back: '#/oneshot', play: `#/gioca/o/${o.id}` };
  }
  let ctx = null;

  function blockHTML(b) {
    const sc = b.t === 'box' ? Store.shortcut(b.sc) : null;
    const italic = b.i === null || b.i === undefined ? (sc ? sc.italic : false) : b.i;
    const label = b.label || (sc ? sc.name : '');
    const ph = sc ? (sc.id === 'leggi' ? '«Le parole del PNG o il testo da leggere ad alta voce…»' : 'Scrivi qui il contenuto del box «' + sc.name + '»…') : 'Scrivi qui il testo della scena…';
    return `<div class="blk${b.t === 'box' ? ' box' : ''}${b.id === focusId ? ' focus' : ''}" data-bid="${b.id}" style="${sc ? 'background:' + sc.color : ''}">
      ${sc && sc.header !== false ? `<div class="box-h">${icon(sc.icon || 'quote', 14)}<input class="box-label" data-input="blk-label" data-bid="${b.id}" value="${esc(label)}" aria-label="Etichetta del box"></div>` : ''}
      <textarea class="ed" rows="1" data-input="blk-text" data-bid="${b.id}" placeholder="${esc(ph)}" aria-label="${sc ? esc(label) : 'Paragrafo'}" style="font-style: ${italic ? 'italic' : 'normal'}; font-weight: ${b.b ? 700 : 400}">${esc(b.text)}</textarea>
      <button type="button" class="blk-x" data-action="blk-del" data-bid="${b.id}" aria-label="Elimina questo blocco">×</button>
    </div>`;
  }

  function summary(sc) {
    const n = {};
    sc.blocks.forEach((b) => { if (b.t === 'box') { const name = Store.shortcut(b.sc).name; n[name] = (n[name] || 0) + 1; } });
    const parts = Object.keys(n).map((k) => n[k] + ' ' + k);
    return parts.length ? parts.join(' · ') : (sc.blocks.length ? 'Solo testo' : 'Da scrivere');
  }

  App.route('scrivi', {
    nav: null,
    render(params) {
      ctx = resolve(params);
      if (!ctx) return `<div class="page">${App.header({ title: 'Documento non trovato', fallback: '#/home' })}</div>`;
      const d = ctx.doc;
      if (!d.scenes.length) d.scenes.push(Store.newScene(1));
      const i = Math.min(curScene[ctx.id] || 0, d.scenes.length - 1);
      curScene[ctx.id] = i;
      const sc = d.scenes[i];
      const fb = sc.blocks.find((b) => b.id === focusId);
      const fsc = fb && fb.t === 'box' ? Store.shortcut(fb.sc) : null;
      const fIt = fb ? (fb.i === null || fb.i === undefined ? (fsc ? fsc.italic : false) : fb.i) : false;
      return `<div class="page">
        ${App.header({ cap: ctx.cap, fallback: ctx.back,
          titleHTML: `<input class="title-input" data-input="doc-title" value="${esc(d.title)}" placeholder="${ctx.kind === 'o' ? 'Titolo della one shot' : 'Titolo della sessione'}" aria-label="Titolo">`,
          right: `<span class="muted save-state">${icon('check', 16)} <span id="save-state">${savedLabel}</span></span>
            ${ctx.kind === 'o' ? `<button type="button" class="btn" data-action="os-details">${icon('sliders', 18)} Dettagli</button>` : ''}
            <a class="btn" href="${ctx.play}">Anteprima</a>
            <a class="btn primary" href="${ctx.play}">${icon('play', 16)} Gioca</a>` })}
        <div class="toolbar pnl" role="toolbar" aria-label="Formattazione e inserimento">
          <div class="row" style="gap: 4px; padding-right: 8px; border-right: 1px solid var(--line)">
            <button type="button" class="icon-btn tb-btn" data-action="blk-bold" aria-pressed="${!!(fb && fb.b)}" aria-label="Grassetto sul blocco selezionato" style="font-weight: 700">B</button>
            <button type="button" class="icon-btn tb-btn" data-action="blk-italic" aria-pressed="${fIt}" aria-label="Corsivo sul blocco selezionato" style="font-style: italic; font-family: var(--serif); font-size: 20px">I</button>
            <button type="button" class="btn small ghost" data-action="blk-add" data-t="p">¶ Testo</button>
          </div>
          <span class="cap" style="padding: 0 4px">Inserisci</span>
          <div class="row tb-scroll" style="gap: 6px">
            ${S().shortcuts.map((x) => `<button type="button" class="tb-sc" data-action="blk-add" data-t="box" data-sc="${x.id}"><span style="background: ${x.color}">${icon(x.icon || 'quote', 16)}</span>${esc(x.name)}</button>`).join('')}
          </div>
          <label class="icon-btn tb-btn" style="margin-left: auto; cursor: pointer" aria-label="Importa testo da file">${icon('upload', 20)}<input type="file" accept=".txt,.md,text/plain,text/markdown" data-input="doc-import" class="sr"></label>
          <a class="icon-btn tb-btn dashed" href="#/impostazioni/scorciatoie" aria-label="Gestisci i bottoni scorciatoia">${icon('sliders', 20)}</a>
        </div>
        <div class="editor">
          <article class="paper scroll" id="paper">
            <input class="scene-title" data-input="scene-title" value="${esc(sc.title)}" placeholder="Titolo della scena" aria-label="Titolo della scena">
            ${sc.blocks.map(blockHTML).join('')}
            ${sc.blocks.length ? '' : '<div class="paper-empty">Scena vuota: tocca «¶ Testo» o un bottone «Inserisci» per iniziare.</div>'}
            <button type="button" class="paper-add" data-action="blk-add" data-t="p">+ Aggiungi testo</button>
          </article>
          <aside class="pnl scenes scroll">
            <div class="cap">Scene</div>
            ${d.scenes.map((s, k) => `<button type="button" class="scene-item" data-action="scene-pick" data-i="${k}" aria-current="${k === i}">
              <strong class="ellipsis">${k + 1} · ${esc(s.title.replace(/^Scena \d+\s*—\s*/, '') || 'Senza titolo')}</strong><span class="muted">${esc(summary(s))}</span></button>`).join('')}
            <button type="button" class="btn dashed" data-action="scene-add">${icon('plus', 18)} Nuova scena</button>
            ${d.scenes.length > 1 ? `<button type="button" class="btn small danger" data-action="scene-del">Elimina questa scena</button>` : ''}
            ${ctx.kind === 'o' ? `<div class="cap" style="margin-top: 6px">Sinossi</div>
              <button type="button" class="syn-edit" data-action="os-details">${d.synopsis ? esc(d.synopsis) : '<span class="muted">Tocca per scrivere la sinossi…</span>'}</button>` : ''}
            ${ctx.kind === 'o' ? `<div class="cap" style="margin-top: 6px">Giocatori · ${(d.pcs || []).length}</div>${Views.partyList(d.pcs || (d.pcs = []), 'o:' + d.id)}` : ''}
            <div class="hint">Tocca un blocco per selezionarlo: B e I lo rendono grassetto o corsivo, e i bottoni <strong>Inserisci</strong> aggiungono il box subito dopo.</div>
          </aside>
        </div>
      </div>`;
    },
    mount(el) {
      el.querySelectorAll('textarea.ed').forEach(autosize);
      if (focusId) {
        const t = el.querySelector(`textarea[data-bid="${focusId}"]`);
        if (t && App._focusAfter) { t.focus(); App._focusAfter = false; }
      }
      const onFocus = (e) => {
        const b = e.target.closest && e.target.closest('.blk');
        if (!b) return;
        if (focusId !== b.dataset.bid) {
          document.querySelectorAll('.blk.focus').forEach((x) => x.classList.remove('focus'));
          b.classList.add('focus');
          focusId = b.dataset.bid;
          syncToolbar();
        }
      };
      el.addEventListener('focusin', onFocus);
      return () => el.removeEventListener('focusin', onFocus);
    }
  });

  function autosize(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
  function scene() { return ctx.doc.scenes[curScene[ctx.id] || 0]; }
  function block(id) { return scene().blocks.find((b) => b.id === id); }
  function touched() {
    savedLabel = 'Modifiche salvate';
    const s = document.getElementById('save-state'); if (s) s.textContent = savedLabel;
    Store.save();
  }
  function syncToolbar() {
    const b = block(focusId);
    const sc = b && b.t === 'box' ? Store.shortcut(b.sc) : null;
    const it = b ? (b.i === null || b.i === undefined ? (sc ? sc.italic : false) : b.i) : false;
    const bb = document.querySelector('[data-action="blk-bold"]'), ib = document.querySelector('[data-action="blk-italic"]');
    if (bb) bb.setAttribute('aria-pressed', !!(b && b.b));
    if (ib) ib.setAttribute('aria-pressed', !!it);
  }
  function rerender(focusNew) { App._focusAfter = !!focusNew; App.render(); }

  App.onInput({
    'doc-title': (el) => { ctx.doc.title = el.value; touched(); },
    'scene-title': (el) => { scene().title = el.value; touched(); },
    'blk-text': (el) => { const b = block(el.dataset.bid); if (b) { b.text = el.value; autosize(el); touched(); } },
    'blk-label': (el) => { const b = block(el.dataset.bid); if (b) { b.label = el.value; touched(); } }
  });
  App.onChange({
    'doc-import': (el) => {
      const f = el.files && el.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const parts = String(r.result).split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
        let added = 0, scenes = 0;
        let target = scene();
        parts.forEach((t) => {
          if (/^#+\s|^scena\s+\d+/i.test(t)) {
            target = { id: Store.uid(), title: t.replace(/^#+\s*/, '').split('\n')[0], blocks: [] };
            const rest = t.split('\n').slice(1).join('\n').trim();
            if (rest) target.blocks.push(Store.para(rest));
            ctx.doc.scenes.push(target); scenes++;
          } else { target.blocks.push(Store.para(t)); added++; }
        });
        if (!ctx.doc.title) ctx.doc.title = f.name.replace(/\.[^.]+$/, '');
        touched(); App.render();
        App.toast(`Importati ${added} paragrafi${scenes ? ' e ' + scenes + ' scene' : ''} da ${f.name}`);
      };
      r.readAsText(f);
      el.value = '';
    }
  });

  App.act({
    'blk-add': (el) => {
      const nb = el.dataset.t === 'box' ? Store.box(el.dataset.sc) : Store.para('');
      const bl = scene().blocks;
      const i = bl.findIndex((b) => b.id === focusId);
      bl.splice(i < 0 ? bl.length : i + 1, 0, nb);
      focusId = nb.id; touched(); rerender(true);
      setTimeout(() => { const t = document.querySelector(`textarea[data-bid="${nb.id}"]`); if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 50);
    },
    'blk-del': (el) => {
      const bl = scene().blocks;
      const i = bl.findIndex((b) => b.id === el.dataset.bid);
      if (i < 0) return;
      const [b] = bl.splice(i, 1);
      if (focusId === b.id) focusId = null;
      touched(); rerender();
      App.toast('Blocco eliminato', { undo: () => { bl.splice(i, 0, b); touched(); rerender(); } });
    },
    'blk-bold': () => { const b = block(focusId); if (!b) { App.toast('Tocca prima un blocco di testo'); return; } b.b = !b.b; touched(); rerender(true); },
    'blk-italic': () => {
      const b = block(focusId); if (!b) { App.toast('Tocca prima un blocco di testo'); return; }
      const sc = b.t === 'box' ? Store.shortcut(b.sc) : null;
      const cur = b.i === null || b.i === undefined ? (sc ? sc.italic : false) : b.i;
      b.i = !cur; touched(); rerender(true);
    },
    'scene-pick': (el) => { curScene[ctx.id] = +el.dataset.i; focusId = null; App.render(); const p = document.getElementById('paper'); if (p) p.scrollTop = 0; },
    'scene-add': () => { ctx.doc.scenes.push(Store.newScene(ctx.doc.scenes.length + 1)); curScene[ctx.id] = ctx.doc.scenes.length - 1; focusId = null; touched(); App.render(); setTimeout(() => { const t = document.querySelector('[data-input="scene-title"]'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } }, 50); },
    'scene-del': (el) => {
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const i = curScene[ctx.id] || 0;
      const [s] = ctx.doc.scenes.splice(i, 1);
      curScene[ctx.id] = Math.max(0, i - 1); touched(); App.render();
      const doc = ctx.doc;
      App.toast('Scena eliminata', { undo: () => { doc.scenes.splice(i, 0, s); Store.save(); App.render(); } });
    },
    'os-details': () => {
      const o = ctx.doc;
      App.draft = { color: o.color, icon: o.icon };
      const SYM = ['moon', 'eye', 'flame', 'mountain', 'tree', 'castle', 'swords', 'skull', 'crown', 'map'];
      App.openDialog(`<h2>Dettagli della one shot</h2>
        <div class="dlg-body">
          <label class="field"><span>Genere</span><input class="input" id="dlg-genre" value="${esc(o.genre)}" list="genres"><datalist id="genres"><option>Horror</option><option>Mistero</option><option>Esplorazione</option><option>Combattimento</option></datalist></label>
          <div class="row" style="gap: 10px; align-items: flex-end">
            <label class="field grow"><span>Livello</span><input class="input" id="dlg-level" type="number" min="1" max="20" value="${esc(o.level)}"></label>
            <label class="field grow"><span>Durata</span><input class="input" id="dlg-dur" value="${esc(o.duration)}"></label>
          </div>
          <label class="field"><span>Sinossi</span><textarea class="input area" id="dlg-syn" rows="5" placeholder="Di cosa parla, dove inizia, qual è il colpo di scena…">${esc(o.synopsis || '')}</textarea></label>
          <div class="field"><span>Colore e simbolo</span>
            <div class="colors">${['amber', 'red', 'green', 'blue', 'purple'].map((x) => `<button type="button" data-action="dlg-pick" data-k="color" data-v="${x}" aria-pressed="${x === o.color}" aria-label="${x}" style="background: ${TINTS[x][1]}"></button>`).join('')}</div>
            <div class="icon-row" style="margin-top: 8px">${SYM.map((x) => `<button type="button" class="icon-pick" data-action="dlg-pick" data-k="icon" data-v="${x}" aria-pressed="${x === o.icon}" aria-label="${x}">${icon(x, 22, 1.6)}</button>`).join('')}</div>
          </div>
        </div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button><button type="button" class="btn primary" data-action="os-details-save">Salva</button></div>`);
    },
    'os-details-save': () => {
      const o = ctx.doc;
      o.genre = App.val('dlg-genre').trim() || o.genre;
      o.level = App.val('dlg-level') || o.level;
      o.duration = App.val('dlg-dur').trim() || o.duration;
      o.synopsis = App.val('dlg-syn').trim();
      if (App.draft) { o.color = App.draft.color || o.color; o.icon = App.draft.icon || o.icon; }
      touched(); App.closeDialog(); App.render();
    }
  });
  window.addEventListener('hashchange', () => { focusId = null; savedLabel = 'Salvato'; });
})();
