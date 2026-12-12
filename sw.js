/* Service worker: rende l'app disponibile anche senza internet */
const VERSION = 'dmc-v2.5.2';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'js/icons.js',
  'js/db.js',
  'js/data.js',
  'js/store.js',
  'js/core.js',
  'js/player.js',
  'js/fx.js',
  'js/views/common.js',
  'js/views/home.js',
  'js/views/campaigns.js',
  'js/views/editor.js',
  'js/views/game.js',
  'js/views/galaxy.js',
  'js/views/luoghi.js',
  'js/views/png.js',
  'js/views/combat.js',
  'js/views/music.js',
  'js/views/settings.js',
  'js/main.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
  'sfx/arco.ogg',
  'sfx/bivacco.ogg',
  'sfx/caduta.ogg',
  'sfx/campane.ogg',
  'sfx/catene.ogg',
  'sfx/corno.ogg',
  'sfx/corvi.ogg',
  'sfx/cura.ogg',
  'sfx/esplosione.ogg',
  'sfx/evocazione.ogg',
  'sfx/ferita.ogg',
  'sfx/fulmine.ogg',
  'sfx/fuoco.ogg',
  'sfx/gelo.ogg',
  'sfx/gocce.ogg',
  'sfx/lupi.ogg',
  'sfx/necromanzia.ogg',
  'sfx/passi.ogg',
  'sfx/pioggia.ogg',
  'sfx/porta-cigolante.ogg',
  'sfx/portale.ogg',
  'sfx/risata-malvagia.ogg',
  'sfx/scudo.ogg',
  'sfx/spade.ogg',
  'sfx/tamburi.ogg',
  'sfx/taverna.ogg',
  'sfx/teletrasporto.ogg',
  'sfx/tuono.ogg',
  'sfx/urlo-di-guerra.ogg',
  'sfx/veleno.ogg',
  'sfx/vento.ogg',
  'sfx/vittoria.ogg'
];

// I file vengono sempre scaricati freschi (senza la cache del browser):
// così un aggiornamento caricato su GitHub arriva subito sul tablet.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'dmc-fonts').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Prima prova la rete (al massimo 4 secondi), altrimenti usa la copia salvata: funziona anche senza internet
function fresh(req, key) {
  return caches.open(VERSION).then((c) => new Promise((resolve) => {
    let done = false;
    const fallback = () => c.match(key || req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? c.match('index.html') : null));
    const timer = setTimeout(() => { fallback().then((hit) => { if (hit && !done) { done = true; resolve(hit); } }); }, 4000);
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok && res.type === 'basic') c.put(key || req, res.clone());
      if (!done) { done = true; clearTimeout(timer); resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      fallback().then((hit) => { if (!done) { done = true; resolve(hit || Response.error()); } });
    });
  }));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Font di Google: copia salvata, aggiornata quando c'è rete
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open('dmc-fonts').then(async (c) => {
        const hit = await c.match(req);
        const net = fetch(req).then((res) => { c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // Solo i file dell'app (YouTube e altri siti passano direttamente)
  if (url.origin !== self.location.origin) return;
  e.respondWith(fresh(req, req.mode === 'navigate' ? 'index.html' : null));
});
