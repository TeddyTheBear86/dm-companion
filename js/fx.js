/* Launchpad degli effetti sonori: colpi singoli (sovrapponibili) e loop d'ambiente */
const FX = (() => {
  const loops = new Map();   // "banco-pad" -> Audio
  const shots = new Set();   // Audio in riproduzione
  const lit = new Map();     // "banco-pad" -> timeout per l'illuminazione
  const S = () => Store.s;

  function paint(key) {
    const el = document.querySelector(`[data-pad="${key}"]`);
    if (!el) return;
    const on = loops.has(key) || lit.has(key);
    el.classList.toggle('active', on);
    const [b] = key.split('-');
    const bank = S().banks[+b];
    const tint = TINTS[bank.color] || TINTS.amber;
    el.style.background = on ? tint[1] : tint[0];
    el.style.color = on ? 'var(--ink)' : tint[1];
  }

  async function trigger(b, i) {
    const pad = S().banks[b].pads[i];
    const key = b + '-' + i;
    if (!pad) return;
    if (!pad.fileId) { App.toast('Nessun suono: tocca «Modifica pad» per assegnarlo'); return; }
    const url = await DB.url(pad.fileId);
    if (!url) { App.toast('File del suono non trovato: assegnalo di nuovo'); return; }
    if (pad.loop) {
      if (loops.has(key)) { loops.get(key).pause(); loops.delete(key); paint(key); return; }
      const a = new Audio(url);
      a.loop = true; a.volume = S().fxVol;
      loops.set(key, a);
      a.play().catch(() => {});
      paint(key);
      return;
    }
    const a = new Audio(url);
    a.volume = S().fxVol;
    shots.add(a);
    a.addEventListener('ended', () => shots.delete(a));
    a.play().catch(() => {});
    clearTimeout(lit.get(key));
    lit.set(key, setTimeout(() => { lit.delete(key); paint(key); }, 650));
    paint(key);
  }

  return {
    trigger,
    isOn: (key) => loops.has(key) || lit.has(key),
    stopAll() {
      loops.forEach((a) => a.pause());
      const keys = [...loops.keys()];
      loops.clear();
      shots.forEach((a) => a.pause()); shots.clear();
      keys.forEach(paint);
    },
    stopKey(key) { if (loops.has(key)) { loops.get(key).pause(); loops.delete(key); } },
    setVol(v) { S().fxVol = v; Store.save(); loops.forEach((a) => (a.volume = v)); shots.forEach((a) => (a.volume = v)); },
    paint
  };
})();
