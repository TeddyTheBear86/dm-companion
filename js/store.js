/* Archivio dell'app (salvato nel tablet). I file audio stanno in DB (IndexedDB). */
const Store = (() => {
  const KEY = 'dm-companion.v2';
  const OLD_KEY = 'dm-companion.v1';
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  let bid = 0;
  const p = (text) => ({ id: 'b' + uid(), t: 'p', text });
  const box = (sc, text, label) => ({ id: 'b' + uid(), t: 'box', sc, text, label: label || null });
  const scene = (title, blocks) => ({ id: uid(), title, blocks });
  const pad = (name, loop = false) => ({ name, loop, fileId: null });

  function seedCampaigns() {
    const S = (n, title, chapter, date, status, scenes) => ({ id: 's' + n + '-' + uid(), n, title, chapter, date, status, scenes });
    const brief = (t) => [scene('Riassunto', [p(t)])];
    return [
      {
        id: 'c-valdren', title: 'La Cripta di Valdren', system: 'D&D 5e', color: 'amber', icon: 'skull', archived: false,
        desc: 'Un antico tempio sepolto sotto la palude di Valdren si è risvegliato. Gli eroi devono scoprire chi sta profanando le urne dei custodi.',
        chapters: ['Cap. 1', 'Cap. 2', 'Cap. 3'],
        pcs: [
          { id: 'pc1', player: 'Giulia', name: 'Arwen Selvaluce', cls: 'Ranger 5', race: 'Elfa dei boschi', hp: 38, max: 44, ca: 15 },
          { id: 'pc2', player: 'Marco', name: 'Borin Pugnoduro', cls: 'Guerriero 5', race: 'Nano delle colline', hp: 21, max: 52, ca: 18 },
          { id: 'pc3', player: 'Sara', name: 'Lyra Vesper', cls: 'Maga 5', race: 'Umana', hp: 27, max: 28, ca: 12 },
          { id: 'pc4', player: 'Luca', name: 'Tomas il Grigio', cls: 'Chierico 5', race: 'Mezzelfo', hp: 9, max: 39, ca: 17 }
        ],
        world: JSON.parse(JSON.stringify(DATA.SEED_WORLD)),
        sessions: [
          S(13, 'Il passaggio segreto', 'Cap. 3', '2026-12-19', 'next', [
            scene('Scena 1 — Dietro l’urna', [
              p('Spostando l’urna più grande, gli eroi scoprono una stretta scala che scende nella roccia. Le pareti sono coperte di simboli consumati dall’umidità.'),
              box('leggi', '«Non dovreste essere qui. Le ossa dei custodi non riposano più, e voi le avete svegliate.»', 'Leggi · Fratello Odo'),
              box('info', 'Odo è il vero profanatore: cerca il sigillo nascosto sotto l’altare. Mente su tutto, ma non attacca finché il gruppo è unito.'),
              box('prova', 'Saggezza (Intuizione) CD 15 — successo: capiscono che Odo mente. Fallimento: si fidano e lo seguono.')
            ]),
            scene('Scena 2 — La scala nella roccia', [
              p('I gradini sono viscidi e la torcia illumina appena tre passi davanti. In fondo, una porta socchiusa lascia filtrare una luce verdastra.'),
              box('prova', 'Destrezza (Acrobazia) CD 12 per non scivolare: chi fallisce cade e subisce 1d6 danni contundenti.'),
              box('combat', '3 Scheletri dei custodi (CA 13, PF 13) si alzano quando qualcuno tocca la porta.')
            ]),
            scene('Scena 3 — Il sigillo', [
              box('leggi', 'Al centro della camera, un disco di pietra e argento pulsa di una luce fioca. Le ossa sulle pareti sembrano voltarsi verso di voi.'),
              p('Il sigillo tiene a bada il risveglio delle ossa. Se viene rimosso, la cripta inizia a tremare.')
            ])
          ]),
          S(12, 'La sala delle urne', 'Cap. 3', '2026-11-28', 'done', [
            scene('Scena 1 — La porta di pietra', [
              p('Il sentiero nella palude finisce davanti a una porta di pietra coperta di muschio. Sull’architrave è inciso un simbolo consumato: una fiamma chiusa in un cerchio.'),
              box('leggi', 'L’acqua nera vi arriva alle caviglie. Davanti a voi, la porta della cripta sembra respirare: un soffio d’aria fredda esce dalle fessure, portando odore di cera.', 'Da leggere ad alta voce'),
              box('prova', 'Intelligenza (Religione) CD 12 — riconoscono il simbolo dei custodi del tempio di Valdren.')
            ]),
            scene('Scena 2 — La sala delle urne', [
              box('leggi', 'La porta cede con un gemito. Davanti a voi si apre una sala bassa, colma di urne di pietra allineate lungo le pareti. L’aria sa di cera e di polvere antica.', 'Da leggere ad alta voce'),
              p('Tre urne sono state aperte di recente: il coperchio è spostato e sul pavimento si vedono impronte fresche che portano verso la parete nord.'),
              box('info', 'Trappola: piastra a pressione davanti all’altare, 2d10 danni da fuoco (TS Destrezza CD 13 dimezza).'),
              box('combat', 'Se fanno rumore, 3 scheletri si risvegliano al round successivo.')
            ])
          ]),
          S(11, 'Discesa nella palude', 'Cap. 3', '2026-11-14', 'done', brief('Il gruppo attraversa la Palude Nera guidato da Arwen e trova il sentiero per la cripta.')),
          S(10, 'L’eremita di Valdren', 'Cap. 2', '2026-10-31', 'done', brief('Un vecchio eremita racconta dei custodi e del sigillo.')),
          S(9, 'Fuoco al mulino', 'Cap. 2', '2026-10-17', 'done', brief('Qualcuno appicca il fuoco al mulino: è un diversivo del Culto.')),
          S(8, 'Il mercante di ossa', 'Cap. 2', '2026-10-03', 'done', brief('Tobia vende al gruppo una mappa incompleta della cripta.')),
          S(7, 'Notte alla locanda', 'Cap. 2', '2026-09-19', 'done', brief('Al Boccale Sbeccato il gruppo incontra Bram e Tobia.')),
          S(6, 'Il patto del borgomastro', 'Cap. 1', '2026-09-05', 'done', brief('Il borgomastro Aldric chiede discrezione in cambio di una ricompensa.'))
        ]
      },
      {
        id: 'c-corona', title: 'La Corona Spezzata', system: 'D&D 5e', color: 'purple', icon: 'crown', archived: false,
        desc: 'Il re è morto senza eredi e tre casate si contendono i frammenti della corona.',
        chapters: ['Cap. 1'], pcs: [
          { id: 'pk1', name: 'Mirella', cls: 'Barda 3', hp: 18, max: 21, ca: 13 },
          { id: 'pk2', name: 'Gaspare', cls: 'Paladino 3', hp: 28, max: 28, ca: 18 },
          { id: 'pk3', name: 'Saffira', cls: 'Ladra 3', hp: 20, max: 22, ca: 14 }
        ],
        world: { v: 1, entities: [{ id: 'k1', type: 'luogo', name: 'Capitale di Aurenna', desc: 'Città in lutto, piena di spie.' }, { id: 'k2', type: 'oggetto', name: 'Frammento della corona', desc: 'Uno dei tre pezzi.' }], links: [['k2', 'k1', 'nascosto nella']] },
        sessions: [
          S(2, 'Il funerale del re', 'Cap. 1', '2026-12-18', 'next', [scene('Scena 1 — La cattedrale', [p('Le campane suonano a lutto…')])]),
          S(1, 'Una lettera senza firma', 'Cap. 1', '2026-12-04', 'done', brief('Il gruppo riceve l’invito a corte.'))
        ]
      },
      {
        id: 'c-miniere', title: 'Le Miniere Perdute', system: 'D&D 5e', color: 'green', icon: 'mountain', archived: true,
        desc: 'Campagna conclusa: gli eroi hanno riaperto le antiche miniere dei nani.', chapters: ['Cap. 1'], pcs: [],
        world: { v: 1, entities: [], links: [] }, sessions: [S(18, 'Il drago nella forgia', 'Cap. 1', '2026-03-14', 'done', brief('Finale della campagna.'))]
      }
    ];
  }

  function seedOneshots() {
    const O = (title, genre, icon, color, level, duration, players, synopsis) => ({
      id: 'o-' + uid(), title, genre, icon, color, level, duration, synopsis, pcs: [],
      scenes: [scene('Scena 1 — Inizio', [p(synopsis)])]
    });
    return [
      O('La notte del lupo grigio', 'Horror', 'moon', 'purple', 3, '3–4 h', '4–5', 'Un villaggio sotto assedio di un lupo che nessuno riesce a vedere.'),
      O('Il ballo delle maschere', 'Mistero', 'eye', 'blue', 4, '4 h', '3–5', 'Un omicidio durante un ballo in maschera: tutti sono sospettati.'),
      O('La forgia dei draghi', 'Combattimento', 'flame', 'red', 7, '3 h', '4', 'Un’antica forgia nanica occupata da un drago giovane.'),
      O('Oltre il Passo Bianco', 'Esplorazione', 'mountain', 'green', 2, '4–5 h', '3–6', 'Attraversare le montagne prima della bufera.'),
      O('Il bosco che sussurra', 'Horror', 'tree', 'purple', 1, '2–3 h', '3–4', 'Gli alberi parlano, e non dicono cose gentili.'),
      O('Assedio a Pietrarossa', 'Combattimento', 'castle', 'amber', 5, '4 h', '4–6', 'Difendere un forte di confine fino all’alba.')
    ];
  }

  const defaults = () => ({
    v: 2,
    theme: 'dark', storySize: 19, font: 'serif',
    musicVol: 0.8, fxVol: 0.8, shuffle: false, repeat: true,
    current: { plId: null, trackId: null }, selPl: null, bank: 0,
    playlists: [
      { id: uid(), name: 'Cripta · Ambient', color: 'amber', tracks: [] },
      { id: uid(), name: 'Battaglia', color: 'red', tracks: [] },
      { id: uid(), name: 'Taverna', color: 'green', tracks: [] },
      { id: uid(), name: 'Viaggio', color: 'blue', tracks: [] },
      { id: uid(), name: 'Mistero', color: 'purple', tracks: [] }
    ],
    banks: [
      { name: 'Battaglia', color: 'red', pads: [pad('Spade'), pad('Arco'), pad('Scudo'), pad('Esplosione'), pad('Urlo di guerra'), pad('Corno'), pad('Tamburi', true), pad('Ferita'), pad('Caduta'), pad('Catene'), pad('Vittoria'), null] },
      { name: 'Magia', color: 'purple', pads: [pad('Fuoco'), pad('Gelo'), pad('Fulmine'), pad('Cura'), pad('Teletrasporto'), pad('Evocazione'), pad('Necromanzia'), pad('Veleno'), pad('Portale', true), pad('Risata malvagia'), null, null] },
      { name: 'Ambiente', color: 'blue', pads: [pad('Pioggia', true), pad('Tuono'), pad('Vento', true), pad('Bivacco', true), pad('Taverna', true), pad('Porta cigolante'), pad('Campane'), pad('Passi'), pad('Lupi'), pad('Corvi'), pad('Gocce', true), null] }
    ],
    shortcuts: JSON.parse(JSON.stringify(DATA.SHORTCUTS)),
    settings: { system: 'D&D 5e', coins: 'mo · ma · mr', dice: 'Dadi veri', awake: true, confirm: true, autoBackup: true },
    campaigns: seedCampaigns(),
    oneshots: seedOneshots(),
    curCampaign: 'c-valdren',
    lastPlay: null,
    combat: null,
    backups: [],
    lastLightBackup: null
  });

  let state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(defaults(), JSON.parse(raw));
    else {
      state = defaults();
      const old = localStorage.getItem(OLD_KEY);
      if (old) {
        // Migrazione dalla versione 1: musiche, pad, tema e preferenze restano
        const o = JSON.parse(old);
        ['theme', 'storySize', 'musicVol', 'fxVol', 'shuffle', 'repeat', 'current', 'selPl', 'bank', 'playlists', 'banks'].forEach((k) => { if (o[k] !== undefined) state[k] = o[k]; });
      }
    }
  } catch (e) {
    state = defaults();
  }
  if (!state.selPl && state.playlists[0]) state.selPl = state.playlists[0].id;
  // 2.1: giocatori con nome reale e razza, anche nelle one shot
  const fixPc = (p) => { if (p.player === undefined) p.player = ''; if (p.race === undefined) p.race = ''; if (p.cls === undefined) p.cls = ''; };
  state.campaigns.forEach((c) => { c.pcs = c.pcs || []; c.pcs.forEach(fixPc); });
  // 2.3: mappe e luoghi di ogni campagna
  state.campaigns.forEach((c) => {
    if (c.places) return;
    c.places = { maps: [], info: {} };
    if (c.id === 'c-valdren') {
      c.places.maps.push({ id: 'm-sample', name: 'Valdren e dintorni', sample: true, ar: 900 / 700, pins: [
        { id: 'p1', x: 40, y: 51, place: 'val' }, { id: 'p2', x: 56, y: 62, place: 'pal' }, { id: 'p3', x: 72, y: 82, place: 'cri' }] });
      Object.assign(c.places.info, { val: { kind: 'citta', parent: null }, pal: { kind: 'regione', parent: null }, cri: { kind: 'dungeon', parent: 'pal' },
        sal: { kind: 'dungeon', parent: 'cri' }, boc: { kind: 'locanda', parent: 'val' }, tem: { kind: 'tempio', parent: 'val' } });
    }
  });
  state.oneshots.forEach((o) => { delete o.players; o.pcs = o.pcs || []; o.pcs.forEach(fixPc); });
  if (state.combat && state.combat.cid && !state.combat.own) state.combat.own = 'c:' + state.combat.cid;
  if (!state.lastPlay) {
    const c = state.campaigns[0];
    const s = c && c.sessions.find((x) => x.status === 'next');
    if (c && s) state.lastPlay = { kind: 'session', cid: c.id, sid: s.id, scene: 0 };
  }

  let t = null;
  const listeners = new Set();
  function save() {
    clearTimeout(t);
    t = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Salvataggio non riuscito', e); }
      listeners.forEach((fn) => { try { fn(); } catch (e) {} });
    }, 150);
  }
  const api = {
    get s() { return state; },
    save, uid,
    onSave(fn) { listeners.add(fn); },
    playlist: (id) => state.playlists.find((x) => x.id === id),
    campaign: (id) => state.campaigns.find((c) => c.id === id),
    curCampaign() { return api.campaign(state.curCampaign) || state.campaigns.find((c) => !c.archived) || state.campaigns[0]; },
    session(cid, sid) { const c = api.campaign(cid); return c ? c.sessions.find((x) => x.id === sid) : null; },
    oneshot: (id) => state.oneshots.find((o) => o.id === id),
    // proprietario di un gruppo di giocatori: 'c:<id campagna>' oppure 'o:<id one shot>'
    owner(key) { const [k, id] = String(key || '').split(':'); return k === 'o' ? api.oneshot(id) : api.campaign(id); },
    ownerKey() {
      const lp = state.lastPlay;
      if (lp && lp.kind === 'oneshot' && api.oneshot(lp.oid)) return 'o:' + lp.oid;
      if (lp && lp.kind === 'session' && api.campaign(lp.cid)) return 'c:' + lp.cid;
      const c = api.curCampaign(); return c ? 'c:' + c.id : null;
    },
    shortcut: (id) => state.shortcuts.find((x) => x.id === id) || DATA.SHORTCUTS.find((x) => x.id === id) || { name: 'Box', color: '#e2ddd3', italic: false, header: true, icon: 'quote' },
    newScene: (n) => scene('Scena ' + n + ' — ', []),
    para: (text) => p(text || ''),
    box: (sc) => box(sc, ''),
    /* Documento giocabile: sessione di campagna o one shot */
    playDoc(lp) {
      lp = lp || state.lastPlay;
      if (!lp) return null;
      if (lp.kind === 'session') {
        const c = api.campaign(lp.cid), s = c && c.sessions.find((x) => x.id === lp.sid);
        if (!s) return null;
        return { kind: 'session', c, s, title: c.title, sub: 'Sessione ' + s.n + ' · ' + s.title, chapter: s.chapter, scenes: s.scenes, pcs: c.pcs, editHash: '#/scrivi/s/' + c.id + '/' + s.id };
      }
      const o = api.oneshot(lp.oid);
      if (!o) return null;
      return { kind: 'oneshot', o, title: o.title, sub: 'One shot · ' + o.genre, chapter: 'One shot', scenes: o.scenes, pcs: o.pcs || [], editHash: '#/scrivi/o/' + o.id };
    },
    exportLight() {
      const copy = JSON.parse(JSON.stringify(state));
      return { app: 'DM Companion', kind: 'light', version: 2, date: new Date().toISOString(), state: copy };
    },
    replaceAll(newState) {
      state = Object.assign(defaults(), newState);
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    },
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); location.reload(); }
  };
  return api;
})();

const TINTS = {
  amber: ['var(--t-amber)', 'var(--amber)'], red: ['var(--t-red)', 'var(--red)'], green: ['var(--t-green)', 'var(--green)'],
  blue: ['var(--t-blue)', 'var(--blue)'], purple: ['var(--t-purple)', 'var(--purple)']
};
