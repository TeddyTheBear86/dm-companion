/* HOME */
(() => {
  const S = () => Store.s;
  App.route('home', {
    nav: null,
    render() {
      const light = S().theme === 'light';
      const doc = Store.playDoc();
      const active = S().campaigns.filter((c) => !c.archived).length;
      const card = (title, text, foot, art, color, href) => `
        <a class="home-card" href="${href}">
          <div class="home-art" style="background: var(--t-${color}); color: var(--${color})">${art}</div>
          <div><h2>${title}</h2><p>${text}</p></div>
          <div class="home-foot" style="color: var(--${color})"><span>${foot}</span>${icon('arrow', 20)}</div>
        </a>`;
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
          <p class="home-sub">Scegli una campagna o lancia una one shot.</p>
        </div>
        <div class="home-cards">
          ${card('Campagne', 'Storie lunghe divise in capitoli e sessioni, con personaggi, PNG e la galassia dei collegamenti.', active + (active === 1 ? ' in corso' : ' in corso'), icon('map', 120, 1.2), 'amber', '#/campagne')}
          ${card('One Shot', 'Avventure autoconclusive da giocare in una sera, pronte all’uso.', S().oneshots.length + ' pronte', icon('d20', 120, 1.2), 'blue', '#/oneshot')}
        </div>
        ${doc ? `<div class="resume pnl">
          <span class="cap">Ultima sessione</span>
          <span class="grow ellipsis"><strong>${esc(doc.title)}</strong><span class="muted"> · ${esc(doc.sub)}</span></span>
          <a class="btn primary" href="#/gioco">Riprendi ${icon('play', 16)}</a>
        </div>` : ''}
      </div>`;
    }
  });
  App.act({
    theme: () => { S().theme = S().theme === 'light' ? 'dark' : 'light'; Store.save(); App.applyTheme(); App.render(); }
  });
})();
