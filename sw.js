// ================= DRAVY LOGIC — OFFLINE-FIRST SERVICE WORKER (v2) =================
const CACHE_VERSION = 'v2';
const CACHE_NAME = 'dravy-logic-' + CACHE_VERSION;

// તમારી બધી લોકલ ફાઇલો
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './15puzzle.html',
  './2048.html',
  './action-game.html',
  './balloon.html',
  './chess.html',
  './grammar.html',
  './leaderboard.html',
  './ludo.html',
  './maze.html',
  './memorymatrix.html',
  './minesweeper.html',
  './mistake.html',
  './nonogram.html',
  './number-memory.html',
  './privacy.html',
  './profile.html',
  './progress.html',
  './quiz.html',
  './reflex3d.html',
  './sentence.html',
  './sudoku.html',
  './voice-room.html',
  './manifest.json',
  './avatar.js',
  './dravy-profile.js',
  './game-upgrade.js',
  './gamepad-support.js',
  './grammar-data.js',
  './grammar.js',
  './memory.js',
  './mobile-fit.js',
  './pwa-install.js',
  './quiz-data.js',
  './three.min.js',
  './voice-bridge.js',
  './icon-192.png',
  './icon-512.png',
  './my-avatar.png',
  './make-icons.html'
];

// CDN ફાઇલો (ઓફલાઇન માટે જરૂરી)
const CDN_ASSETS = [
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-solid-900.woff2',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/webfonts/fa-regular-400.woff2',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Orbitron:wght@600;800;900&display=swap'
];

// 1. ઇન્સ્ટોલ — બધું કેશ કરો (એક ન મળે તો બાકીનું ચાલુ)
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      const localPromises = ASSETS_TO_CACHE.map(url =>
        fetch(url)
          .then(res => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              return cache.put(url, res);
            }
          })
          .catch(() => console.warn('Skipped local:', url))
      );
      const cdnPromises = CDN_ASSETS.map(url =>
        fetch(new Request(url, { mode: 'no-cors' }))
          .then(res => cache.put(url, res))
          .catch(() => console.warn('Skipped CDN:', url))
      );
      return Promise.all([...localPromises, ...cdnPromises]);
    }).then(() => self.skipWaiting())
  );
});

// 2. એક્ટિવેટ — જૂનો કેશ ડિલીટ કરો
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 3. ફેચ — Cache First (ઓફલાઇન માટે), પછી Network
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) {
        // કેશમાં મળ્યું — સાથે નેટવર્કમાંથી અપડેટ કરવાનો પ્રયાસ કરો (stale-while-revalidate)
        fetch(event.request).then(res => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, res.clone()));
          }
        }).catch(() => {});
        return cached;
      }

      // કેશમાં નથી — નેટવર્કમાંથી લાવો
      return fetch(event.request).then(res => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => {
        // ઓફલાઇન અને કેશમાં નથી — index.html પર પાછા
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});

// 4. મેસેજ — તરત અપડેટ
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
