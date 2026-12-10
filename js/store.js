/* Stato dell'app, salvato nel tablet (localStorage). I file audio stanno in DB. */
const Store = (() => {
  const KEY = 'dm-companion.v1';
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  const pad = (name, loop = false) => ({ name, loop, fileId: null });
  const defaults = () => ({
    theme: 'dark',
    storySize: 19,
    scene: 0,
    musicVol: 0.8,
    fxVol: 0.8,
    shuffle: false,
    repeat: true,
    current: { plId: null, trackId: null },
    selPl: null,
    bank: 0,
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
    pcs: [
      { id: uid(), name: 'Arwen Selvaluce', cls: 'Ranger 5', hp: 38, max: 44, ca: 15 },
      { id: uid(), name: 'Borin Pugnoduro', cls: 'Guerriero 5', hp: 21, max: 52, ca: 18 },
      { id: uid(), name: 'Lyra Vesper', cls: 'Maga 5', hp: 27, max: 28, ca: 12 },
      { id: uid(), name: 'Tomas il Grigio', cls: 'Chierico 5', hp: 9, max: 39, ca: 17 }
    ]
  });

  // Avventura di esempio (nella prossima versione arriverà dall'editor delle sessioni)
  const ADVENTURE = {
    title: 'La Cripta di Valdren',
    chapter: 'Capitolo 3',
    scenes: [
      { title: 'Scena 1 — La porta di pietra', blocks: [
        ['p', 'Il sentiero nella palude finisce davanti a una porta di pietra coperta di muschio. Sull\'architrave è inciso un simbolo consumato: una fiamma chiusa in un cerchio.'],
        ['read', 'Da leggere ad alta voce', 'L\'acqua nera vi arriva alle caviglie. Davanti a voi, la porta della cripta sembra respirare: un soffio d\'aria fredda esce dalle fessure, portando odore di cera.'],
        ['check', 'Prova abilità', 'Intelligenza (Religione) CD 12 — riconoscono il simbolo dei custodi del tempio di Valdren.']
      ] },
      { title: 'Scena 2 — La sala delle urne', blocks: [
        ['read', 'Da leggere ad alta voce', 'La porta cede con un gemito. Davanti a voi si apre una sala bassa, colma di urne di pietra allineate lungo le pareti. L\'aria sa di cera e di polvere antica, e da qualche parte, nel buio, gocciola dell\'acqua.'],
        ['p', 'Le urne contengono le ceneri dei custodi del tempio. Tre di esse sono state aperte di recente: il coperchio è spostato e sul pavimento si vedono impronte fresche che portano verso la parete nord.'],
        ['dm', 'Info DM', 'Trappola: piastra a pressione davanti all\'altare, 2d10 danni da fuoco (TS Destrezza CD 13 dimezza). Se fanno rumore, 3 scheletri si risvegliano al round successivo.'],
        ['check', 'Prova abilità', 'Saggezza (Percezione) CD 14 — notano il passaggio segreto dietro l\'urna più grande.']
      ] },
      { title: 'Scena 3 — Il passaggio segreto', blocks: [
        ['p', 'Spostando l\'urna più grande, gli eroi scoprono una stretta scala che scende nella roccia. Le pareti sono coperte di simboli consumati dall\'umidità.'],
        ['read', 'Leggi · Fratello Odo', '«Non dovreste essere qui. Le ossa dei custodi non riposano più, e voi le avete svegliate.»'],
        ['dm', 'Info DM', 'Odo è il vero profanatore: cerca il sigillo nascosto sotto l\'altare. Mente su tutto, ma non attacca finché il gruppo è unito.'],
        ['fight', 'Combattimento', '3 Scheletri (CA 13, PF 13) e Fratello Odo (CA 12, PF 27) se il gruppo lo smaschera.']
      ] }
    ]
  };

  let state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? Object.assign(defaults(), JSON.parse(raw)) : defaults();
  } catch (e) {
    state = defaults();
  }
  if (!state.selPl && state.playlists[0]) state.selPl = state.playlists[0].id;

  let t = null;
  function save() {
    clearTimeout(t);
    t = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('Salvataggio non riuscito', e); }
    }, 150);
  }
  return {
    get s() { return state; },
    save,
    uid,
    ADVENTURE,
    playlist: (id) => state.playlists.find((p) => p.id === id),
    reset() { localStorage.removeItem(KEY); location.reload(); }
  };
})();

const TINTS = {
  amber: ['var(--t-amber)', 'var(--amber)'], red: ['var(--t-red)', 'var(--red)'], green: ['var(--t-green)', 'var(--green)'],
  blue: ['var(--t-blue)', 'var(--blue)'], purple: ['var(--t-purple)', 'var(--purple)']
};
