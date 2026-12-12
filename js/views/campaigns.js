/* CAMPAGNE, CAMPAGNA, NUOVA CAMPAGNA, ONE SHOT */
(() => {
  const S = () => Store.s;
  const COLORS = ['amber', 'red', 'green', 'blue', 'purple'];
  const SYMBOLS = ['skull', 'crown', 'ship', 'tree', 'flame', 'mountain', 'castle', 'eye', 'moon', 'map'];
  let tab = 'attive';
  let editCamps = false;
  let editSessions = false;
  let editShots = false;
  let chap = 'Tutte';
  let genre = 'Tutte';
  let query = '';
  let draft = null; // nuova campagna

  const sym = (name, size, sw) => icon(SYMBOLS.includes(name) || ICONS[name] ? name : 'map', size, sw || 1.3);

  /* ---------- elenco campagne ---------- */
  App.route('campagne', {
    nav: null,
    render() {
      const list = S().campaigns.filter((c) => (tab === 'attive' ? !c.archived : c.archived));
      const nA = S().campaigns.filter((c) => !c.archived).length, nC = S().campaigns.length - nA;
      return `<div class="page${editCamps ? ' wiggling' : ''}">
        ${App.header({ cap: 'Home', title: 'Campagne', fallback: '#/home', right: editCamps
          ? `<span class="muted" style="font-size: 13px">Tocca × per eliminare una campagna</span><button type="button" class="btn primary" data-action="camps-done">Fatto</button>`
          : `<div class="seg" role="group" aria-label="Filtro">
            <button type="button" data-action="camp-tab" data-t="attive" aria-pressed="${tab === 'attive'}">Attive · ${nA}</button>
            <button type="button" data-action="camp-tab" data-t="concluse" aria-pressed="${tab === 'concluse'}">Concluse · ${nC}</button>
          </div>
          ${list.length ? `<button type="button" class="icon-btn boxed" data-action="camps-wiggle" aria-label="Elimina campagne" title="Elimina campagne">${icon('trash', 20)}</button>` : ''}
          <a class="btn primary" href="#/nuova-campagna">${icon('plus', 18)} Nuova campagna</a>` })}
        <div class="card-grid scroll">
          ${list.length ? list.map((c, i) => {
            const t = TINTS[c.color] || TINTS.amber;
            const next = c.sessions.find((s) => s.status === 'next');
            const chapter = c.chapters[c.chapters.length - 1] || '';
            const tag = editCamps ? 'div' : 'a';
            return `<${tag} class="camp-card pnl${editCamps ? ' jiggle' : ''}" ${editCamps ? `style="animation-delay: ${(i % 3) * -0.09}s"` : `href="#/campagna/${c.id}" data-long="camps-wiggle"`}>
              ${editCamps ? `<button type="button" class="del-x" data-action="camp-ask-delete" data-cid="${c.id}" aria-label="Elimina la campagna ${esc(c.title)}">×</button>` : ''}
              <div class="camp-art" style="background: ${t[0]}; color: ${t[1]}">${sym(c.icon, 84, 1.2)}
                <span class="chip" style="position: absolute; top: 14px; left: 14px; background: var(--bg); color: ${t[1]}">${esc(c.system)}</span>
                ${c.archived ? `<span class="chip" style="position: absolute; top: 14px; right: 14px; background: var(--bg); color: var(--green)">Conclusa</span>` : ''}
              </div>
              <div class="camp-body">
                <h2 class="h-serif" style="font-size: 25px">${esc(c.title)}</h2>
                <div style="font-size: 14px; color: var(--soft)">${esc(chapter)} · ${c.sessions.length} sessioni</div>
                ${c.desc ? `<p class="syn clamp3">${esc(c.desc)}</p>` : ''}
                <div class="muted" style="font-size: 13px">${next ? 'Prossima: ' + App.fmtDate(next.date, true) : 'Nessuna sessione in programma'}</div>
                <div class="row" style="margin-top: auto; justify-content: space-between">
                  <div class="row" style="gap: 0">${c.pcs.slice(0, 5).map((p) => `<span class="avatar mini">${esc((p.name || '?')[0])}</span>`).join('')}</div>
                  <span style="color: ${t[1]}">${icon('arrow', 22)}</span>
                </div>
              </div>
            </${tag}>`;
          }).join('') : `<div class="empty pnl" style="grid-column: 1 / -1">${tab === 'attive' ? 'Nessuna campagna attiva. Creane una con «Nuova campagna».' : 'Nessuna campagna conclusa.'}</div>`}
        </div>
      </div>`;
    }
  });

  /* ---------- dettaglio campagna ---------- */
  App.route('campagna', {
    nav: null,
    render([cid]) {
      const c = Store.campaign(cid);
      if (!c) return `<div class="page">${App.header({ title: 'Campagna non trovata', fallback: '#/campagne' })}</div>`;
      S().curCampaign = c.id;
      const t = TINTS[c.color] || TINTS.amber;
      const chapters = ['Tutte', ...c.chapters];
      if (!chapters.includes(chap)) chap = 'Tutte';
      const sessions = [...c.sessions].sort((a, b) => b.n - a.n).filter((s) => chap === 'Tutte' || s.chapter === chap);
      const nextN = c.sessions.reduce((m, s) => Math.max(m, s.n), 0) + 1;
      return `<div class="page${editSessions ? ' wiggling' : ''}">
        ${App.header({ cap: 'Campagne' + (c.archived ? ' · conclusa' : ''), title: c.title, fallback: '#/campagne', right: editSessions
          ? `<button type="button" class="btn primary" data-action="sess-done">Fatto</button>`
          : `<a class="btn" href="#/galassia/${c.id}">${icon('galaxy', 20)} Galassia</a>
             <button type="button" class="icon-btn boxed" data-action="camp-edit" data-cid="${c.id}" aria-label="Modifica campagna">${icon('edit', 20)}</button>
             ${c.sessions.length ? `<button type="button" class="icon-btn boxed" data-action="sess-wiggle" aria-label="Elimina sessioni" title="Elimina sessioni">${icon('trash', 20)}</button>` : ''}
             <button type="button" class="btn primary" data-action="sess-new" data-cid="${c.id}">${icon('plus', 18)} Nuova sessione</button>` })}
        <div class="camp-detail">
          <aside class="pnl camp-aside scroll">
            <div class="camp-art" style="height: 120px; background: ${t[0]}; color: ${t[1]}">${sym(c.icon, 64, 1.2)}</div>
            <div class="camp-sum">
              <div class="camp-info">
              <div><div class="cap">Premessa</div><p class="syn" style="margin-top: 4px">${c.desc ? esc(c.desc) : '<span class="muted">Nessuna premessa: aggiungila con la matita in alto.</span>'}</p></div>
              <div class="stats3">
                <div><strong>${c.sessions.length}</strong><span>Sessioni</span></div>
                <div><strong>${c.chapters.length}</strong><span>Capitoli</span></div>
                <div><strong>${c.world.entities.length}</strong><span>Elementi</span></div>
              </div>
              </div>
              <div class="camp-party">
              <div class="cap">Giocatori · ${c.pcs.length}</div>
              ${Views.partyList(c.pcs, 'c:' + c.id)}
              </div>
            </div>
          </aside>
          <section style="display: flex; flex-direction: column; gap: 12px; min-height: 0">
            <div class="row" style="justify-content: space-between; flex-wrap: wrap">
              <h2 class="h-serif" style="font-size: 24px">Sessioni</h2>
              <div class="row" style="gap: 6px; flex-wrap: wrap">${chapters.map((x) => `<button type="button" class="pill" data-action="chap" data-c="${esc(x)}" aria-pressed="${x === chap}">${esc(x)}</button>`).join('')}</div>
            </div>
            ${editSessions ? '<div class="muted" style="font-size: 13px">Tocca × per eliminare una sessione · «Fatto» per uscire</div>' : ''}
            <div class="sess-grid scroll">
              ${editSessions ? '' : `<button type="button" class="sess-tile new" data-action="sess-new" data-cid="${c.id}">${icon('plus', 26)}<strong>Nuova sessione</strong><span class="muted" style="font-size: 13px">Sessione ${nextN}</span></button>`}
              ${sessions.map((s, i) => {
                const st = s.status === 'next' ? ['Da giocare', 'var(--amber)', 'var(--ink)'] : ['Giocata', 'var(--card2)', 'var(--muted)'];
                const inner = `<div class="row" style="justify-content: space-between; align-items: flex-start">
                    <span class="h-serif" style="font-size: 34px; color: ${s.status === 'next' ? 'var(--amber)' : 'var(--muted)'}">${s.n}</span>
                    <span class="chip" style="background: ${st[1]}; color: ${st[2]}">${st[0]}</span>
                  </div>
                  <div class="ellipsis" style="margin-top: auto; font-size: 15px; font-weight: 600">${esc(s.title)}</div>
                  <div class="muted" style="font-size: 13px">${esc(s.chapter)} · ${App.fmtDate(s.date, s.status === 'next')}</div>`;
                if (editSessions) return `<div class="sess-tile jiggle" style="animation-delay: ${(i % 3) * -0.09}s">${inner}
                    <button type="button" class="del-x" data-action="sess-del" data-cid="${c.id}" data-sid="${s.id}" aria-label="Elimina la sessione ${s.n}">×</button></div>`;
                return `<a class="sess-tile${s.status === 'next' ? ' next' : ''}" href="${s.status === 'next' ? `#/scrivi/s/${c.id}/${s.id}` : `#/gioca/s/${c.id}/${s.id}`}" data-long="sess-wiggle">${inner}</a>`;
              }).join('')}
            </div>
          </section>
        </div>
      </div>`;
    }
  });

  function sessionDialog(c) {
    const nextN = c.sessions.reduce((m, s) => Math.max(m, s.n), 0) + 1;
    const last = c.chapters[c.chapters.length - 1] || 'Cap. 1';
    const nextCap = 'Cap. ' + (c.chapters.length + 1);
    const d = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    App.openDialog(`<h2>Nuova sessione · ${nextN}</h2>
      <div class="dlg-body">
        <label class="field"><span>Titolo</span><input class="input" id="dlg-title" placeholder="Es. Il sigillo sotto l'altare" maxlength="60"></label>
        <label class="field"><span>Capitolo</span><select class="input" id="dlg-chap">${c.chapters.map((x) => `<option${x === last ? ' selected' : ''}>${esc(x)}</option>`).join('')}<option value="__new">${nextCap} (nuovo)</option></select></label>
        <label class="field"><span>Data</span><input class="input" type="date" id="dlg-date" value="${d}"></label>
      </div>
      <div class="dlg-actions">
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn" data-action="sess-create" data-cid="${c.id}">Crea</button>
        <button type="button" class="btn primary" data-action="sess-create" data-cid="${c.id}" data-write="1">Crea e scrivi</button>
      </div>`);
  }

  function campaignDialog(c) {
    App.draft = { color: c.color, icon: c.icon };
    App.openDialog(`<h2>Modifica campagna</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome</span><input class="input" id="dlg-title" value="${esc(c.title)}" maxlength="60"></label>
        <label class="field"><span>Premessa</span><textarea class="input area" id="dlg-desc" rows="3">${esc(c.desc || '')}</textarea></label>
        <label class="field"><span>Sistema di gioco</span><input class="input" id="dlg-system" value="${esc(c.system)}" list="systems"><datalist id="systems"><option>D&amp;D 5e</option><option>Pathfinder 2e</option><option>Call of Cthulhu</option></datalist></label>
        <div class="field"><span>Colore</span><div class="colors">${COLORS.map((x) => `<button type="button" data-action="dlg-pick" data-k="color" data-v="${x}" aria-pressed="${x === c.color}" aria-label="${x}" style="background: ${TINTS[x][1]}"></button>`).join('')}</div></div>
        <div class="field"><span>Simbolo</span><div class="icon-row">${SYMBOLS.map((x) => `<button type="button" class="icon-pick" data-action="dlg-pick" data-k="icon" data-v="${x}" aria-pressed="${x === c.icon}" aria-label="${x}">${icon(x, 22, 1.6)}</button>`).join('')}</div></div>
      </div>
      <div class="dlg-actions">
        <button type="button" class="btn" data-action="camp-archive" data-cid="${c.id}">${c.archived ? 'Riapri campagna' : 'Archivia'}</button>
        <button type="button" class="btn danger" data-action="camp-ask-delete" data-cid="${c.id}" style="margin-right: auto">${icon('trash', 16)} Elimina</button>
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="camp-save" data-cid="${c.id}">Salva</button>
      </div>`);
  }

  App.act({
    'camp-tab': (el) => { tab = el.dataset.t; App.render(); },
    chap: (el) => { chap = el.dataset.c; App.render(); },
    'sess-wiggle': () => { editSessions = true; App.render(); },
    'sess-done': () => { editSessions = false; App.render(); },
    'sess-del': (el) => {
      const c = Store.campaign(el.dataset.cid);
      const i = c.sessions.findIndex((s) => s.id === el.dataset.sid);
      if (i < 0) return;
      const [s] = c.sessions.splice(i, 1);
      Store.save(); App.render();
      App.toast(`Sessione ${s.n} «${s.title}» eliminata`, { undo: () => { c.sessions.splice(i, 0, s); Store.save(); App.render(); } });
    },
    'sess-new': (el) => sessionDialog(Store.campaign(el.dataset.cid)),
    'sess-create': (el) => {
      const c = Store.campaign(el.dataset.cid);
      let ch = App.val('dlg-chap');
      if (ch === '__new') { ch = 'Cap. ' + (c.chapters.length + 1); c.chapters.push(ch); }
      const n = c.sessions.reduce((m, s) => Math.max(m, s.n), 0) + 1;
      const s = { id: 's' + n + '-' + Store.uid(), n, title: App.val('dlg-title').trim() || 'Sessione ' + n, chapter: ch, date: App.val('dlg-date'), status: 'next', scenes: [Store.newScene(1)] };
      c.sessions.forEach((x) => { if (x.status === 'next') x.status = 'done'; });
      c.sessions.unshift(s);
      Store.save(); App.closeDialog();
      if (el.dataset.write) App.go(`#/scrivi/s/${c.id}/${s.id}`); else { App.render(); App.toast('Sessione ' + n + ' creata'); }
    },
    'camp-edit': (el) => campaignDialog(Store.campaign(el.dataset.cid)),
    'dlg-pick': (el) => {
      if (!App.draft) App.draft = {};
      App.draft[el.dataset.k] = el.dataset.v;
      App.dialog.querySelectorAll(`[data-k="${el.dataset.k}"]`).forEach((b) => b.setAttribute('aria-pressed', b === el));
    },
    'camp-save': (el) => {
      const c = Store.campaign(el.dataset.cid);
      c.title = App.val('dlg-title').trim() || c.title;
      c.desc = App.val('dlg-desc').trim();
      c.system = App.val('dlg-system').trim() || c.system;
      if (App.draft) { c.color = App.draft.color || c.color; c.icon = App.draft.icon || c.icon; }
      Store.save(); App.closeDialog(); App.render();
    },
    'camp-archive': (el) => {
      const c = Store.campaign(el.dataset.cid);
      if (!c.archived && !App.confirmTap(el, 'Confermi l’archiviazione?')) return;
      c.archived = !c.archived; Store.save(); App.closeDialog(); App.render();
      App.toast(c.archived ? 'Campagna archiviata: la trovi tra le Concluse' : 'Campagna riaperta');
    },
    'camps-wiggle': () => { editCamps = true; App.render(); },
    'camps-done': () => { editCamps = false; App.render(); },
    'camp-ask-delete': (el) => {
      const c = Store.campaign(el.dataset.cid); if (!c) return;
      const pngs = c.world.entities.filter((e) => e.type === 'png').length;
      App.openDialog(`<h2>Eliminare «${esc(c.title)}»?</h2><div class="dlg-body">
        <p style="margin: 0; line-height: 1.5">Spariscono tutta la campagna e quello che contiene:</p>
        <ul class="del-list"><li><strong>${c.sessions.length}</strong> sessioni con i loro testi</li><li>la galassia con <strong>${c.world.entities.length}</strong> elementi (di cui ${pngs} PNG)</li><li><strong>${c.pcs.length}</strong> giocatori</li></ul>
        <p class="muted" style="margin: 0; font-size: 13px">Per qualche secondo potrai ancora toccare «Annulla». Se vuoi solo toglierla di mezzo, usa «Archivia»: la ritrovi tra le Concluse.</p></div>
        <div class="dlg-actions"><button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn danger-fill" data-action="camp-delete" data-cid="${c.id}">${icon('trash', 16)} Elimina per sempre</button></div>`);
    },
    'camp-delete': (el) => {
      const i = S().campaigns.findIndex((c) => c.id === el.dataset.cid);
      if (i < 0) return;
      const [c] = S().campaigns.splice(i, 1);
      const before = { lastPlay: S().lastPlay, curCampaign: S().curCampaign, combat: S().combat };
      if (S().lastPlay && S().lastPlay.cid === c.id) S().lastPlay = null;
      if (S().curCampaign === c.id) S().curCampaign = (S().campaigns.find((x) => !x.archived) || S().campaigns[0] || {}).id || null;
      if (S().combat && S().combat.own === 'c:' + c.id) S().combat = null;
      Store.save(); App.closeDialog();
      if (App.current.name === 'campagna') App.go('#/campagne'); else App.render();
      App.toast(`Campagna «${c.title}» eliminata`, { ms: 7000, undo: () => { S().campaigns.splice(i, 0, c); Object.assign(S(), before); Store.save(); App.render(); } });
    }
  });

  /* ---------- nuova campagna ---------- */
  App.route('nuova-campagna', {
    nav: null,
    render() {
      if (!draft) draft = { title: '', desc: '', system: S().settings.system || 'D&D 5e', color: 'amber', icon: 'skull' };
      return `<div class="page">
        ${App.header({ cap: 'Campagne', title: 'Nuova campagna', fallback: '#/campagne', right: `<button type="button" class="btn primary" data-action="camp-create">Crea campagna</button>` })}
        <div class="pnl scroll form-page">
          <div class="form-grid">
            <label class="field"><span>Nome della campagna</span><input class="input" data-input="nc-title" value="${esc(draft.title)}" placeholder="Es. La Cripta di Valdren" maxlength="60"></label>
            <div class="field"><span>Sistema di gioco</span><div class="row" style="gap: 6px; flex-wrap: wrap">${['D&D 5e', 'Pathfinder 2e', 'Altro'].map((x) => `<button type="button" class="pill big" data-action="nc-system" data-v="${esc(x)}" aria-pressed="${draft.system === x}">${esc(x)}</button>`).join('')}</div></div>
          </div>
          <label class="field"><span>Ambientazione e premessa</span><textarea class="input area" rows="4" data-input="nc-desc" placeholder="Di cosa parla la campagna? Dove inizia la storia?">${esc(draft.desc)}</textarea></label>
          <div class="form-grid">
            <div class="field"><span>Giocatori</span>
              <div class="hint">Dopo aver creato la campagna, nella sua pagina tocca <strong>«+ Aggiungi giocatore»</strong>: per ognuno scrivi nome del giocatore, personaggio, classe, razza e CA.</div>
            </div>
            <div class="field"><span>Colore e simbolo</span>
              <div class="colors">${COLORS.map((x) => `<button type="button" data-action="nc-pick" data-k="color" data-v="${x}" aria-pressed="${x === draft.color}" aria-label="${x}" style="background: ${TINTS[x][1]}"></button>`).join('')}</div>
              <div class="icon-row" style="margin-top: 8px">${SYMBOLS.map((x) => `<button type="button" class="icon-pick" data-action="nc-pick" data-k="icon" data-v="${x}" aria-pressed="${x === draft.icon}" aria-label="${x}">${icon(x, 22, 1.6)}</button>`).join('')}</div>
            </div>
          </div>
        </div>
      </div>`;
    }
  });
  App.onInput({ 'nc-title': (el) => { draft.title = el.value; }, 'nc-desc': (el) => { draft.desc = el.value; } });
  App.act({
    'nc-system': (el) => { draft.system = el.dataset.v; App.render(); },
    'nc-pick': (el) => { draft[el.dataset.k] = el.dataset.v; App.render(); },
    'camp-create': () => {
      const title = (draft.title || '').trim();
      if (!title) { const i = document.querySelector('[data-input="nc-title"]'); i.classList.add('err'); i.focus(); App.toast('Dai un nome alla campagna'); return; }
      const id = 'c-' + Store.uid();
      S().campaigns.unshift({
        id, title, desc: draft.desc.trim(), system: draft.system, color: draft.color, icon: draft.icon, archived: false,
        chapters: ['Cap. 1'], pcs: [],
        world: { v: 1, entities: [], links: [] },
        sessions: []
      });
      S().curCampaign = id;
      draft = null; tab = 'attive';
      Store.save(); App.go('#/campagna/' + id);
      App.toast('Campagna creata');
    }
  });

  /* ---------- one shot ---------- */
  App.route('oneshot', {
    nav: null,
    render() {
      const genres = ['Tutte', ...new Set(S().oneshots.map((o) => o.genre))];
      if (!genres.includes(genre)) genre = 'Tutte';
      const q = query.trim().toLowerCase();
      const list = S().oneshots.filter((o) => (genre === 'Tutte' || o.genre === genre) && (!q || o.title.toLowerCase().includes(q)));
      return `<div class="page${editShots ? ' wiggling' : ''}">
        ${App.header({ cap: 'Home', title: 'One Shot', fallback: '#/home', right: editShots
          ? `<button type="button" class="btn primary" data-action="os-done">Fatto</button>`
          : `<label class="search">${icon('search', 18)}<input type="search" data-input="os-q" value="${esc(query)}" placeholder="Cerca una one shot"></label>
             <button type="button" class="icon-btn boxed" data-action="os-wiggle" aria-label="Elimina one shot" title="Elimina one shot">${icon('trash', 20)}</button>
             <button type="button" class="btn primary blue" data-action="os-new">${icon('plus', 18)} Nuova one shot</button>` })}
        <div class="row" style="gap: 8px; flex-wrap: wrap">${genres.map((g) => `<button type="button" class="pill big" data-action="os-genre" data-g="${esc(g)}" aria-pressed="${g === genre}">${esc(g)}</button>`).join('')}
          ${editShots ? '<span class="muted" style="font-size: 13px; margin-left: 8px">Tocca × per eliminare · «Fatto» per uscire</span>' : ''}</div>
        <div class="os-grid scroll">
          ${list.length ? list.map((o, i) => {
            const t = TINTS[o.color] || TINTS.blue;
            const inner = `<div class="os-art" style="background: ${t[0]}; color: ${t[1]}">${sym(o.icon, 60, 1.3)}<span class="chip" style="position: absolute; top: 12px; right: 12px; background: var(--bg); color: ${t[1]}">${esc(o.genre)}</span></div>
              <div class="os-body"><div class="h-serif" style="font-size: 21px">${esc(o.title || 'Senza titolo')}</div>
                ${o.synopsis ? `<p class="syn clamp3" style="font-size: 13px">${esc(o.synopsis)}</p>` : ''}
                <div class="row" style="margin-top: auto; gap: 6px; flex-wrap: wrap; font-size: 12px; color: var(--soft)">
                  <span class="tag">Liv. ${esc(o.level)}</span><span class="tag">${esc(o.duration)}</span>${o.pcs && o.pcs.length ? `<span class="tag">${o.pcs.length} ${o.pcs.length === 1 ? 'giocatore' : 'giocatori'}</span>` : ''}</div></div>`;
            if (editShots) return `<div class="os-card pnl jiggle" style="animation-delay: ${(i % 3) * -0.09}s">${inner}<button type="button" class="del-x" data-action="os-del" data-oid="${o.id}" aria-label="Elimina ${esc(o.title)}">×</button></div>`;
            return `<a class="os-card pnl" href="#/gioca/o/${o.id}" data-long="os-wiggle">${inner}</a>`;
          }).join('') : '<div class="empty pnl" style="grid-column: 1 / -1">Nessuna one shot trovata.</div>'}
        </div>
      </div>`;
    }
  });
  App.onInput({ 'os-q': (el) => { query = el.value; const pos = el.selectionStart; App.render(); const n = document.querySelector('[data-input="os-q"]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } });
  App.act({
    'os-genre': (el) => { genre = el.dataset.g; App.render(); },
    'os-wiggle': () => { editShots = true; App.render(); },
    'os-done': () => { editShots = false; App.render(); },
    'os-del': (el) => {
      const i = S().oneshots.findIndex((o) => o.id === el.dataset.oid);
      if (i < 0) return;
      const [o] = S().oneshots.splice(i, 1);
      Store.save(); App.render();
      App.toast(`«${o.title}» eliminata`, { undo: () => { S().oneshots.splice(i, 0, o); Store.save(); App.render(); } });
    },
    'os-new': () => {
      const o = { id: 'o-' + Store.uid(), title: '', genre: 'Horror', icon: 'moon', color: 'blue', level: 3, duration: '3–4 h', synopsis: '', pcs: [], scenes: [Store.newScene(1)] };
      S().oneshots.unshift(o); Store.save();
      App.go('#/scrivi/o/' + o.id);
    }
  });
  // usciti dalla pagina: niente più "tremolio"
  window.addEventListener('hashchange', () => { editSessions = false; editShots = false; editCamps = false; });
})();
