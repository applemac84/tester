/*
  LEVEL BADGES: finish a level with two mistakes or fewer and keep a badge for it.
  Perfect (none) stands on the Adventure map beside the crown; the other two sit in
  the level's star strip. A mistake is a step that was not right first time: a wrong
  try, a hint or "Try again", counted once per step. Boss fights do not count.
  Saved in state.medals { levelId: fewest mistakes, 0-2 }.
*/
window.Medals = (() => {
  'use strict';
  const NAMES = ['Perfect', '1 mistake', '2 mistakes'];
  const points = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI * i / n - Math.PI / 2, r = i % 2 ? r2 : r1;
    return (50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1);
  }).join(' ');
  function svg(n) {
    if (n === 0) return '<svg class="medal m0" viewBox="0 0 100 100" aria-hidden="true">' +
      `<polygon points="${points(14, 49, 40)}" fill="#ff8a00"/><polygon points="${points(14, 45, 37)}" fill="#ffd21f"/>` +
      '<circle cx="50" cy="50" r="31" fill="#1c55e0"/><circle cx="50" cy="50" r="31" fill="none" stroke="#fff6bf" stroke-width="4"/>' +
      `<g transform="translate(0 1)"><polygon points="${points(5, 25, 11)}" fill="#fff" stroke="#8fe3ff" stroke-width="2" stroke-linejoin="round"/></g>` +
      '<path d="M27 36a28 28 0 0 1 22-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/></svg>';
    const [rim, face, dark] = n === 1 ? ['#8b9bb8', '#e6eefb', '#33446b'] : ['#9a4f1d', '#f0a35e', '#5a2708'];
    return `<svg class="medal m${n}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${rim}"/><circle cx="50" cy="50" r="37" fill="${face}"/>` +
      `<path d="M24 38a29 29 0 0 1 22-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>` +
      `<text x="50" y="69" text-anchor="middle" font-size="54" font-weight="900" font-family="inherit" fill="${dark}">${n}</text></svg>`;
  }
  const best = (s, id) => { const n = s.medals?.[id]; return n === 0 || n === 1 || n === 2 ? n : null; };
  // Keeps the best result. Returns what the end-of-level screen shows, or null.
  function finish(s, id, mistakes) {
    if (!Number.isInteger(mistakes)) return null;
    const before = best(s, id);
    if (mistakes > 2) {
      if (before !== null || mistakes > 5) return null;
      return { note: `${mistakes} mistakes. Get down to 2 for a badge!` };
    }
    const better = before === null || mistakes < before;
    if (better) (s.medals || (s.medals = {}))[id] = mistakes;
    return { n: mistakes, better, title: ['Perfect level!', 'Just 1 mistake!', 'Only 2 mistakes!'][mistakes],
      note: !better ? (mistakes === before ? '' : 'Your best: ' + NAMES[before]) : mistakes ? 'New badge! Can you get it perfect?' : 'It’s on your map now!' };
  }
  const perfect = (s, ids) => ids.filter((id) => best(s, id) === 0).length;
  return { svg, best, finish, perfect, name: (n) => NAMES[n] };
})();
