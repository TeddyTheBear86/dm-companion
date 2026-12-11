/* Launchpad degli effetti sonori: colpi singoli (sovrapponibili) e loop d'ambiente */
const FX = (() => {
  const loops = new Map();   // "banco-pad" -> Audio
  const shots = new Set();   // Audio in riproduzione
  const lit = new Map();     // "banco-pad" -> timeout per l'illuminazione
  const S = () => Store.s;
  // suoni inclusi nell'app (cartella sfx): usati quando il pad non ha un file tuo
  const slug = (n) => String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const BUILTIN = new Set(["arco", "bivacco", "caduta", "campane", "catene", "corno", "corvi", "cura", "esplosione", "evocazione", "ferita", "fulmine", "fuoco", "gelo", "gocce", "lupi", "necromanzia", "passi", "pioggia", "porta-cigolante", "portale", "risata-malvagia", "scudo", "spade", "tamburi", "taverna", "teletrasporto", "tuono", "urlo-di-guerra", "veleno", "vento", "vittoria"]);
  const builtin = (pad) => (pad && BUILTIN.has(slug(pad.name)) ? 'sfx/' + slug(pad.name) + '.ogg' : null);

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
    let url = pad.fileId ? await DB.url(pad.fileId) : null;
    if (!url) url = builtin(pad);
    if (!url) { App.toast(pad.fileId ? 'File del suono non trovato: assegnalo di nuovo' : 'Nessun suono: tocca «Modifica pad» per assegnarlo'); return; }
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
    builtin,
    hasSound: (pad) => !!(pad && (pad.fileId || builtin(pad))),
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
