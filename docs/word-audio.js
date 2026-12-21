// Each pack contains independent MP3s. Keep only compressed bytes between
// plays, and hand Web Audio a fresh slice (decodeAudioData detaches it).
(() => {
  'use strict';
  const packs = window.WORD_PACKS;
  if (!packs) return;
  const total = packs.reduce((sum, pack) => sum + pack.words.length, 0);
  const clips = new Map();
  const saved = new Set();
  let busy = false;
  let count = 0;

  function update() {
    const panel = document.getElementById('word-download');
    if (!panel) return;
    panel.querySelector('progress').value = count;
    const status = count === total ? 'Ready offline' : !navigator.onLine ? 'Paused offline'
      : busy ? 'Saving for offline play…' : 'Download incomplete';
    panel.querySelector('span').textContent = status + ' · ' + count + ' / ' + total + ' words';
    panel.querySelector('button').hidden = busy || count === total || !navigator.onLine;
  }

  async function readPack(cache, pack, local) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    let bytes;
    try {
      const response = local ? await cache.match(pack.file) :
        await fetch(pack.file, { cache: 'no-store', signal: controller.signal });
      if (!response?.ok) return;
      bytes = await response.arrayBuffer();
    } finally {
      clearTimeout(timeout);
    }
    if (bytes.byteLength !== pack.bytes) {
      if (local) await cache.delete(pack.file);
      return;
    }
    let offset = 0;
    for (const [word, size] of pack.words) {
      const start = offset;
      clips.set(word, () => bytes.slice(start, start + size));
      offset += size;
    }
    if (!local) {
      if (!cache) return;
      await cache.put(pack.file, new Response(bytes));
    }
    // Retire the previous download only after its replacement is safe offline.
    if (pack.file.endsWith('-v2.bin')) {
      await cache.delete(pack.file.replace('-v2.bin', '-v1.bin')).catch(() => {});
    }
    saved.add(pack.file);
    count += pack.words.length;
    update();
  }

  async function download() {
    if (busy || count === total) return;
    busy = true;
    update();
    try {
      let cache;
      try { cache = await caches.open('word-forge-vocabulary'); }
      catch { /* Private browsing may allow playback but deny storage. */ }
      // Restore every local pack first, even if a missing pack is slow to fetch.
      if (cache) {
        for (const pack of packs) {
          if (!saved.has(pack.file)) await readPack(cache, pack, true).catch(() => {});
        }
      }
      const pending = packs.filter(pack => !saved.has(pack.file));
      for (let i = 0; i < pending.length && navigator.onLine; i += 2) {
        await Promise.allSettled(pending.slice(i, i + 2).map(pack => readPack(cache, pack, false)));
        if (i + 2 < pending.length) await new Promise(resolve => setTimeout(resolve, 150));
      }
    } finally {
      busy = false;
      update();
    }
  }

  window.wordAudio = { total, get: word => clips.get(word), download, update };
  window.addEventListener('load', download);
  window.addEventListener('online', download);
  window.addEventListener('offline', update);
})();
