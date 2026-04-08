// ===========================
// SW.JS – Service Worker (PWA / Mode hors-ligne)
// ===========================

const CACHE_NAME = 'mario-clone-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/css/style.css',
  '/css/style-extra.css',
  '/js/utils.js',
  '/js/audio.js',
  '/js/particles.js',
  '/js/entities.js',
  '/js/level.js',
  '/js/game.js',
  '/js/ui.js',
  '/js/api.js',
  '/js/main.js',
  '/assets/sprites/mario_idle.png',
  'https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap',
];

// Installation : mise en cache des assets statiques
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS.filter(a => !a.startsWith('http')));
    })
  );
  self.skipWaiting();
});

// Activation : nettoyage des anciens caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch : cache-first pour assets, network-first pour API
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API PHP → network-first (pas de cache)
  if (url.pathname.startsWith('/php/')) {
    event.respondWith(
      fetch(event.request).catch(() =>
        new Response(JSON.stringify({ error: 'Hors-ligne – classement indisponible' }), {
          headers: { 'Content-Type': 'application/json' }
        })
      )
    );
    return;
  }

  // Assets statiques → cache-first
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request).then(response => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return response;
      });
    })
  );
});
