// Offline support. Bump VERSION whenever you edit any file (e.g. words.js)
// so the iPad downloads the new copy next time it is online.
const VERSION = 'word-forge-v81';
const FILES = [
  './',
  'index.html', 'comic/panels.webp', 'comic/bangers.woff2',
  'style.css',
  'game.js', 'backup.js', 'firebase-config.js', 'firebase-client.js',
  'review.js', 'medals.js', 'place.js', 'storyscore.js', 'track.js', 'ministories.js', 'levelstory.js', 'soundsort.js', 'bosswords.js', 'everyday.js', 'adapt.js', 'passages.js', 'reading/worlds.js', 'reading/worlds.css',
  'reading/sky.webp', 'reading/race.webp', 'reading/dragon.webp',
  'reading/books0.webp', 'reading/books1.webp', 'reading/books2.webp',
  'play/play.css', 'play/play.js', 'play/sky.webp', 'play/space.webp', 'play/forge.webp', 'play/creatures.webp',
  'adventure/map.css', 'adventure/map.js', 'adventure/monsters.webp', 'adventure/rivet.webp',
  'adventure/sky-map.webp', 'adventure/space-map.webp', 'adventure/rail-map.webp',
  'chapter4.js', 'audio/chapter4-audio.js', 'adventure/depths-map.webp', 'adventure/depths-bosses.webp', 'adventure/sub.webp', 'play/depths.webp',
  'chapter5.js', 'audio/chapter5-audio.js', 'adventure/neon-map.webp', 'adventure/neon-bosses.webp', 'adventure/kart.webp', 'play/neon.webp',
  'chapter6.js', 'audio/chapter6-audio.js', 'adventure/wilds-map.webp', 'adventure/wilds-bosses.webp', 'adventure/jeep.webp', 'play/wilds.webp',
  'comics.js', 'comics.css', 'comics/issue1.js',
  'comics/1/1a.webp',
  'comics/1/1b.webp',
  'comics/1/2a.webp',
  'comics/1/2b.webp',
  'comics/1/3a.webp',
  'comics/1/3b.webp',
  'comics/1/4a.webp',
  'comics/1/4b.webp',
  'comics/1/5a.webp',
  'comics/1/5b.webp',
  'comics/1/6a.webp',
  'comics/1/6b.webp',
  'comics/1/7a.webp',
  'comics/1/7b.webp',
  'comics/1/8a.webp',
  'comics/1/8b.webp',
  'comics/1/9a.webp',
  'comics/1/9b.webp',
  'comics/1/10a.webp',
  'comics/1/cover.webp',
  'comics/1/map1.webp',
  'extras.js', 'extras.css', 'silly.js', 'dash.js', 'dash.css', 'action.js', 'action.css', 'arcade.js', 'arcade.css', 'giant.js', 'giant.css', 'giantrules.js', 'giantrules.css', 'giant/giants.webp', 'giant/issue.webp', 'giant/clues.webp', 'giant/covers.webp', 'audio/giant-audio.js', 'blocks.js', 'audio/blocks-audio.js', 'reading/books5.webp', 'sillystories.js', 'audio/silly-audio.js', 'reading/books6.webp', 'sky/arcade.svg', 'reads.js', 'reads.css', 'report.js', 'report.css', 'stories2.js', 'stories3.js', 'variety.js', 'questions.js', 'questions.css', 'audio/stories3-audio.js', 'audio/questions-audio.js', 'reading/books3.webp', 'facts.js', 'audio/facts-audio.js', 'reading/books4.webp',
  'action/run.webp', 'action/actors.webp', 'action/finish.svg', 'action/chomp.svg',
  'action/sky.webp', 'action/space.webp', 'action/forge.webp', 'action/depths.webp', 'action/neon.webp', 'action/wilds.webp',
  'sky/lobby.css', 'sky/hero.js', 'sky/nunito.woff2',
  'sky/back.webp', 'sky/logo.webp', 'sky/icons.webp',
  'words.js',
  'audio/manifest.js',
  'audio/story-timings.js',
  'audio/sentences.js',
  'audio/word-index.js',
  'audio/word-extras.js',
  'audio/tries-index.js',
  'word-audio.js',
  'house.js',
  'fortress/house.html',
  'vault/live.html',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-512.png'
];

importScripts('audio/manifest.js', 'audio/sentences.js', 'audio/chapter4-audio.js',
  'audio/chapter5-audio.js', 'audio/chapter6-audio.js',
  'audio/stories3-audio.js', 'audio/questions-audio.js', 'audio/facts-audio.js',
  'audio/blocks-audio.js', 'audio/giant-audio.js', 'audio/silly-audio.js', 'audio/comics-audio.js');
const AUDIO = Object.values(self.AUDIO_FILES).flat().concat(
  Object.values(self.SENTENCES).map(([file]) => file)
);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then(async (cache) => {
    // Install fresh copies even when the browser still has last release's HTML or JS.
    await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
    for (let i = 0; i < AUDIO.length; i += 6) {
      await Promise.allSettled(AUDIO.slice(i, i + 6).map(file => cache.add(file)));
    }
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
      // An in-flight fetch in an older tab may have reopened a retired cache.
      // Never mix pages or resources from different releases when offline.
      .catch(async () => {
        const cache = await caches.open(VERSION);
        const saved = await cache.match(event.request);
        if (saved) return saved;
        if (event.request.mode === 'navigate') return cache.match('index.html');
        return Response.error();
      })
  );
});
