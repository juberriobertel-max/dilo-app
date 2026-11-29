const CACHE_NAME = 'dilo-cache-v9';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './config.js',
  './manifest.json',
  './assets/icon.svg',
  './assets/sprites/dilo-sprites.svg',
  './assets/sprites/dilo-sprites.json',
  './privacy.html',
  './terms.html',
  './data/en-lessons.js',
  './data/en-stories.js',
  './data/en-speaking.js',
  './data/en-bridge.js',
  './data/extra-langs.js',
  './data/features-data.js',
  './js/storage.js',
  './js/sprite-atlas.js',
  './js/art.js',
  './js/audio.js',
  './js/soundscape.js',
  './js/pronunciation.js',
  './js/progression.js',
  './js/leagues.js',
  './js/analytics.js',
  './js/reminders.js',
  './js/features-audio.js',
  './js/features-games.js',
  './js/features-community.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Nunca cachear APIs, Supabase ni orígenes externos
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) {
    return;
  }

  event.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      }
      return res;
    }).catch(() =>
      caches.match(req).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504 });
      })
    )
  );
});
