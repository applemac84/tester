/*
  WORDS COMING BACK: spaced review of words the player needed help with.
  A word joins when he uses a hint on it, a grown-up taps "Try again", or a grown-up
  marks it missed after a story. It comes back the next day, 3 days after that, then
  a week after that. Read or built without help each time, it counts as learned.
  Needing help again starts it over, and so does building it wrong twice in one go.
  A single wrong build doesn't count either way: the word is tried again the next day. game.js mixes up to 3 due words into a level.
  Saved in state.review: { word: { step, due: 'YYYY-MM-DD', done?: 'YYYY-MM-DD' } }.
*/
window.WordReview = (() => {
  'use strict';
  const GAPS = [1, 3, 7];     // days until each visit
  const SEED_MAX = 30;        // words taken from the older hint counts, 3 a day
  const wordOf = (w) => w.replace(/[-|]/g, '');
  const addDays = (day, n) => {
    const [y, m, d] = day.split('-').map(Number), t = new Date(y, m - 1, d + n);
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  };

  let raws, plain;
  function build() {
    const D = window.GAME_DATA;
    raws = new Map(); plain = new Set();
    for (const w of window.Everyday?.bank || []) raws.set(wordOf(w), w);
    const invented = new Set();
    for (const l of D.levels) {
      for (const w of [...l.forge, ...(l.chain || []), ...(l.chains || []).flat()]) if (!raws.has(wordOf(w))) raws.set(wordOf(w), w);
      for (const w of l.creatures) invented.add(wordOf(w));
    }
    for (const w of storyWords(D)) if (!raws.has(w) && !invented.has(w)) plain.add(w);
  }
  // Longer words from stories and sentences. Names and very short words are left out.
  function storyWords(D) {
    const seen = new Set(), names = new Set(), lower = new Set();
    const texts = D.stories.map((s) => s.text).concat(D.levels.flatMap((l) => l.signals.map((s) => s.text)),
      Object.values(window.PASSAGES || {}).flat().flatMap((p) => [p.t, p.q]), Object.values(window.MINI_STORIES || {}).flatMap((p) => [p.t, p.q]));
    for (const text of texts) {
      let start = true;
      for (const token of text.split(/\s+/)) {
        const bare = token.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
        const w = bare.toLowerCase();
        if (/^[a-z]+(n't|'ll|'re|'ve)?$/.test(w) && w.length > 3) {
          seen.add(w);
          if (/^[a-z]/.test(bare)) lower.add(w);
          else if (!start && !/^["“‘]/.test(token)) names.add(w);
        }
        start = /[.!?:]["”’)]*$/.test(token);
      }
    }
    return [...seen].filter((w) => lower.has(w) || !names.has(w));
  }
  const ready = () => { if (!raws) build(); };
  const known = (w, s) => { ready(); return raws.has(w) || plain.has(w) || !!s.custom?.[w]; };
  const rawOf = (w, s) => raws.get(w) || window.Everyday?.rawFor(s, w);
  const book = (s) => s.review || (s.review = {});

  // The first time, start from the words he has already needed help with.
  function seed(s, today) {
    if (s.review) return;
    const old = Object.entries(s.hints || {}).filter(([w, n]) => n >= 2 && known(w, s)).sort((a, b) => b[1] - a[1]).slice(0, SEED_MAX);
    s.review = {};
    old.forEach(([w], i) => { s.review[w] = { step: 0, due: addDays(today, Math.floor(i / 3)) }; });
  }
  function miss(s, word, today) {
    if (!known(word, s)) return;
    seed(s, today);
    book(s)[word] = { step: 0, due: addDays(today, GAPS[0]) };
  }
  // Got it without help. Only counts once the word is due.
  function pass(s, word, today) {
    const e = s.review?.[word];
    if (!e || e.done || e.due > today) return;
    e.step++;
    if (e.step >= GAPS.length) e.done = today;
    else e.due = addDays(today, GAPS[e.step]);
  }
  // One slip while building: not a clean visit, but not a fresh start either.
  function hold(s, word, today) {
    const e = s.review?.[word];
    if (e && !e.done && e.due <= today) e.due = addDays(today, 1);
  }
  function due(s, today, n) {
    ready();
    return Object.entries(s.review || {})
      .filter(([w, e]) => !e.done && e.due <= today && known(w, s))
      .sort((a, b) => a[1].due.localeCompare(b[1].due) || a[1].step - b[1].step)
      .slice(0, n)
      // The first visit is a build when the word has blocks; later visits are reading,
      // or spelling from memory for an everyday word or one a grown-up added.
      .map(([w, e]) => {
        const raw = rawOf(w, s);
        return { word: raw || w, plain: !raw, type: raw && e.step === 0 ? 'forge' : window.Everyday?.has(s, w) ? 'memory' : 'read' };
      });
  }
  function lists(s) {
    const all = Object.entries(s.review || {});
    return {
      practising: all.filter(([, e]) => !e.done).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([word, e]) => ({ word, step: e.step, due: e.due })),
      learned: all.filter(([, e]) => e.done).sort((a, b) => b[1].done.localeCompare(a[1].done)).map(([word]) => word)
    };
  }
  const learned = (s, word) => !!s.review?.[word]?.done;
  return { seed, miss, pass, hold, due, lists, learned, addDays, storyWords, visits: GAPS.length };
})();
