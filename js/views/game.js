/* AVVENTURA: la sessione (o one shot) da raccontare al tavolo */
(() => {
  const S = () => Store.s;

  function blocksHTML(blocks) {
    return blocks.map((b) => {
      if (b.t !== 'box') return b.text ? `<p style="${b.b ? 'font-weight: 700;' : ''}${b.i ? 'font-style: italic;' : ''}">${esc(b.text).replace(/\n/g, '<br>')}</p>` : '';
      const sc = Store.shortcut(b.sc);
      const italic = b.i === null || b.i === undefined ? sc.italic : b.i;
      const fight = sc.id === 'combat' || /combatt/i.test(sc.name);
      return `<div class="box" style="background: ${sc.color}; font-style: ${italic ? 'italic' : 'normal'}; ${b.b ? 'font-weight: 700;' : ''}">
        ${sc.header !== false ? `<div class="box-h">${icon(sc.icon || 'quote', 14)}${esc(b.label || sc.name)}</div>` : ''}
        <div>${esc(b.text).replace(/\n/g, '<br>')}</div>
        ${fight ? `<a class="fight-link" href="#/combattimento">${icon('swords', 16)} Inizia il combattimento →</a>` : ''}
      </div>`;
    }).join('');
  }

  function render() {
    const doc = Store.playDoc();
    if (!doc) {
      return `<div class="game"><article class="story" style="justify-content: center; align-items: center; text-align: center; gap: 16px">
        <h1 class="h-serif" style="font-size: 30px">Nessuna avventura aperta</h1>
        <p style="margin: 0; color: var(--paper-muted)">Scegli una sessione da una campagna oppure una one shot.</p>
        <div class="row"><a class="btn primary" href="#/campagne">Campagne</a><a class="btn primary blue" href="#/oneshot">One Shot</a></div>
      </article><aside class="game-side">${Views.player()}${Views.playlistPanel()}</aside></div>`;
    }
    const lp = S().lastPlay;
    const n = doc.scenes.length;
    const i = Math.max(0, Math.min(n - 1, lp.scene || 0));
    const sc = doc.scenes[i] || { title: '', blocks: [] };
    return `<div class="game">
      <article class="story scroll" aria-label="Sessione scritta">
        <div class="story-head">
          <div style="min-width: 0">
            <div class="row" style="gap: 8px; flex-wrap: wrap">
              <span class="cap" style="margin-right: 4px">Avventura · ${esc(doc.chapter)}</span>
              ${doc.kind === 'session' ? `<a class="paper-pill" href="#/galassia/${doc.c.id}">${icon('galaxy', 16)} Galassia</a>` : ''}
              <a class="paper-pill" href="${doc.editHash}">${icon('edit', 16)} Modifica ${doc.kind === 'session' ? 'sessione' : 'one shot'}</a>
            </div>
            <h1>${esc(doc.title)}</h1>
            <div class="story-sub">${esc(doc.sub)}</div>
          </div>
          <div class="story-nav">
            <button type="button" data-action="text-size" data-d="-1" aria-label="Testo più piccolo" style="font-size: 14px; font-weight: 700">A−</button>
            <button type="button" data-action="text-size" data-d="1" aria-label="Testo più grande" style="font-size: 18px; font-weight: 700">A+</button>
            <button type="button" data-action="scene" data-d="-1" aria-label="Scena precedente"${i === 0 ? ' disabled' : ''}>${icon('left', 20)}</button>
            <span>Scena ${i + 1} di ${n}</span>
            <button type="button" data-action="scene" data-d="1" aria-label="Scena successiva"${i >= n - 1 ? ' disabled' : ''}>${icon('right', 20)}</button>
          </div>
        </div>
        <div class="story-body">
          <h2>${esc(sc.title)}</h2>
          ${blocksHTML(sc.blocks) || '<p style="color: var(--paper-muted)">Questa scena è ancora vuota: aprila con «Modifica» per scriverla.</p>'}
        </div>
      </article>
      <aside class="game-side">
        ${Views.player()}
        ${Views.playlistPanel()}
        ${doc.kind === 'session' ? Views.pcsPanel(doc.pcs, doc.c.id) : `<section class="pnl pcs-panel"><div class="list-head"><strong>One shot</strong></div><div class="muted" style="font-size: 13px; line-height: 1.5; padding: 0 4px 6px">${esc(doc.o.synopsis || '')}<br>Liv. ${esc(doc.o.level)} · ${esc(doc.o.duration)} · ${esc(doc.o.players)} giocatori</div></section>`}
      </aside>
    </div>`;
  }

  App.route('gioco', { nav: 'gioco', render });
  App.route('gioca', {
    nav: 'gioco',
    render(params) {
      const prev = S().lastPlay;
      let lp = null;
      if (params[0] === 's' && Store.session(params[1], params[2])) lp = { kind: 'session', cid: params[1], sid: params[2], scene: 0 };
      if (params[0] === 'o' && Store.oneshot(params[1])) lp = { kind: 'oneshot', oid: params[1], scene: 0 };
      if (lp) {
        const same = prev && prev.kind === lp.kind && prev.sid === lp.sid && prev.oid === lp.oid;
        if (same) lp.scene = prev.scene || 0;
        S().lastPlay = lp;
        if (lp.cid) S().curCampaign = lp.cid;
        Store.save();
      }
      return render();
    }
  });
  App.act({
    scene: (el) => {
      const doc = Store.playDoc(); if (!doc) return;
      const lp = S().lastPlay;
      lp.scene = Math.max(0, Math.min(doc.scenes.length - 1, (lp.scene || 0) + +el.dataset.d));
      Store.save(); App.render(false);
      const st = document.querySelector('.story'); if (st) st.scrollTop = 0;
    },
    'text-size': (el) => { S().storySize = Math.max(15, Math.min(28, (S().storySize || 19) + +el.dataset.d)); Store.save(); App.applyTheme(); if (App.current.name === 'impostazioni') App.render(); }
  });
})();
