// ================= DRAVY LOGIC — AUTO-UPDATING SERVICE WORKER =================
const CACHE_NAME = 'dravy-logic-v' + Date.now(); // દર વખતે નવું નામ બનશે
const ASSETS_TO_CACHE = [
  'index.html',
  'action-game.html',
  'maze.html',
  'sudoku.html',
  'chess.html',
  '2048.html',
  'manifest.json',
  'avatar.js',
  'mobile-fit.js',
  'gamepad-support.js',
  'game-upgrade.js',
  'voice-bridge.js',
  'my-avatar.png',
  'icon-192.png',
  'icon-512.png'
];

// 1. ઇન્સ્ટોલ થાય ત્યારે નવી ફાઇલો કેશ કરો
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('Some assets failed to cache:', err);
      });
    }).then(() => self.skipWaiting()) // તરત જ નવો SW એક્ટિવ કરો
  );
});

// 2. જૂનો કેશ સાફ કરો
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    }).then(() => self.clients.claim()) // બધા ટૅબ પર તરત લાગુ કરો
  );
});

// 3. ફેચ વખતે Network-First સ્ટ્રેટેજી (હંમેશા નવી ફાઇલ લોડ કરે)
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // નવો રિસ્પોન્સ મળે તો કેશમાં અપડેટ કરો
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // ઇન્ટરનેટ ન હોય તો કેશમાંથી આપો
        return caches.match(event.request);
      })
  );
});

// 4. પેજમાંથી મેસેજ આવે તો તરત અપડેટ કરો
self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
