/* Service worker: rende l'app disponibile anche senza internet */
const VERSION = 'dmc-v2.1.0';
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
  'js/views/png.js',
  'js/views/combat.js',
  'js/views/music.js',
  'js/views/settings.js',
  'js/main.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'dmc-fonts').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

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

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('index.html')));
    return;
  }
  // Risponde subito con la copia salvata e intanto scarica l'eventuale versione nuova
  e.respondWith(
    caches.open(VERSION).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })
  );
});
