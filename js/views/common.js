/* Pezzi condivisi tra le schermate: barra in basso, player, playlist, PG */
const Views = (() => {
  const S = () => Store.s;
  const NAV = [
    ['home', 'Home', '#/home', 'home'],
    ['gioco', 'Avventura', '#/gioco', 'book'],
    ['luoghi', 'Luoghi', '#/luoghi', 'pin'],
    ['png', 'PNG', '#/png', 'users'],
    ['musiche', 'Musiche', '#/musiche', 'music'],
    ['combattimento', 'Combattimento', '#/combattimento', 'swords'],
    ['impostazioni', 'Impostazioni', '#/impostazioni', 'gear']
  ];
  function navbar(active) {
    return `<div class="navbar pnl">${NAV.map(([k, label, href, ic]) =>
      `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></a>`).join('')}</div>`;
  }
  function hpColor(r) { return r < 0.3 ? '#d9534f' : r < 0.6 ? '#e0a030' : '#6fbf73'; }

  function player(opts = {}) {
    const { pl, tr } = Player.current();
    const t = Player.time;
    const pct = t.dur ? (t.cur / t.dur) * 100 : 0;
    const playing = Player.playing;
    return `<section class="player pnl${opts.compact ? ' compact' : ''}" aria-label="Player musicale" data-compact="${opts.compact ? 1 : 0}">
      <div class="cap" style="color: var(--amber)">${tr && tr.src === 'yt' ? 'In riproduzione · YouTube' : 'In riproduzione'}</div>
      <div>
        <div class="title ellipsis">${tr ? esc(tr.title) : 'Nessun brano'}</div>
        <div class="muted ellipsis" style="font-size: 13px; margin-top: 2px">${pl ? 'Playlist: ' + esc(pl.name) : 'Scegli una playlist in Musiche'}</div>
      </div>
      <div>
        <div class="progress" data-action="seek" role="slider" aria-label="Posizione nel brano" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" tabindex="0">
          <div class="progress-track"><div class="progress-fill js-fill" style="width: ${pct}%"></div></div>
        </div>
        <div class="times"><span class="js-cur">${Player.fmt(t.cur)}</span><span class="js-dur">${tr && tr.src === 'yt' ? 'stream' : Player.fmt(t.dur)}</span></div>
      </div>
      <div class="controls">
        <button type="button" class="icon-btn${S().repeat ? ' on' : ''}" data-action="repeat" aria-pressed="${S().repeat}" aria-label="Ripeti la playlist">${icon('repeat', 20)}</button>
        <button type="button" class="icon-btn" data-action="prev" aria-label="Brano precedente" style="color: var(--text)">${icon('prev')}</button>
        <button type="button" class="play-btn" data-action="toggle" aria-label="${playing ? 'Pausa' : 'Riproduci'}">${icon(playing ? 'pause' : 'play')}</button>
        <button type="button" class="icon-btn" data-action="next" aria-label="Brano successivo" style="color: var(--text)">${icon('next')}</button>
        <button type="button" class="icon-btn${S().shuffle ? ' on' : ''}" data-action="shuffle" aria-pressed="${S().shuffle}" aria-label="Riproduzione casuale">${icon('shuffle', 20)}</button>
      </div>
      <label class="vol">${icon('volume', 18)}<span class="sr">Volume musica</span><input type="range" min="0" max="1" step="0.05" value="${S().musicVol}" data-input="music-vol"></label>
    </section>`;
  }

  function currentList() {
    const { pl } = Player.current();
    return pl || Store.playlist(S().selPl) || S().playlists[0];
  }
  function playlistPanel() {
    const pl = currentList();
    const cur = S().current.trackId;
    return `<section class="list-panel pnl scroll" aria-label="Playlist">
      <div class="list-head"><strong>${pl ? esc(pl.name) : 'Playlist'}</strong><a href="#/musiche" class="muted" style="font-size: 12px">Cambia</a></div>
      ${pl && pl.tracks.length ? pl.tracks.map((t, i) => `
        <button type="button" class="track${t.id === cur ? ' now' : ''}" data-action="play-track" data-pl="${pl.id}" data-id="${t.id}">
          <span class="n">${i + 1}</span><span class="grow ellipsis">${esc(t.title)}</span>
          ${t.src === 'yt' ? '<span class="src yt">YT</span>' : ''}<span class="d">${esc(t.dur || '')}</span>
        </button>`).join('') : `<div class="empty">Nessun brano in questa playlist.<br><a href="#/impostazioni/musica" style="color: var(--amber); font-weight: 600">Aggiungi musiche</a></div>`}
    </section>`;
  }

  /* ---------- giocatori (campagne e one shot) ---------- */
  const pcSub = (c) => [c.cls, c.race].filter(Boolean).join(' · ');
  function pcsPanel(pcs, own) {
    return `<section class="pnl pcs-panel" aria-label="Personaggi dei giocatori">
      <div class="list-head" style="padding: 0 2px"><strong>Giocatori</strong>
        <button type="button" class="btn small" data-action="pc-open" data-own="${own}" aria-label="Aggiungi un giocatore">${icon('plus', 16)} Aggiungi</button></div>
      ${pcs && pcs.length ? pcs.map((c) => {
        const r = c.max ? c.hp / c.max : 0;
        return `<div class="pc">
          <button type="button" class="pc-who" data-action="pc-open" data-own="${own}" data-id="${c.id}" aria-label="Modifica ${esc(c.name)}">
            <span class="avatar">${esc((c.name || '?')[0])}</span>
            <span class="grow" style="min-width: 0">
              <span class="row" style="justify-content: space-between; gap: 6px"><strong class="ellipsis" style="font-size: 14px">${esc(c.name)}</strong><span class="muted" style="font-size: 12px; white-space: nowrap">CA ${esc(c.ca)}</span></span>
              <span class="pc-meta ellipsis">${c.player ? esc(c.player) : ''}${c.player && pcSub(c) ? ' · ' : ''}${esc(pcSub(c))}</span>
              <span class="row" style="gap: 8px; margin-top: 4px"><span class="hp-bar"><span style="width: ${Math.round(r * 100)}%; background: ${hpColor(r)}"></span></span><span style="font-size: 12px; width: 44px; text-align: right">${c.hp}/${c.max}</span></span>
            </span>
          </button>
          <button type="button" class="icon-btn" data-action="pc-hp" data-own="${own}" data-id="${c.id}" data-d="-1" aria-label="Togli 1 PF a ${esc(c.name)}">−</button>
          <button type="button" class="icon-btn" data-action="pc-hp" data-own="${own}" data-id="${c.id}" data-d="1" aria-label="Aggiungi 1 PF a ${esc(c.name)}">+</button>
        </div>`;
      }).join('') : `<button type="button" class="empty pc-empty" data-action="pc-open" data-own="${own}">Nessun giocatore.<br><strong>Tocca qui per aggiungerne uno</strong></button>`}
    </section>`;
  }

  /* Elenco compatto (pagina della campagna, editor della one shot) */
  function partyList(pcs, own) {
    return `<div class="party">
      ${pcs.map((p) => `<button type="button" class="party-row" data-action="pc-open" data-own="${own}" data-id="${p.id}" aria-label="Modifica ${esc(p.name)}">
        <span class="avatar mini" style="margin: 0">${esc((p.name || '?')[0])}</span>
        <span class="grow" style="min-width: 0"><span class="ellipsis" style="display: block; font-weight: 600; font-size: 14px">${esc(p.name)}</span>
          <span class="pc-meta ellipsis">${p.player ? esc(p.player) : 'Giocatore da indicare'}</span>
          ${pcSub(p) ? `<span class="ellipsis" style="display: block; font-size: 12px; color: var(--soft)">${esc(pcSub(p))}</span>` : ''}</span>
        <span class="muted" style="font-size: 12px; white-space: nowrap">CA ${esc(p.ca)}</span>
      </button>`).join('') || '<div class="muted" style="font-size: 13px">Nessun giocatore ancora.</div>'}
      <button type="button" class="btn dashed small" data-action="pc-open" data-own="${own}" style="color: var(--amber)">${icon('plus', 16)} Aggiungi giocatore</button>
    </div>`;
  }

  function pcDialog(own, id) {
    const o = Store.owner(own); if (!o) return;
    const p = id ? o.pcs.find((x) => x.id === id) : null;
    const v = p || { player: '', name: '', cls: '', race: '', ca: 12, max: 10 };
    App.draft = { own, id: p ? p.id : null };
    App.openDialog(`<h2>${p ? 'Modifica giocatore' : 'Nuovo giocatore'}</h2>
      <div class="dlg-body">
        <label class="field"><span>Nome giocatore</span><input class="input" id="dlg-player" value="${esc(v.player)}" placeholder="Il vero nome, es. Giulia" maxlength="40" autocomplete="off"></label>
        <label class="field"><span>Nome del personaggio</span><input class="input" id="dlg-name" value="${esc(v.name)}" placeholder="Es. Arwen Selvaluce" maxlength="40" autocomplete="off"></label>
        <div class="row" style="gap: 10px; align-items: flex-end">
          <label class="field grow"><span>Classe</span><input class="input" id="dlg-cls" value="${esc(v.cls)}" placeholder="Es. Ranger 5" maxlength="30"></label>
          <label class="field grow"><span>Razza</span><input class="input" id="dlg-race" value="${esc(v.race)}" placeholder="Es. Elfa dei boschi" maxlength="30"></label>
        </div>
        <div class="row" style="gap: 10px; align-items: flex-end">
          <label class="field" style="width: 110px"><span>CA</span><input class="input" id="dlg-ca" type="number" min="1" max="40" inputmode="numeric" value="${esc(v.ca)}"></label>
          <label class="field" style="width: 130px"><span>PF massimi</span><input class="input" id="dlg-max" type="number" min="1" max="999" inputmode="numeric" value="${esc(v.max)}"></label>
        </div>
      </div>
      <div class="dlg-actions">
        ${p ? '<button type="button" class="btn danger" data-action="pc-remove" style="margin-right: auto">Togli dal gruppo</button>' : ''}
        <button type="button" class="btn" data-action="dlg-close">Annulla</button>
        <button type="button" class="btn primary" data-action="pc-save">${p ? 'Salva' : 'Aggiungi'}</button>
      </div>`);
    setTimeout(() => { const i = App.dialog && App.dialog.querySelector(p ? '#dlg-name' : '#dlg-player'); if (i && !p) i.focus(); }, 60);
  }

  /* Aggiorna player ed evidenziazione dei brani senza ridisegnare la pagina */
  function refreshPlayer() {
    document.querySelectorAll('.player').forEach((el) => { el.outerHTML = player({ compact: el.dataset.compact === '1' }); });
    const cur = S().current.trackId;
    document.querySelectorAll('[data-action="play-track"]').forEach((b) => {
      const row = b.closest('.trk') || b;
      row.classList.toggle('now', b.dataset.id === cur);
    });
    const lp = document.querySelector('.list-panel');
    const { pl } = Player.current();
    if (lp && pl && pl.tracks.length && !lp.querySelector(`[data-pl="${pl.id}"]`)) lp.outerHTML = playlistPanel();
  }

  App.act({
    toggle: () => Player.toggle(),
    prev: () => Player.prev(),
    next: () => Player.next(),
    repeat: () => { S().repeat = !S().repeat; Store.save(); refreshPlayer(); },
    shuffle: () => { S().shuffle = !S().shuffle; Store.save(); refreshPlayer(); },
    'play-track': (el) => Player.play(el.dataset.pl, el.dataset.id),
    'yt-close': () => Player.ytClose(),
    'pc-hp': (el) => {
      const o = Store.owner(el.dataset.own);
      const pc = o && o.pcs.find((x) => x.id === el.dataset.id);
      if (!pc) return;
      pc.hp = Math.max(0, Math.min(pc.max, pc.hp + +el.dataset.d));
      Store.save(); App.render();
    },
    'pc-open': (el) => pcDialog(el.dataset.own, el.dataset.id),
    'pc-save': () => {
      const d = App.draft; const o = d && Store.owner(d.own); if (!o) return;
      const name = App.val('dlg-name').trim();
      if (!name) { const i = App.dialog.querySelector('#dlg-name'); i.classList.add('err'); i.focus(); App.toast('Scrivi il nome del personaggio'); return; }
      const max = Math.max(1, +App.val('dlg-max') || 10);
      const vals = { player: App.val('dlg-player').trim(), name, cls: App.val('dlg-cls').trim(), race: App.val('dlg-race').trim(), ca: Math.max(1, +App.val('dlg-ca') || 10) };
      let p = d.id && o.pcs.find((x) => x.id === d.id);
      if (p) {
        // anche nella galassia della campagna il PG cambia nome
        if (o.world && p.name !== name) { const e = o.world.entities.find((x) => x.type === 'pg' && x.name === p.name); if (e) e.name = name; }
        Object.assign(p, vals);
        p.hp = Math.max(0, Math.min(max, p.hp + (max - p.max))); p.max = max;
      } else {
        p = { id: Store.uid(), ...vals, hp: max, max };
        o.pcs.push(p);
        if (o.world && !o.world.entities.some((x) => x.type === 'pg' && x.name === name)) o.world.entities.push({ id: 'pg' + Store.uid(), type: 'pg', name, desc: 'Personaggio giocante' + (vals.player ? ' di ' + vals.player : '') + '.' });
      }
      Store.save(); App.closeDialog(); App.render();
      App.toast(d.id ? 'Giocatore aggiornato' : `${name}${vals.player ? ' (' + vals.player + ')' : ''} aggiunto al gruppo`);
    },
    'pc-remove': (el) => {
      const d = App.draft; const o = d && Store.owner(d.own); if (!o) return;
      if (!App.confirmTap(el, 'Confermi? Tocca ancora')) return;
      const i = o.pcs.findIndex((x) => x.id === d.id); if (i < 0) return;
      const [p] = o.pcs.splice(i, 1);
      Store.save(); App.closeDialog(); App.render();
      App.toast(`«${p.name}» tolto dal gruppo`, { undo: () => { o.pcs.splice(i, 0, p); Store.save(); App.render(); } });
    }
  });
  App.onInput({ 'music-vol': (el) => Player.setVol(+el.value) });
  App.onDown((e) => {
    const bar = e.target.closest && e.target.closest('[data-action="seek"]');
    if (!bar) return false;
    const at = (ev) => { const r = bar.getBoundingClientRect(); Player.seek((ev.clientX - r.left) / r.width); };
    bar.setPointerCapture(e.pointerId);
    at(e);
    const move = (ev) => at(ev);
    const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
    return true;
  });
  document.addEventListener('keydown', (e) => {
    const bar = e.target.closest && e.target.closest('[data-action="seek"]');
    if (bar && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const t = Player.time;
      if (t.dur) Player.seek((t.cur + (e.key === 'ArrowRight' ? 10 : -10)) / t.dur);
    }
  });

  return { navbar, player, playlistPanel, pcsPanel, partyList, pcSub, hpColor, refreshPlayer, currentList };
})();
