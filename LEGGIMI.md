# DM Companion — versione 2.7

L'app per il Dungeon Master: campagne e one shot, sessioni scritte con i bottoni scorciatoia, PNG generati al volo, la galassia dei collegamenti, il combattimento, musiche ed effetti sonori.
Funziona sul tablet come un'app vera (icona, schermo intero, anche senza internet), in orizzontale e in verticale.

## Novità della 2.7
- Tablet in verticale: l'elenco delle campagne mostra due schede affiancate.
- Pagina della campagna in verticale: premessa e numeri a sinistra, giocatori a destra, sessioni sotto.
- Le altre pagine (Avventura, Scrittura, Galassia, Luoghi, PNG, Combattimento, Musiche, Impostazioni) seguono la disposizione verticale del mockup.

## Novità della 2.6

- **Sinossi sempre visibile**: la premessa delle campagne compare nelle schede dell'elenco e nella pagina della campagna; la sinossi delle one shot compare nelle schede, sotto il titolo nella pagina Avventura e nell'editor (toccala per modificarla).

## Novità della 2.5.2

- **One shot senza galassia, anche per i PNG**: mentre giochi una one shot, la pagina PNG mostra e salva i PNG della one shot, senza galassia né collegamenti. Nel combattimento della one shot compaiono i suoi PNG. Il menu in alto nella pagina PNG permette di passare a quelli di una campagna.

## Novità della 2.5.1

- **Eliminare un PNG**: nella pagina PNG apri il PNG, tocca la matita e poi «Elimina PNG» (due tocchi). Sparisce anche dalla galassia; per qualche secondo puoi toccare «Annulla».

## Novità della 2.5

- **Effetti già inclusi**: i 32 suoni del launchpad sono dentro l'app (cartella `sfx`) e funzionano subito, anche offline. Se carichi un tuo suono su un pad, usa il tuo; nel pad, «Torna al suono incluso» rimette quello originale.

## Novità della 2.4

- **Pacchetto di effetti**: in Musiche › Launchpad tocca «Pacchetto» e scegli un file .zip (o più file audio): ogni suono va da solo sul pad con lo stesso nome (es. «Spade.ogg» → pad «Spade»). Funziona con il pacchetto «Effetti DM Companion» e con qualsiasi file che rinomini come un pad.

## Novità della 2.3

- **Luoghi** (nuova voce nella barra in basso): carica le mappe del tuo mondo, ingrandiscile con due dita e segna i punti di interesse. Crea città e regioni e, dentro, i luoghi importanti (locande, negozi, templi, dungeon…), ognuno con descrizione, foto dell'esterno e planimetria.
- Anche le **one shot** hanno i loro luoghi e le loro mappe: apri la one shot e tocca «Luoghi». Restano solo lì, senza galassia.
- Ogni luogo di una campagna compare anche nella **galassia**, collegato con «si trova in»; dalla galassia «Apri nei Luoghi» porta alla sua scheda.
- Le immagini restano nel tablet e finiscono nel **backup completo** (non in quello leggero).
- Galassia: il popup del nuovo elemento è più semplice, senza segreto e senza legami pronti.

## Novità della 2.2

- **Eliminare una campagna**: nella pagina Campagne tocca il cestino (o tieni premuta una campagna) e poi la ×, oppure da «Modifica campagna» › «Elimina». Prima di cancellare l'app ti dice cosa sparisce, e per qualche secondo puoi ancora toccare «Annulla».
- **Galassia**: la finestra «Nuovo elemento» cambia secondo il tipo (PNG, luogo, fazione, oggetto, mistero, creatura): domande diverse, un campo «solo DM» per segreti e verità, e legami già pronti da toccare (es. «si trova in» per i luoghi, «posseduto da» per gli oggetti).
- Corretta la modifica dei pad nella pagina Musiche.

## Novità della 2.1

