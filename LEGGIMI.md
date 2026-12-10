# DM Companion — versione 1.0.1

L'app per il Dungeon Master: sessione scritta, musiche, effetti sonori e personaggi al tavolo.
Funziona sul tablet come un'app vera (icona, schermo intero, anche senza internet).

## Cosa c'è in questa versione

- **Home** con modalità luce/notte.
- **Avventure** (schermata di gioco): sessione scritta con scene, testo da leggere ad alta voce, note per il DM e prove; player musicale; playlist; personaggi con PF modificabili. Funziona in orizzontale e in verticale.
- **Musiche**: playlist (crea, rinomina, cambia colore, elimina), brani da ascoltare e da riordinare trascinando la maniglia, launchpad con 3 banchi da 12 pad (colpi singoli e loop d'ambiente), volume effetti e "Ferma tutto".
- **Impostazioni › Musica**: importa file audio dal tablet (restano offline) o aggiungi link YouTube (in streaming, serve internet), libreria e spazio usato.
- **Impostazioni › Aspetto**: tema e dimensione del testo; azzeramento dei dati.

L'avventura e i personaggi sono di esempio. Campagne, One Shot, Nuovo, PNG e Combattimento arriveranno nelle prossime versioni.

I tuoi file audio restano **solo sul tablet**: non vengono mai caricati su GitHub o altrove.

---

## Pubblicare l'app su GitHub Pages (senza installare nulla)

Ti serve solo un browser. Conviene farlo da computer; il risultato lo usi poi sul tablet.

### 1. Crea un account GitHub
Vai su **github.com** e registrati (gratis). Conferma l'email.

### 2. Crea il repository
1. In alto a destra tocca **+** → **New repository**.
2. **Repository name**: `dm-companion`.
3. Scegli **Public** (con l'account gratuito GitHub Pages funziona solo con i repository pubblici).
4. Lascia il resto com'è e premi **Create repository**.

### 3. Carica i file
1. Estrai lo zip `dm-companion.zip` sul computer: otterrai la cartella `dm-companion`.
2. Nella pagina del repository appena creato tocca il link **uploading an existing file**
   (oppure **Add file** → **Upload files**).
3. Apri la cartella `dm-companion` e **trascina il suo contenuto** (non la cartella stessa) nella pagina:
   `index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `LEGGIMI.md` e le cartelle `css`, `js`, `icons`.
   - Su Windows il file `.nojekyll` potrebbe essere nascosto: non è indispensabile, se manca va bene lo stesso.
4. Aspetta che il caricamento finisca, poi in basso premi **Commit changes**.
5. Controlla che nella pagina del repository `index.html` sia in cima, insieme alle cartelle `css`, `js` e `icons`.

### 4. Attiva GitHub Pages
1. Nel repository apri **Settings** (in alto).
2. Nella colonna a sinistra, sezione *Code and automation*, tocca **Pages**.
3. In **Build and deployment** → **Source** scegli **Deploy from a branch**.
4. In **Branch** scegli **main** e la cartella **/ (root)**, poi **Save**.
5. Aspetta 1–2 minuti e ricarica la pagina: in alto comparirà l'indirizzo dell'app, tipo
   `https://IL-TUO-NOME.github.io/dm-companion/`

### 5. Installa l'app sul Lenovo
1. Sul tablet apri **Chrome** e vai all'indirizzo del punto 4.
2. Tocca il menu **⋮** in alto a destra → **Installa app** (o **Aggiungi a schermata Home** → **Installa**).
3. L'icona del d20 compare tra le app: da ora apri DM Companion da lì, a schermo intero.
4. Aprila una volta con internet: poi funziona anche offline (tranne i link YouTube).

### Aggiornare l'app
Quando ti darò una nuova versione: nel repository **Add file** → **Upload files**, trascina di nuovo
tutti i file (sostituiscono i vecchi) e **Commit changes**. Il tablet prende la versione nuova
alla prima o seconda apertura dell'app con internet. **Le tue musiche, i pad e le playlist restano.**

### Attenzione
- Se in Chrome cancelli i "dati dei siti" o disinstalli l'app, si cancellano anche musiche ed effetti
  importati. Tieni una copia dei file audio sul tablet o sul computer.
- Il repository è pubblico: chiunque abbia il link può vedere il codice dell'app, ma **non** i tuoi
  file audio né i tuoi dati, che restano nel tablet.
