/*
  WHICH WORDS A BOSS USES. A boss tests the level just finished: about 60% of its words
  come from that level, 25% from the levels just before it in the chapter and 15% from
  older ones, starting with words he has needed help with. More in README.md.
*/
window.BossWords = (() => {
  'use strict';
  const SHARE = { own: 0.6, near: 0.25, old: 0.15 };
  const CHAPTERS = [0, 8, 15, 23, 31, 39];
  const plain = (raw) => raw.replace(/[-|]/g, '');
  const blocks = (raw) => raw.split(/[-|]/).length;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // The three groups for a level, with no word in two of them.
  function groups(levels, index, helped = () => false) {
    const start = CHAPTERS.filter((c) => c <= index).pop();
    const from = Math.max(0, Math.min(start, index - 3)); // a chapter's first levels borrow from the one before
    const seen = new Set();
    const take = (list) => shuffle(list.filter((raw) => { const w = plain(raw); if (seen.has(w)) return false; seen.add(w); return true; }));
    const forge = (a, b) => levels.slice(a, b).filter((l) => !l.locked).flatMap((l) => l.forge);
    const own = take(levels[index].forge), near = take(forge(from, index)), old = take(forge(0, from));
    return { own, near, old: old.filter((r) => helped(plain(r))).concat(old.filter((r) => !helped(plain(r)))) };
  }
  // A long enough list for any fight, starting with the level's own words.
  function queue(levels, index, helped, length = 60) {
    const g = groups(levels, index, helped), names = Object.keys(SHARE).filter((k) => g[k].length);
    const all = names.reduce((n, k) => n + SHARE[k], 0), used = { own: 0, near: 0, old: 0 }, out = [];
    for (let i = 1; i <= length; i++) {
      // The group furthest behind its share goes next.
      const k = names.reduce((a, b) => (SHARE[b] / all * i - used[b] > SHARE[a] / all * i - used[a] ? b : a));
      if (used[k] && used[k] % g[k].length === 0) { // used them all: mix again, no word twice in a row
        const last = out[out.length - 1];
        g[k] = shuffle(g[k]);
        if (g[k].length > 1 && g[k][0] === last) g[k].push(g[k].shift());
      }
      out.push(g[k][used[k]++ % g[k].length]);
    }
    return out;
  }
  // Longer words get more time: the timer was made for words of about four blocks.
  function pace(list) {
    const first = list.slice(0, 10);
    return Math.max(1, Math.min(2, first.reduce((n, raw) => n + blocks(raw), 0) / first.length / 4));
  }
  // A giant's building round climbs to the chapter's longest words.
  function climb(words, count) {
    const mixed = shuffle(words), long = shuffle(mixed.slice().sort((a, b) => blocks(b.raw) - blocks(a.raw)).slice(0, Math.max(4, Math.ceil(words.length / 10)))).slice(0, 2);
    const round = mixed.filter((w) => !long.includes(w)).slice(0, Math.max(0, count - 2)).sort((a, b) => blocks(a.raw) - blocks(b.raw)).concat(long);
    return round.concat(mixed.filter((w) => !round.includes(w)));
  }
  return { groups, queue, pace, climb, blocks };
})();
