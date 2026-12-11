/* Pezzi condivisi tra le schermate: barra in basso, player, playlist, PG */
const Views = (() => {
  const S = () => Store.s;
  const NAV = [
    ['home', 'Home', '#/home', 'home'],
    ['gioco', 'Avventura', '#/gioco', 'book'],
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

  function pcsPanel(pcs, cid) {
    return `<section class="pnl pcs-panel" aria-label="Personaggi dei giocatori">
      <div class="list-head" style="padding: 0 2px"><strong>Personaggi</strong><span class="muted" style="font-size: 12px">PF: − / +</span></div>
      ${pcs && pcs.length ? pcs.map((c) => {
        const r = c.max ? c.hp / c.max : 0;
        return `<div class="pc">
          <span class="avatar">${esc((c.name || '?')[0])}</span>
          <div class="grow">
            <div class="row" style="justify-content: space-between; gap: 6px"><strong class="ellipsis" style="font-size: 14px">${esc(c.name)}</strong><span class="muted" style="font-size: 12px; white-space: nowrap">CA ${esc(c.ca)}</span></div>
            <div class="row" style="gap: 8px; margin-top: 4px"><div class="hp-bar"><div style="width: ${Math.round(r * 100)}%; background: ${hpColor(r)}"></div></div><span style="font-size: 12px; width: 44px; text-align: right">${c.hp}/${c.max}</span></div>
          </div>
          <button type="button" class="icon-btn" data-action="pc-hp" data-cid="${cid}" data-id="${c.id}" data-d="-1" aria-label="Togli 1 PF a ${esc(c.name)}">−</button>
          <button type="button" class="icon-btn" data-action="pc-hp" data-cid="${cid}" data-id="${c.id}" data-d="1" aria-label="Aggiungi 1 PF a ${esc(c.name)}">+</button>
        </div>`;
      }).join('') : '<div class="empty">Nessun personaggio: aggiungili da Impostazioni › Personaggi.</div>'}
    </section>`;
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
      const c = Store.campaign(el.dataset.cid);
      const pc = c && c.pcs.find((x) => x.id === el.dataset.id);
      if (!pc) return;
      pc.hp = Math.max(0, Math.min(pc.max, pc.hp + +el.dataset.d));
      Store.save(); App.render();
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

  return { navbar, player, playlistPanel, pcsPanel, hpColor, refreshPlayer, currentList };
})();