- **Giocatori**: nella pagina della campagna (sotto la descrizione) e nell'editor della one shot tocca «+ Aggiungi giocatore». Il popup chiede nome del giocatore, nome del personaggio, classe, razza, CA e PF massimi. Tocca un giocatore per modificarlo o toglierlo.
- Il nome vero del giocatore compare piccolo e in grigio nella pagina Avventura e nel Combattimento. Il combattimento usa il gruppo dell'avventura aperta (campagna o one shot).
- Le one shot non hanno più il campo «Giocatori 4–5».
- **Eliminare le sessioni** ora funziona anche sul tablet: pressione lunga su una sessione, oppure il bottone col cestino in alto.

## Cosa c'è in questa versione

- **Home**: Campagne, One Shot, tema luce/notte, impostazioni e «Riprendi» l'ultima sessione.
- **Campagne**: attive e concluse, nuova campagna, scheda della campagna con le sessioni (filtro per capitolo), nuova sessione, modifica/archivia la campagna. Tieni premuta una sessione per farla tremare ed eliminarla (con «Annulla»).
- **One Shot**: filtro per genere, ricerca, «Nuova one shot» apre subito l'editor. Pressione lunga per eliminare.
- **Scrittura**: scene a blocchi, bottoni scorciatoia (Info DM, Leggi, Prova abilità, Combattimento e quelli che crei tu), grassetto/corsivo sul blocco, importazione da file .txt/.md, «Anteprima» e «Gioca».
- **Avventura**: la sessione da raccontare, scene, dimensione del testo, «Galassia» e «Modifica sessione», musica e PF dei personaggi.
- **Galassia**: un'unica mappa per campagna con tutti gli elementi e i collegamenti; filtri, ricerca, zoom con due dita, nuovi elementi, note, collegamenti.
- **PNG**: 10 mestieri, lucchetti (anche sul nome), «Rigenera» con annulla, modifica di ogni campo e della bottega, «Deceduto». I PNG sono gli stessi della galassia.
- **Combattimento**: iniziativa con tastierino, trascina per riordinare o nel cestino per togliere, mostri e PNG, PF, turni e round, musica ed effetti.
- **Musiche**: playlist, brani riordinabili, launchpad con 3 banchi da 12 pad.
- **Impostazioni**: Generale, Bottoni scorciatoia, Musica (import dal tablet e link YouTube), Personaggi, Aspetto, Backup.

I dati e i file audio restano **solo sul tablet**: non vengono mai caricati su GitHub o altrove.

## Backup

- **Copia automatica**: qualche minuto dopo ogni modifica l'app salva una copia leggera nel tablet (tiene le ultime 5) e puoi tornarci da Impostazioni › Backup.
- **Backup leggero**: scarica un file .json con testi, PNG, galassia e impostazioni. Mettilo ogni tanto su Google Drive.
- **Backup completo**: un file .zip con tutto, anche musiche ed effetti. Si ripristina con «Ripristina da file».
- Il salvataggio diretto su Google Drive arriverà nella prossima versione.

---

## Aggiornare l'app su GitHub

1. Estrai lo zip `dm-companion.zip` sul computer.
2. Apri **github.com/TeddyTheBear86/dm-companion**.
3. Tocca **Add file → Upload files**.
4. Apri la cartella `dm-companion` estratta, **seleziona tutto il suo contenuto** (index.html, sw.js, manifest, LEGGIMI.md e le cartelle `css`, `js`, `icons`) e trascinalo nella pagina di GitHub. Usa Chrome o Edge: così le cartelle (anche `js/views`) vengono caricate con la loro struttura.
5. In fondo tocca **Commit changes** e aspetta 1–2 minuti.
6. Facoltativo: nel repository puoi eliminare `js/app.js` e `js/views.js`, che dalla 2.0 non servono più.
7. Sul tablet apri l'app, chiudila del tutto e riaprila: la seconda volta parte la nuova versione.

Le musiche e i pad che avevi nella 1.0.1 restano: l'app le ritrova da sola.
