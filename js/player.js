/* Player musicale: brani locali (audio) e link YouTube (player ufficiale incorporato) */
const Player = (() => {
  const audio = document.getElementById('music');
  const ytBox = document.getElementById('yt-box');
  const ytFrame = document.getElementById('yt-frame');
  const ytTitle = document.getElementById('yt-title');
  const listeners = new Set();
  let ytOn = false;

  const S = () => Store.s;
  audio.volume = S().musicVol;

  function current() {
    const pl = Store.playlist(S().current.plId);
    const tr = pl ? pl.tracks.find((t) => t.id === S().current.trackId) : null;
    return { pl, tr };
  }
  function emit() { listeners.forEach((fn) => fn()); }
  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
  }
  function ytEmbed(tr) {
    const src = tr.ytList
      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(tr.ytList)}&autoplay=1`
      : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(tr.ytId)}?autoplay=1&rel=0`;
    ytFrame.innerHTML = `<iframe src="${src}" title="${esc(tr.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    ytTitle.textContent = tr.title;
    ytBox.hidden = false;
    ytOn = true;
  }
  function ytStop() {
    ytFrame.innerHTML = '';
    ytBox.hidden = true;
    ytOn = false;
  }

  async function load(plId, trackId, autoplay = true) {
    S().current = { plId, trackId };
    Store.save();
    const { tr } = current();
    if (!tr) { audio.pause(); ytStop(); emit(); return; }
    if (tr.src === 'yt') {
      audio.pause();
      audio.removeAttribute('src');
      if (autoplay) ytEmbed(tr); else ytStop();
    } else {
      ytStop();
      const url = await DB.url(tr.fileId);
      if (!url) { App.toast('File non trovato: reimportalo dalle Impostazioni'); emit(); return; }
      audio.src = url;
      if (autoplay) { try { await audio.play(); } catch (e) { /* serve un tocco dell'utente */ } }
    }
    mediaSession(tr);
    emit();
  }

  function step(dir) {
    const { pl, tr } = current();
    if (!pl || !pl.tracks.length) return;
    let i = tr ? pl.tracks.indexOf(tr) : -1;
    if (S().shuffle && pl.tracks.length > 1) {
      let j;
      do { j = Math.floor(Math.random() * pl.tracks.length); } while (j === i);
      i = j;
    } else {
      i += dir;
      if (i >= pl.tracks.length) { if (!S().repeat) { audio.pause(); emit(); return; } i = 0; }
      if (i < 0) i = pl.tracks.length - 1;
    }
    load(pl.id, pl.tracks[i].id);
  }

  function mediaSession(tr) {
    if (!('mediaSession' in navigator) || !tr) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, artist: 'DM Companion', album: (current().pl || {}).name || '' });
      navigator.mediaSession.setActionHandler('play', () => api.toggle());
      navigator.mediaSession.setActionHandler('pause', () => api.toggle());
      navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
      navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
    } catch (e) {}
  }

  audio.addEventListener('ended', () => step(1));
  audio.addEventListener('play', emit);
  audio.addEventListener('pause', emit);
  audio.addEventListener('loadedmetadata', () => {
    const { tr } = current();
    if (tr && !tr.dur && isFinite(audio.duration)) { tr.dur = fmt(audio.duration); Store.save(); emit(); }
  });
  audio.addEventListener('timeupdate', () => {
    const d = audio.duration, c = audio.currentTime;
    document.querySelectorAll('.js-fill').forEach((el) => { el.style.width = (d ? (c / d) * 100 : 0) + '%'; });
    document.querySelectorAll('.js-cur').forEach((el) => { el.textContent = fmt(c); });
    document.querySelectorAll('.js-dur').forEach((el) => { el.textContent = fmt(d); });
  });

  const api = {
    fmt,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    current,
    get playing() { return ytOn || !audio.paused; },
    get isYt() { return ytOn; },
    get time() { return { cur: audio.currentTime || 0, dur: audio.duration || 0 }; },
    play: (plId, trackId) => load(plId, trackId),
    async toggle() {
      const { pl, tr } = current();
      if (!tr) {
        const p = pl || Store.playlist(S().selPl) || S().playlists.find((x) => x.tracks.length);
        if (p && p.tracks.length) return load(p.id, p.tracks[0].id);
        App.toast('Nessun brano: aggiungili da Impostazioni › Musica');
        return;
      }
      if (tr.src === 'yt') { if (ytOn) ytStop(); else ytEmbed(tr); emit(); return; }
      if (!audio.src) return load(pl.id, tr.id);
      if (audio.paused) { try { await audio.play(); } catch (e) {} } else audio.pause();
    },
    next: () => step(1),
    prev() { if (!ytOn && audio.currentTime > 3) { audio.currentTime = 0; return; } step(-1); },
    seek(frac) { if (isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(1, frac)) * audio.duration; },
    setVol(v) { audio.volume = v; S().musicVol = v; Store.save(); },
    stopIfTrack(trackId) { if (S().current.trackId === trackId) { audio.pause(); audio.removeAttribute('src'); ytStop(); S().current.trackId = null; Store.save(); emit(); } },
    ytClose() { ytStop(); emit(); },
    restore() { const { pl, tr } = current(); if (pl && tr && tr.src !== 'yt') load(pl.id, tr.id, false); }
  };
  return api;
})();
