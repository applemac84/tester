// Offline support. Bump VERSION whenever you edit any file (e.g. words.js)
// so the iPad downloads the new copy next time it is online.
const VERSION = 'word-forge-v17';
const FILES = [
  './',
  'index.html',
  'style.css',
  'game.js',
  'words.js',
  'audio/manifest.js',
  'audio/story-timings.js',
  'house.js',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-512.png'
];

// Studio audio files listed in audio/manifest.js are saved for offline use too.
let AUDIO = [];
try { importScripts('audio/manifest.js'); AUDIO = [].concat(...Object.values(self.AUDIO_FILES || {})); } catch (e) {}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then(async (cache) => {
    await cache.addAll(FILES);
    await Promise.all(AUDIO.map((file) => cache.add(file).catch(() => {})));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network first (so edits show up when online), cache as fallback (offline).
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok && new URL(event.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((r) => r || caches.match('index.html')))
  );
});
