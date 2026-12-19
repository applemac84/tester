// Offline support. Bump VERSION whenever you edit any file (e.g. words.js)
// so the iPad downloads the new copy next time it is online.
const VERSION = 'word-forge-v19';
const FILES = [
  './',
  'index.html',
  'style.css',
  'game.js',
  'words.js',
  'audio/manifest.js',
  'audio/story-timings.js',
  'audio/word-index.js',
  'word-audio.js',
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
      Promise.all(keys.filter((k) => /^word-forge-v\d+$/.test(k) && k !== VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Word packs have their own resumable cache. Prefer installed audio for
// immediate playback. Keep checking online for changes to the app itself.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('.bin')) return;
  if (/\.(mp3|m4a)$/.test(url.pathname) && !event.request.headers.has('range')) {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone()).catch(() => {});
      return response;
    })());
    return;
  }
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
