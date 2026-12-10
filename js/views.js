/* Schermate dell'app: ogni funzione restituisce l'HTML della vista */
const Views = (() => {
  const S = () => Store.s;
  const NAV = [
    ['home', 'Home', '#/home', 'home'],
    ['gioco', 'Avventure', '#/gioco', 'book'],
    ['png', 'PNG', null, 'users'],
    ['musiche', 'Musiche', '#/musiche', 'music'],
    ['combattimento', 'Combattimento', null, 'swords'],
    ['impostazioni', 'Impostazioni', '#/impostazioni', 'gear']
  ];

  function navbar(active) {
    return `<div class="navbar pnl">${NAV.map(([k, label, href, ic]) => {
      const cur = k === active ? ' aria-current="page"' : '';
      return href
        ? `<a href="${href}"${cur}>${icon(ic)}<span>${label}</span></a>`
        : `<button type="button" data-action="soon" data-what="${label}">${icon(ic)}<span>${label}</span></button>`;
    }).join('')}</div>`;
  }

  function hpColor(r) { return r < 0.3 ? '#d9534f' : r < 0.6 ? '#e0a030' : '#6fbf73'; }

  /* ---------- HOME ---------- */
  function home() {
    const light = S().theme === 'light';
    const A = Store.ADVENTURE, sc = A.scenes[S().scene] || A.scenes[0];
    const card = (title, text, foot, art, color, action, dashed) => `
      <button type="button" class="home-card${dashed ? ' dashed' : ''}" data-action="${action}" data-what="${title}">
        <div class="home-art" style="background: var(--t-${color}); color: var(--${color})">${art}</div>
        <div><h2>${title}</h2><p>${text}</p></div>
        <div class="home-foot" style="color: var(--${color})"><span>${foot}</span>${icon('arrow', 20)}</div>
      </button>`;
    return `<div class="home">
      <header class="home-top">
        <div class="logo"><span class="logo-mark">${icon('d20s', 28, 1.8)}</span>DM Companion</div>
        <div class="row">
          <button type="button" class="icon-btn boxed" data-action="theme" aria-pressed="${light}" aria-label="${light ? 'Passa alla modalità notte' : 'Passa alla modalità luce'}">${icon(light ? 'moon' : 'sun')}</button>
          <a class="icon-btn boxed" href="#/impostazioni" aria-label="Impostazioni">${icon('gear')}</a>
        </div>
      </header>
      <div>
        <h1>Cosa giochiamo stasera?</h1>
        <p class="home-sub">Scegli una campagna, lancia una one shot o prepara qualcosa di nuovo.</p>
      </div>
      <div class="home-cards">
        ${card('Campagne', 'Storie lunghe divise in capitoli e sessioni, con personaggi e progressi salvati.', 'Prossimamente', icon('map', 104, 1.2), 'amber', 'soon')}
        ${card('One Shot', 'Avventure autoconclusive da giocare in una sera, pronte all\'uso.', 'Prossimamente', icon('d20', 104, 1.2), 'blue', 'soon')}
        ${card('Nuovo', 'Crea una campagna o una one shot da zero, oppure importa un testo.', 'Prossimamente', `<svg width="104" height="104" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS.quill}"/><circle cx="18" cy="18" r="4"/><path d="M18 16v4M16 18h4"/></svg>`, 'green', 'soon', true)}
      </div>
      <div class="resume pnl">
        <span class="cap">Ultima sessione</span>
        <span class="grow ellipsis"><strong>${esc(A.title)}</strong><span class="muted"> · ${esc(A.chapter)}, ${esc(sc.title.split('—')[0].trim())}</span></span>
        <a class="btn primary" href="#/gioco">Riprendi ${icon('play', 16)}</a>
      </div>
    </div>`;
  }

  /* ---------- PLAYER (condiviso) ---------- */
  function player() {
    const { pl, tr } = Player.current();
    const t = Player.time;
    const pct = t.dur ? (t.cur / t.dur) * 100 : 0;
    const playing = Player.playing;
    return `<section class="player pnl" aria-label="Player musicale">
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

  /* ---------- GIOCO ---------- */
  function story() {
    const A = Store.ADVENTURE, i = Math.min(S().scene, A.scenes.length - 1), sc = A.scenes[i];
    const block = (b) => {
      if (b[0] === 'p') return `<p>${esc(b[1])}</p>`;
      const ic = { read: 'quote', dm: 'lock', check: 'd20s', fight: 'swords' }[b[0]];
      return `<div class="box ${b[0]}"><div class="box-h">${icon(ic, 14)}${esc(b[1])}</div><div>${esc(b[2])}</div></div>`;
    };
    return `<article class="story scroll" style="--story-size: ${S().storySize}px" aria-label="Sessione scritta">
      <div class="story-head">
        <div>
          <div class="cap">Avventura · ${esc(A.chapter)} <span class="example-tag">(esempio)</span></div>
          <h1>${esc(A.title)}</h1>
        </div>
        <div class="story-nav">
          <button type="button" data-action="text-size" data-d="-1" aria-label="Testo più piccolo" style="font-size: 14px; font-weight: 700">A−</button>
          <button type="button" data-action="text-size" data-d="1" aria-label="Testo più grande" style="font-size: 18px; font-weight: 700">A+</button>
          <button type="button" data-action="scene" data-d="-1" aria-label="Scena precedente">${icon('left', 20)}</button>
          <span>Scena ${i + 1} di ${A.scenes.length}</span>
          <button type="button" data-action="scene" data-d="1" aria-label="Scena successiva">${icon('right', 20)}</button>
        </div>
      </div>
      <div class="story-body">
        <h2>${esc(sc.title)}</h2>
        ${sc.blocks.map(block).join('')}
      </div>
    </article>`;
  }

  function currentList() {
    const { pl } = Player.current();
    return pl || Store.playlist(S().selPl) || S().playlists[0];
  }

  function playlistPanel() {
    const pl = currentList();
    const cur = S().current.trackId;
    return `<section class="list-panel pnl scroll" aria-label="Playlist" style="flex: 1">
      <div class="list-head"><strong>${pl ? esc(pl.name) : 'Playlist'}</strong><a href="#/musiche" class="muted" style="font-size: 12px">Cambia</a></div>
      ${pl && pl.tracks.length ? pl.tracks.map((t, i) => `
        <button type="button" class="track${t.id === cur ? ' now' : ''}" data-action="play-track" data-pl="${pl.id}" data-id="${t.id}">
          <span class="n">${i + 1}</span><span class="grow ellipsis">${esc(t.title)}</span>
          ${t.src === 'yt' ? '<span class="src yt">YT</span>' : ''}<span class="d">${esc(t.dur || '')}</span>
        </button>`).join('') : `<div class="empty">Nessun brano in questa playlist.<br><a href="#/impostazioni/musica" style="color: var(--amber); font-weight: 600">Aggiungi musiche</a></div>`}
    </section>`;
  }

  function pcsPanel() {
    return `<section class="pnl" aria-label="Personaggi dei giocatori" style="padding: 12px 14px; display: flex; flex-direction: column; gap: 8px">
      <div class="list-head" style="padding: 0 2px"><strong>Personaggi</strong><span class="muted" style="font-size: 12px">PF: tocca − / +</span></div>
      ${S().pcs.map((c) => {
        const r = c.hp / c.max;
        return `<div class="pc">
          <span class="avatar">${esc(c.name[0])}</span>
          <div class="grow">
            <div class="row" style="justify-content: space-between; gap: 6px"><strong class="ellipsis" style="font-size: 14px">${esc(c.name)}</strong><span class="muted" style="font-size: 12px; white-space: nowrap">CA ${c.ca}</span></div>
            <div class="row" style="gap: 8px; margin-top: 4px"><div class="hp-bar"><div style="width: ${Math.round(r * 100)}%; background: ${hpColor(r)}"></div></div><span style="font-size: 12px; width: 44px; text-align: right">${c.hp}/${c.max}</span></div>
          </div>
          <button type="button" class="icon-btn" data-action="hp" data-id="${c.id}" data-d="-1" aria-label="Togli 1 PF a ${esc(c.name)}">−</button>
          <button type="button" class="icon-btn" data-action="hp" data-id="${c.id}" data-d="1" aria-label="Aggiungi 1 PF a ${esc(c.name)}">+</button>
        </div>`;
      }).join('')}
    </section>`;
  }

  function game() {
    return `<div class="game">
      ${story()}
      <aside class="game-side">
        ${player()}
        ${playlistPanel()}
        ${pcsPanel()}
      </aside>
    </div>`;
  }

  /* ---------- MUSICHE ---------- */
  function music() {
    const sel = Store.playlist(S().selPl) || S().playlists[0];
    const cur = S().current.trackId;
    const bank = S().banks[S().bank];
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
              <span class="grow"><span class="ellipsis" style="display: block; font-weight: 600; font-size: 14px">${esc(p.name)}</span><span class="muted" style="font-size: 12px">${p.tracks.length} brani</span></span>
            </button>`;
          }).join('')}
        </div>
        <button type="button" class="btn dashed" data-action="new-pl">${icon('plus', 18)} Nuova playlist</button>
      </section>

      <section class="pnl" aria-label="Brani">
        ${sel ? `<div class="row" style="gap: 14px">
          <span class="swatch" style="width: 60px; height: 60px; border-radius: 14px; background: ${t[0]}; color: ${t[1]}">${icon('music', 30, 1.6)}</span>
          <div class="grow"><div class="cap">Playlist</div><h2 class="h-serif ellipsis" style="font-size: 28px">${esc(sel.name)}</h2></div>
          <button type="button" class="icon-btn boxed" data-action="edit-pl" aria-label="Modifica playlist">${icon('edit', 20)}</button>
          <a class="btn" href="#/impostazioni/musica">${icon('plus', 18)} Aggiungi brani</a>
        </div>
        <div class="scroll" id="track-list" style="flex: 1; display: flex; flex-direction: column; gap: 6px">
          ${sel.tracks.length ? sel.tracks.map((tr, i) => `
            <div class="trk${tr.id === cur ? ' now' : ''}" data-track="${tr.id}">
              <button type="button" class="main" data-action="play-track" data-pl="${sel.id}" data-id="${tr.id}">
                <span class="n">${i + 1}</span><span class="t-title ellipsis">${esc(tr.title)}</span>
                <span class="src ${tr.src === 'yt' ? 'yt' : 'local'}">${tr.src === 'yt' ? 'YouTube' : 'Locale'}</span>
                <span class="muted" style="font-size: 13px; width: 44px; text-align: right">${esc(tr.dur || '')}</span>
              </button>
              <span class="icon-btn handle" data-handle="${tr.id}" aria-label="Trascina per spostare" role="img">${icon('grip', 20, 3)}</span>
              <button type="button" class="icon-btn" data-action="rm-track" data-id="${tr.id}" aria-label="Togli ${esc(tr.title)} dalla playlist">${icon('x', 18)}</button>
            </div>`).join('') : `<div class="empty">Questa playlist è vuota.<br>Importa file dal tablet o aggiungi link YouTube da <a href="#/impostazioni/musica" style="color: var(--amber); font-weight: 600">Impostazioni › Musica</a>.</div>`}
        </div>
        <div class="muted" style="font-size: 12px">Tocca un brano per ascoltarlo · trascina la maniglia per cambiare l'ordine.</div>` : ''}
      </section>

      <section class="pnl" aria-label="Launchpad effetti sonori">
        <div class="row" style="justify-content: space-between">
          <h2 class="h-serif" style="font-size: 24px">Launchpad</h2>
          <button type="button" class="btn small${editing ? ' primary' : ''}" data-action="edit-pads" aria-pressed="${editing}">${editing ? 'Fatto' : 'Modifica pad'}</button>
        </div>
        <div class="banks" role="tablist" aria-label="Banchi">
          ${S().banks.map((b, i) => {
            const on = i === S().bank;
            return `<button type="button" role="tab" aria-selected="${on}" data-action="bank" data-i="${i}" style="${on ? `background: ${TINTS[b.color][1]}` : ''}">${esc(b.name)}</button>`;
          }).join('')}
        </div>
        <div class="pads">
          ${bank.pads.map((p, i) => {
            const key = S().bank + '-' + i;
            const tint = TINTS[bank.color];
            if (!p) return `<button type="button" class="pad empty${editing ? ' edit' : ''}" data-action="pad" data-i="${i}" style="${editing ? 'color: var(--amber)' : ''}" aria-label="${editing ? 'Aggiungi un suono' : 'Spazio vuoto'}">${editing ? icon('plus', 24) + '<span>Aggiungi</span>' : '<span>Vuoto</span>'}</button>`;
            const on = FX.isOn(key);
            return `<button type="button" class="pad${p.fileId ? '' : ' nofile'}${editing ? ' edit' : ''}${on ? ' active' : ''}" data-action="pad" data-i="${i}" data-pad="${key}"
              style="background: ${on ? tint[1] : tint[0]}; color: ${on ? 'var(--ink)' : tint[1]}" aria-label="${editing ? 'Modifica' : 'Suona'} ${esc(p.name)}">
              ${icon(p.loop ? 'repeat' : 'wave', 24, 1.8)}<span>${esc(p.name)}</span>${p.loop ? '<span class="loop">LOOP</span>' : ''}
            </button>`;
          }).join('')}
        </div>
        <div class="row">
          <label class="vol grow">${icon('volume', 18)}<span style="font-size: 12px">Effetti</span><input type="range" min="0" max="1" step="0.05" value="${S().fxVol}" data-input="fx-vol"></label>
          <button type="button" class="btn small danger" data-action="stop-fx">${icon('stop', 16)} Ferma tutto</button>
        </div>
      </section>
    </div>`;
  }

  /* ---------- IMPOSTAZIONI ---------- */
  const SECTIONS = [['generale', 'Generale'], ['scorciatoie', 'Bottoni scorciatoia'], ['musica', 'Musica'], ['personaggi', 'Personaggi'], ['aspetto', 'Aspetto'], ['backup', 'Backup']];

  function settings(section) {
    const sec = SECTIONS.find((s) => s[0] === section) ? section : 'musica';
    let body = '';
    if (sec === 'musica') body = settingsMusic();
    else if (sec === 'aspetto') body = settingsLook();
    else body = `<div class="pnl" style="flex: 1; display: flex; align-items: center; justify-content: center; color: var(--muted); padding: 24px; text-align: center">La sezione «${SECTIONS.find((s) => s[0] === sec)[1]}» arriverà in una prossima versione.</div>`;
    return `<div class="settings">
      <nav class="settings-menu" aria-label="Sezioni delle impostazioni">
        ${SECTIONS.map(([k, l]) => `<button type="button" data-action="go" data-to="#/impostazioni/${k}"${k === sec ? ' aria-current="page"' : ''}>${l}</button>`).join('')}
      </nav>
      <div class="settings-body">${body}</div>
    </div>`;
  }

  function plOptions(selId) {
    return S().playlists.map((p) => `<option value="${p.id}"${p.id === selId ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
  }

  function settingsMusic() {
    const all = [];
    S().playlists.forEach((p) => p.tracks.forEach((t) => all.push({ t, p })));
    const target = App.importTarget || S().selPl;
    return `<div class="opt-grid">
        <div class="opt pnl">
          <div class="row" style="gap: 12px">
            <span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-amber); color: var(--amber)">${icon('folder', 24, 1.8)}</span>
            <div class="grow"><h2 class="h-serif" style="font-size: 22px">Importa dal tablet</h2><div style="font-size: 12px; color: var(--green); font-weight: 600">Funziona anche offline</div></div>
          </div>
          <p>Scegli i file audio dalla memoria del tablet: vengono copiati nell'app e restano disponibili senza internet.</p>
          <div class="formats"><span>MP3</span><span>M4A</span><span>OGG</span><span>WAV</span><span>FLAC</span></div>
          <div class="row" style="align-items: flex-end; margin-top: auto">
            <label class="field grow"><span>Aggiungi alla playlist</span><select class="input" data-input="import-target">${plOptions(target)}</select></label>
            <label class="btn primary">Scegli file<input type="file" accept="audio/*" multiple data-input="import-files" class="sr"></label>
          </div>
        </div>
        <div class="opt pnl">
          <div class="row" style="gap: 12px">
            <span class="swatch" style="width: 48px; height: 48px; border-radius: 12px; background: var(--t-red); color: var(--red)">${icon('youtube', 24, 1.8)}</span>
            <div class="grow"><h2 class="h-serif" style="font-size: 22px">Link YouTube</h2><div style="font-size: 12px; color: #e0a030; font-weight: 600">Serve internet</div></div>
          </div>
          <p>Incolla il link di un video o di una playlist: si ascolta in streaming con il player ufficiale di YouTube.</p>
          <div class="row" style="align-items: flex-end"><label class="field grow"><span>Link</span><input class="input" id="yt-url" type="url" inputmode="url" placeholder="https://www.youtube.com/watch?v=…"></label><label class="field" style="width: 42%"><span>Titolo (facoltativo)</span><input class="input" id="yt-name" maxlength="60" placeholder="Es. Battaglia epica"></label></div>
          <div class="row" style="align-items: flex-end; margin-top: auto">
            <label class="field grow"><span>Aggiungi alla playlist</span><select class="input" data-input="import-target">${plOptions(target)}</select></label>
            <button type="button" class="btn" data-action="add-yt" style="background: var(--red); border-color: var(--red); color: var(--ink)">Aggiungi link</button>
          </div>
        </div>
      </div>
      <div class="pnl" style="flex: 1; min-height: 220px; padding: 16px 18px; display: flex; flex-direction: column; gap: 10px">
        <div class="row" style="gap: 16px">
          <h2 class="h-serif grow" style="font-size: 22px">Libreria musicale <span style="font-family: var(--sans); font-size: 13px; color: var(--muted); font-weight: 500">· ${all.length} brani</span></h2>
          <div style="width: 240px" id="space-meter"><div class="row muted" style="justify-content: space-between; font-size: 12px"><span>Spazio usato</span><span>…</span></div><div class="meter"><div style="width: 0"></div></div></div>
        </div>
        <div class="scroll" style="flex: 1; display: flex; flex-direction: column; gap: 6px">
          ${all.length ? all.map(({ t, p }) => `<div class="lib-row">
            <span class="src ${t.src === 'yt' ? 'yt' : 'local'}" style="width: 62px; text-align: center">${t.src === 'yt' ? 'YouTube' : 'Locale'}</span>
            <span class="grow ellipsis" style="font-weight: 600; font-size: 14px">${esc(t.title)}</span>
            <span class="muted ellipsis" style="font-size: 13px; max-width: 160px">${esc(p.name)}</span>
            <span class="muted" style="font-size: 13px; width: 64px; text-align: right">${t.src === 'yt' ? 'stream' : esc(t.size || '')}</span>
            <button type="button" class="icon-btn" data-action="del-track" data-pl="${p.id}" data-id="${t.id}" aria-label="Elimina ${esc(t.title)}">${icon('trash', 18)}</button>
          </div>`).join('') : '<div class="empty">Ancora nessun brano. Importa i tuoi file audio o aggiungi un link YouTube.</div>'}
        </div>
      </div>`;
  }

  function settingsLook() {
    const light = S().theme === 'light';
    return `<div class="pnl" style="padding: 20px; display: flex; flex-direction: column; gap: 14px; max-width: 560px">
      <h2 class="h-serif" style="font-size: 24px">Aspetto</h2>
      <button type="button" class="check-row" data-action="theme" style="border: none; color: var(--text)"><span>Modalità luce</span>${icon(light ? 'sun' : 'moon', 20)}</button>
      <div class="check-row"><span>Dimensione del testo dell'avventura</span><span class="row"><button type="button" class="icon-btn" data-action="text-size" data-d="-1" aria-label="Più piccolo">−</button><strong>${S().storySize}</strong><button type="button" class="icon-btn" data-action="text-size" data-d="1" aria-label="Più grande">+</button></span></div>
      <button type="button" class="btn danger" data-action="reset" style="align-self: flex-start">${icon('trash', 18)} Azzera dati dell'app</button>
    </div>`;
  }

  return { navbar, home, game, music, settings, player, hpColor };
})();
