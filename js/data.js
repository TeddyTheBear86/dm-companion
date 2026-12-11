/* Dati fissi: generatore PNG, tipi della galassia, bottoni scorciatoia, mostri, esempi */
const DATA = (() => {
  let CATS, P;
  CATS = {
    loc: ['Locandiere', 'amber', 'M5 8h11v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM16 10h2a2 2 0 0 1 0 4h-2M8 4c0 1 1 1 1 2M12 4c0 1 1 1 1 2',
      ['Il Boccale Sbeccato', 'La Pentola del Viandante', 'Il Corvo Ubriaco', 'La Quercia Cava'],
      [['Pasto caldo', '3 ma'], ['Boccale di birra', '4 mr'], ['Bottiglia di vino', '2 mo'], ['Stanza per la notte', '5 ma'], ['Bagno caldo', '1 ma'], ['Stalla per un cavallo', '5 ma']]],
    fab: ['Fabbro', 'red', 'M3 9h12l-2 4H7zM9 13v4M5 21h10l-2-4H7zM15 9l5-5 2 2-5 5',
      ['La Forgia del Corvo', 'Incudine e Martello', 'Il Ferro Rovente'],
      [['Spada lunga', '15 mo'], ['Ascia da battaglia', '10 mo'], ['Cotta di maglia', '50 mo'], ['Scudo', '10 mo'], ['Ferri di cavallo', '1 mo'], ['Riparare un’armatura', '5 mo']]],
    chi: ['Chierico', 'amber', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
      ['Tempio della Luce Mattutina', 'Santuario di Pietra', 'Cappella del Pellegrino'],
      [['Pozione di guarigione', '50 mo'], ['Cura ferite (incantesimo)', '10 mo'], ['Ristorare inferiore', '40 mo'], ['Acqua santa (fiala)', '25 mo'], ['Benedizione', 'offerta libera']]],
    emp: ['Emporista', 'green', 'M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2',
      ['Emporio Tuttoqui', 'Il Carro dei Mille Usi', 'Bottega Lunasecca'],
      [['Corda di canapa (15 m)', '1 mo'], ['Torcia', '1 mr'], ['Razioni (1 giorno)', '5 ma'], ['Sacco a pelo', '1 ma'], ['Lanterna schermabile', '5 mo'], ['Piede di porco', '2 mo']]],
    alc: ['Alchimista', 'green', 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10',
      ['Alambicchi Fumanti', 'La Fiala Verde', 'Distillati Malbosco'],
      [['Antidoto', '50 mo'], ['Fuoco dell’alchimista', '50 mo'], ['Pozione di guarigione', '50 mo'], ['Olio (fiasca)', '1 ma'], ['Acido (fiala)', '25 mo']]],
    gua: ['Guardia', 'blue', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
      ['Caserma della Porta Nord', 'Posto di guardia del ponte'],
      [['Lasciapassare', '2 ma'], ['Notizie sui ricercati', '1 mo'], ['Scorta fino al borgo', '5 mo'], ['Chiudere un occhio', 'da trattare']]],
    mer: ['Mercante', 'purple', 'M4 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 7v8M9.5 9h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4',
      ['Carovana dei Sette Venti', 'Banco di Coppafonda'],
      [['Seta (rotolo)', '10 mo'], ['Spezie (500 g)', '2 mo'], ['Mappa della regione', '5 mo'], ['Cambio monete', '1%']]],
    sta: ['Stalliere', 'amber', 'M6 4v8a6 6 0 0 0 12 0V4M6 8h2M16 8h2',
      ['Stalle del Mulino', 'Il Ferro di Cavallo'],
      [['Cavallo da sella', '75 mo'], ['Pony', '30 mo'], ['Mulo', '8 mo'], ['Sella da viaggio', '10 mo'], ['Biada (1 giorno)', '5 mr']]],
    bib: ['Bibliotecario', 'blue', 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
      ['Archivio di Valdren', 'La Pergamena Polverosa'],
      [['Consultare un tomo', '2 ma'], ['Copia di una mappa', '5 mo'], ['Pergamena bianca', '1 ma'], ['Inchiostro (boccetta)', '10 mo']]],
    inf: ['Informatore', 'purple', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
      ['Il tavolo in fondo alla locanda', 'Vicolo del Gatto Nero'],
      [['Una voce di paese', '5 ma'], ['Un nome', '5 mo'], ['Un passaggio segreto', '25 mo'], ['Il suo silenzio', 'da trattare']]]
  };
  P = {
    first: ['Hilda', 'Bram', 'Ottone', 'Mirella', 'Gaspare', 'Ysolde', 'Tobia', 'Rosalba', 'Fenwick', 'Agnese', 'Corrado', 'Nives', 'Baldo', 'Elra', 'Uberto', 'Saffira'],
    last: ['Ferrodolce', 'Pietranera', 'Tre Dita', 'Malbosco', 'il Rosso', 'Coppafonda', 'Venticorto', 'Lunasecca', 'Barbagrigia', 'Mezzamela'],
    race: ['Umano', 'Nano', 'Halfling', 'Mezzelfo', 'Gnomo', 'Tiefling', 'Mezzorco', 'Elfo'],
    asp: ['Spalle larghe e un grembiule bruciacchiato.', 'Occhi chiari, sempre socchiusi.', 'Una cicatrice attraversa il sopracciglio.', 'Vestiti troppo eleganti per il borgo.', 'Mani macchiate di inchiostro.', 'Barba intrecciata con anelli di rame.', 'Zoppica dalla gamba sinistra.', 'Sorride mostrando un dente d’oro.'],
    car: ['Burbero ma onesto.', 'Chiacchierone, sa tutto di tutti.', 'Avaro: contratta su ogni moneta.', 'Gentile e un po’ ingenuo.', 'Sospettoso con i forestieri.', 'Superstizioso, vede presagi ovunque.', 'Orgoglioso del proprio lavoro.', 'Stanco, sogna la pensione.'],
    par: ['«Prima i soldi, poi le chiacchiere.»', '«Ah, forestieri! Sedete, raccontatemi tutto.»', '«Non è roba mia, ma so chi la vende.»', '«Per gli dèi, un altro avventuriero…»', '«Questa? La migliore di tutta la valle.»', '«Parlate piano, i muri hanno orecchie.»'],
    agg: ['Deve soldi a un usuraio della città vicina.', 'Ha visto qualcuno entrare nella cripta di notte.', 'Suo figlio è scomparso da tre giorni.', 'Nasconde un oggetto magico sotto il bancone.', 'È un ex avventuriero e riconosce lo stemma del gruppo.', 'Fa da informatore per la gilda dei ladri.']
  };

  const TYPES = {
    pg: ['Personaggi', '#7fb3d5'], png: ['PNG', '#d9a441'], luogo: ['Luoghi', '#9fc98a'], fazione: ['Fazioni', '#b39ddb'],
    oggetto: ['Oggetti', '#6cc4b8'], mistero: ['Misteri', '#e39ac0'], creatura: ['Creature', '#d98a8a']
  };
  const SHORTCUTS = [
    { id: 'info', name: 'Info DM', color: '#e8d5d5', italic: false, header: true, icon: 'lock' },
    { id: 'leggi', name: 'Leggi', color: '#eadfc4', italic: true, header: true, icon: 'quote' },
    { id: 'prova', name: 'Prova abilità', color: '#d6e3ea', italic: false, header: true, icon: 'd20s' },
    { id: 'combat', name: 'Combattimento', color: '#edd0c4', italic: false, header: true, icon: 'swords' }
  ];
  const MONSTERS = [
    ['Scheletro', 13, 13, 'Non morto medio · Vel. 9 m · Spada corta +4 (1d6+2) · Arco corto +4 (1d6+2) · Vulnerabile al contundente'],
    ['Zombi', 8, 22, 'Non morto medio · Vel. 6 m · Schianto +3 (1d6+1) · Tempra non morta'],
    ['Goblin', 15, 7, 'Umanoide piccolo · Vel. 9 m · Scimitarra +4 (1d6+2) · Fuga agile'],
    ['Lupo', 13, 11, 'Bestia media · Vel. 12 m · Morso +4 (2d4+2, prono TS For CD 11) · Tattiche di branco'],
    ['Bandito', 12, 11, 'Umanoide medio · Scimitarra +3 (1d6+1) · Balestra leggera +3 (1d8+1)'],
    ['Cultista', 12, 9, 'Umanoide medio · Scimitarra +3 (1d6+1) · Devozione oscura'],
    ['Orco', 13, 15, 'Umanoide medio · Ascia bipenne +5 (1d12+3) · Aggressivo'],
    ['Ogre', 11, 59, 'Gigante grande · Randello pesante +6 (2d8+4)']
  ];
  const SEED_WORLD = {"v": 1, "entities": [{"id": "arw", "type": "pg", "name": "Arwen Selvaluce", "desc": "Ranger mezzelfa, guida del gruppo nella palude. Diffida di chiunque porti il simbolo della fiamma."}, {"id": "bor", "type": "pg", "name": "Borin Pugnoduro", "desc": "Guerriero nano. Ha fatto riforgiare l’ascia da Hilda e le deve ancora 20 mo."}, {"id": "lyr", "type": "pg", "name": "Lyra Vesper", "desc": "Maga curiosa: ha comprato la mappa della cripta e indaga sulle urne profanate."}, {"id": "tom", "type": "pg", "name": "Tomas il Grigio", "desc": "Chierico dello stesso ordine di Madre Ysolde. Sente le ossa “chiamare”."}, {"id": "odo", "type": "png", "name": "Fratello Odo", "desc": "Monaco gentile in apparenza. In realtà è un membro del Culto e cerca il sigillo sotto l’altare.", "png": {"cat": "chi", "race": "Umano", "age": 45, "asp": "Saio grigio e mani sempre pulite.", "car": "Gentile in apparenza, freddo nello sguardo.", "par": "«Non dovreste essere qui. Le ossa dei custodi non riposano più.»", "agg": "È il vero profanatore delle urne: cerca il sigillo sotto l’altare.", "shop": "Cella del monastero", "items": [["Benedizione", "offerta libera"], ["Candele votive", "1 mr"], ["Acqua santa (fiala)", "25 mo"]]}}, {"id": "hil", "type": "png", "name": "Hilda Ferrodolce", "desc": "Fabbra nana della Forgia del Corvo. Burbera ma onesta; sa chi ha comprato catene nuove di recente.", "png": {"cat": "fab", "race": "Nano", "age": 54, "asp": "Spalle larghe e un grembiule bruciacchiato.", "car": "Burbero ma onesto.", "par": "«Prima i soldi, poi le chiacchiere.»", "agg": "Ha venduto catene nuove a uno sconosciuto incappucciato.", "shop": "La Forgia del Corvo", "items": [["Spada lunga", "15 mo"], ["Ascia da battaglia", "10 mo"], ["Cotta di maglia", "50 mo"], ["Scudo", "10 mo"]]}}, {"id": "bra", "type": "png", "name": "Bram Coppafonda", "desc": "Locandiere halfling del Boccale Sbeccato. Il figlio è scomparso da tre giorni.", "png": {"cat": "loc", "race": "Halfling", "age": 47, "asp": "Sorride mostrando un dente d’oro.", "car": "Chiacchierone, sa tutto di tutti.", "par": "«Ah, forestieri! Sedete, raccontatemi tutto.»", "agg": "Suo figlio è scomparso da tre giorni.", "shop": "Il Boccale Sbeccato", "items": [["Pasto caldo", "3 ma"], ["Boccale di birra", "4 mr"], ["Bottiglia di vino", "2 mo"], ["Stanza per la notte", "5 ma"]]}}, {"id": "ysl", "type": "png", "name": "Madre Ysolde", "desc": "Sacerdotessa del Tempio della Luce Mattutina. Conserva gli archivi dei custodi.", "png": {"cat": "chi", "race": "Mezzelfo", "age": 61, "asp": "Occhi chiari, sempre socchiusi.", "car": "Superstiziosa, vede presagi ovunque.", "par": "«Per gli dèi, un altro avventuriero…»", "agg": "Conserva gli archivi dei custodi e sa dove era il sigillo.", "shop": "Tempio della Luce Mattutina", "items": [["Pozione di guarigione", "50 mo"], ["Cura ferite (incantesimo)", "10 mo"], ["Ristorare inferiore", "40 mo"], ["Acqua santa (fiala)", "25 mo"]]}}, {"id": "tob", "type": "png", "name": "Tobia Tre Dita", "desc": "Informatore della gilda: vende mappe, nomi e silenzi. Lavora anche per il borgomastro.", "png": {"cat": "inf", "race": "Umano", "age": 33, "asp": "Zoppica dalla gamba sinistra.", "car": "Sospettoso con i forestieri.", "par": "«Parlate piano, i muri hanno orecchie.»", "agg": "Fa da informatore per la gilda dei ladri e per il borgomastro.", "shop": "Vicolo del Gatto Nero", "items": [["Una voce di paese", "5 ma"], ["Un nome", "5 mo"], ["Un passaggio segreto", "25 mo"], ["Il suo silenzio", "da trattare"]]}}, {"id": "ald", "type": "png", "name": "Borgomastro Aldric", "desc": "Governa Valdren e vuole che la faccenda della cripta resti nascosta.", "png": {"cat": "gua", "race": "Umano", "age": 58, "asp": "Vestiti troppo eleganti per il borgo.", "car": "Orgoglioso e preoccupato per la reputazione del borgo.", "par": "«Questa faccenda deve restare tra noi.»", "agg": "Vuole nascondere quello che succede nella cripta.", "shop": "Municipio di Valdren", "items": [["Lasciapassare", "2 ma"], ["Notizie sui ricercati", "1 mo"], ["Scorta fino al borgo", "5 mo"]]}}, {"id": "val", "type": "luogo", "name": "Borgo di Valdren", "desc": "Villaggio ai margini della palude, cresciuto attorno all’antico tempio."}, {"id": "cri", "type": "luogo", "name": "Cripta di Valdren", "desc": "Tempio sepolto sotto la palude, chiuso da una porta di pietra con la fiamma incisa."}, {"id": "sal", "type": "luogo", "name": "Sala delle urne", "desc": "Contiene le ceneri dei custodi. Tre urne aperte di recente; trappola davanti all’altare."}, {"id": "pal", "type": "luogo", "name": "Palude Nera", "desc": "Acqua scura fino alle caviglie e nebbia perenne. Si perde l’orientamento facilmente."}, {"id": "boc", "type": "luogo", "name": "Il Boccale Sbeccato", "desc": "La locanda del borgo: qui il gruppo ha incontrato Tobia la prima volta."}, {"id": "tem", "type": "luogo", "name": "Tempio della Luce", "desc": "Piccolo tempio nel borgo, erede dei custodi della cripta."}, {"id": "cus", "type": "fazione", "name": "Custodi del tempio", "desc": "Antico ordine che vegliava sulla cripta e sul sigillo. Estinto da un secolo."}, {"id": "cul", "type": "fazione", "name": "Culto della Fiamma Chiusa", "desc": "Setta che vuole risvegliare ciò che il sigillo tiene addormentato."}, {"id": "gil", "type": "fazione", "name": "Gilda dei ladri", "desc": "Rete di informatori e contrabbandieri tra Valdren e la città."}, {"id": "sig", "type": "oggetto", "name": "Sigillo dei custodi", "desc": "Disco di pietra e argento nascosto sotto l’altare. Tiene a bada le ossa."}, {"id": "map", "type": "oggetto", "name": "Mappa della cripta", "desc": "Copia parziale venduta da Tobia. Manca il passaggio segreto."}, {"id": "urn", "type": "mistero", "name": "Chi profana le urne?", "desc": "Le impronte portano alla parete nord. Il gruppo sospetta di Odo, ma non ha prove."}, {"id": "fig", "type": "mistero", "name": "Il figlio scomparso", "desc": "Il figlio di Bram è sparito la notte in cui le urne sono state aperte."}, {"id": "ris", "type": "mistero", "name": "Il risveglio delle ossa", "desc": "Se il sigillo viene rimosso, i custodi si risvegliano come non morti."}, {"id": "ske", "type": "creatura", "name": "Scheletri dei custodi", "desc": "Si alzano al rumore nella sala delle urne. CA 13, PF 13."}], "links": [["odo", "cul", "membro segreto"], ["odo", "cri", "frequenta di notte"], ["odo", "sig", "cerca"], ["odo", "urn", "sospettato"], ["odo", "tem", "si finge devoto"], ["cri", "sal", "contiene"], ["cri", "pal", "sepolta nella"], ["val", "pal", "confina con"], ["val", "boc", "locanda del borgo"], ["val", "tem", "nel borgo"], ["bra", "boc", "gestisce"], ["bra", "fig", "padre"], ["hil", "val", "vive a"], ["ysl", "tem", "sacerdotessa"], ["tem", "cus", "erede dei"], ["cus", "sig", "custodivano"], ["cus", "sal", "sepolti nella"], ["sig", "sal", "sotto l’altare"], ["tob", "gil", "informatore"], ["tob", "boc", "frequenta"], ["ald", "val", "governa"], ["ald", "tob", "lo paga"], ["ske", "sal", "vegliano la"], ["ris", "ske", "causa"], ["ris", "sig", "se rimosso"], ["map", "tob", "venduta da"], ["map", "cri", "mostra la"], ["lyr", "map", "possiede"], ["lyr", "urn", "indaga"], ["arw", "pal", "guida nella"], ["bor", "hil", "cliente"], ["tom", "ysl", "stesso ordine"], ["tom", "ris", "sente il richiamo"], ["fig", "cul", "rapito dal?"], ["cul", "ris", "vuole il"], ["hil", "cul", "ha venduto catene"], ["arw", "lyr", "compagne"], ["bor", "tom", "compagni"], ["arw", "bor", "compagni"], ["ald", "cri", "vuole nascondere"]]};
  /* Galassia: cosa chiedere per ogni tipo di elemento */
  const FORMS = {
    png: { name: 'Es. Hilda Ferrodolce', desc: ['Chi è', 'Aspetto, mestiere, cosa vuole, cosa sa…'], secret: ['Segreto (solo DM)', 'Cosa nasconde ai giocatori…'],
      link: 'È legato a (facoltativo)', rel: 'Che legame c’è?', relPh: 'Es. lavora per, parente di…', rels: ['alleato di', 'nemico di', 'lavora per', 'parente di', 'innamorato di', 'teme', 'cerca', 'vive a'] },
    pg: { name: 'Es. Arwen Selvaluce', desc: ['Note sul personaggio', 'Legami, obiettivi, cose da ricordare…'], secret: ['Segreto (solo DM)', 'Cosa sa il DM che il giocatore ignora…'],
      link: 'È legato a (facoltativo)', rel: 'Che legame c’è?', relPh: 'Es. amico di, ha giurato a…', rels: ['amico di', 'rivale di', 'cerca', 'ha giurato a', 'deve un favore a', 'viene da'] },
    luogo: { name: 'Es. La Torre del Faro', desc: ['Descrizione', 'Com’è, cosa c’è, che atmosfera si respira…'], secret: ['Pericoli e segreti (solo DM)', 'Trappole, passaggi nascosti, chi ci vive davvero…'],
      link: 'Dove si trova o a cosa è legato (facoltativo)', rel: 'Posizione o legame', relPh: 'Es. si trova in, vicino a…', rels: ['si trova in', 'vicino a', 'strada per', 'sotto', 'sede di', 'sorvegliato da'] },
    fazione: { name: 'Es. La Gilda dei Ladri', desc: ['Chi sono e cosa vogliono', 'Obiettivi, capo, metodi, quanto sono potenti…'], secret: ['Piani segreti (solo DM)', 'Cosa stanno tramando davvero…'],
      link: 'Collegata a (facoltativo)', rel: 'Che rapporto c’è?', relPh: 'Es. alleata di, controlla…', rels: ['alleata di', 'rivale di', 'controlla', 'ha sede in', 'guidata da', 'finanzia', 'dà la caccia a'] },
    oggetto: { name: 'Es. Il Sigillo d’Argento', desc: ['Aspetto e poteri', 'Com’è fatto, cosa fa, quanto vale…'], secret: ['Storia e segreti (solo DM)', 'Chi l’ha creato, maledizioni, come si attiva…'],
      link: 'Dove si trova o chi lo ha (facoltativo)', rel: 'In che modo?', relPh: 'Es. posseduto da, nascosto in…', rels: ['posseduto da', 'nascosto in', 'cercato da', 'creato da', 'custodito da', 'apre'] },
    mistero: { name: 'Es. Chi profana le urne?', desc: ['Cosa sanno i giocatori', 'Indizi già scoperti, voci, sospetti…'], secret: ['La verità (solo DM)', 'Cosa sta succedendo davvero…'],
      link: 'Riguarda (facoltativo)', rel: 'In che modo?', relPh: 'Es. riguarda, indizio in…', rels: ['riguarda', 'indizio in', 'sospettato', 'nascosto in', 'svelato da'] },
    creatura: { name: 'Es. Il Lupo Grigio', desc: ['Aspetto e comportamento', 'Com’è, come attacca, quando appare…'], secret: ['Punti deboli (solo DM)', 'Come si sconfigge, cosa teme…'],
      link: 'Collegata a (facoltativo)', rel: 'Che legame c’è?', relPh: 'Es. abita in, minaccia…', rels: ['abita in', 'minaccia', 'al servizio di', 'temuta da', 'caccia', 'protegge'] }
  };
  return { CATS, P, TYPES, SHORTCUTS, MONSTERS, SEED_WORLD, FORMS };
})();
