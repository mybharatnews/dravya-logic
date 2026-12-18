// DRAVY LOGIC — Service Worker (v2)
var CACHE_NAME = 'dravy-logic-v2';

var urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  // Games
  './sudoku.html',
  './minesweeper.html',
  './lightsout.html',
  './nonogram.html',
  './15puzzle.html',
  './2048.html',
  './memorymatrix.html',
  './memory.html',
  './grammar.html',
  './sentence.html',
  './quiz.html',
  './mistake.html',
  './chess.html',
  './ludo.html',
  './balloon.html',
  './reflex3d.html',
  './circuitbreaker.html',
  './mathmatrix.html',
  './wordsearch.html',
  './number-memory.html',
  './leaderboard.html',
  './profile.html',
  './progress.html',
  // નવી ગેમ્સ અને એક્શન
  './maze.html',
  './action-game.html',
  './voice-room.html',
  // સ્ક્રિપ્ટ્સ
  './avatar.js',
  './voice-bridge.js',
  './game-upgrade.js',
  './grammar.js',
  './grammar-data.js',
  './memory.js',
  './quiz-data.js',
  './three.min.js',
  // આઇકન
  './icon-192.png',
  './icon-512.png'
];

// Install — બધી ફાઇલો કેશ કરો
self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      console.log('📦 Caching files...');
      return cache.addAll(urlsToCache).catch(function(err){
        console.log('⚠️ Some files could not be cached:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate — જૂનું કેશ સાફ કરો
self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(
        keys.filter(function(key){ return key !== CACHE_NAME; })
          .map(function(key){ return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

// Fetch — પહેલા કેશ જુઓ, પછી નેટવર્ક
self.addEventListener('fetch', function(event){
  event.respondWith(
    caches.match(event.request).then(function(response){
      if(response) return response;
      return fetch(event.request).then(function(netResponse){
        if(netResponse && netResponse.status === 200){
          var responseClone = netResponse.clone();
          caches.open(CACHE_NAME).then(function(cache){
            cache.put(event.request, responseClone);
          });
        }
        return netResponse;
      }).catch(function(){
        return caches.match('./index.html');
      });
    })
  );
});
