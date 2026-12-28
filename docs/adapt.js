/*
  ADAPTIVE DIFFICULTY: three quiet tiers for each spelling pattern, judged by sound as
  well as spelling ("ea" in team and "ea" in bread are separate skills).
    0  extra practice   easier words first, more of the same pattern, fewer spare blocks
    1  steady           the game as it was before this file
    2  stretch          longer words, trickier spare blocks, one short passage (passages.js)
  Evidence is the FIRST try at a word in a level: no hint, no "Try again", no wrong build.
  Five tries make a round. Three good rounds in a row move a pattern up; one rough round
  moves it down. When his last 40 tries in the whole game are at least 95% right, one
  perfect round is enough to move a pattern he is new to up to stretch.
  Boss fights are not evidence and never change. Blocks earned are the same at every tier.
  Words coming back (review.js) keep their place and their normal blocks at every tier.
  Saved in state.adapt: { skills: { id: { tier, now, rounds, words, slow? } }, last: '1101…' }.
*/
window.Adapt = (() => {
  'use strict';
  const ROUND = 5, ROUNDS_UP = 3, LAST = 40;
  const wordOf = (w) => w.replace(/[-|]/g, '');
  const chunksOf = (w) => w.split(/[-|]/);
  const set = (s) => new Set(s.split(' '));
  const has = (...c) => (w, chunks) => chunks.some((x) => c.includes(x));

  // Levels that teach more than one sound (or word part), split by what he has to know.
  // [suffix, label, which words]. A made-up word that fits none of them is not judged.
  const SPLIT = {
    o_e: [['u', 'u–e as in cube', has('u')], ['', 'o–e as in home', has('o')]],
    kn: [['wr', 'wr as in write', has('wr')], ['', 'kn as in knee', has('kn')]],
    ar: [['or', 'or as in fork', has('or')], ['', 'ar as in car', has('ar')]],
    soft: [['g', 'soft g as in gem', (w) => /g[eiy]/.test(w)], ['', 'soft c as in city', (w) => /c[eiy]/.test(w)]],
    ly: [['er', '-er as in faster', (w) => /er$/.test(w)], ['', '-ly as in slowly', (w) => /ly$/.test(w)]],
    y: [['ee', 'y as in happy', (w, c) => /y$/.test(w) && /[aeiou]/.test(w.slice(0, -1))], ['', 'y as in fly', (w) => /y$/.test(w)]],
    unre: [['re', 're- as in redo', has('re')], ['', 'un- as in unlock', has('un')]],
    ful: [['less', '-less as in hopeless', has('less')], ['', '-ful as in helpful', has('ful')]],
    silent: [['l', 'silent l as in walk', (w) => /l[km]/.test(w)], ['t', 'silent t as in castle', (w) => /st(le|en)/.test(w)], ['', 'silent b as in lamb', (w) => /mb$/.test(w)]],
    ou2: [['oo', 'ou as in soup', set('soup group you youth coupon toucan tourist')], ['', 'ou as in touch', set('touch young double trouble couple country cousin')]],
    dismis: [['mis', 'mis- as in mistake', has('mis')], ['', 'dis- as in dislike', has('dis')]],
    ment: [['ness', '-ness as in kindness', has('ness')], ['', '-ment as in payment', has('ment')]],
    sion: [['sh', '-sion as in mission', set('mission extension expansion session tension mansion')], ['', '-sion as in vision', set('vision television explosion collision division version invasion confusion occasion decision fusion')]],
    presub: [['sub', 'sub- as in subway', has('sub')], ['over', 'over- as in overcoat', has('over')], ['', 'pre- as in preheat', has('pre')]],
    ough: [['oh', 'ough as in though', set('though dough although')], ['oo', 'ough as in through', set('through')], ['', 'ough / augh as in thought', set('thought brought fought bought caught taught daughter naughty thoughtful sought thoughtless')]]
  };

  // Spare blocks that look or sound like the right one, for the stretch tier.
  const NEAR = {
    ai: ['ay', 'ea'], ay: ['ai', 'ey'], ee: ['ea', 'ie'], ea: ['ee', 'ai'], oa: ['ow', 'oe'], ow: ['ou', 'oa'], ou: ['ow', 'oo'],
    igh: ['ie', 'ey'], er: ['ir', 'ur'], ir: ['er', 'ur'], ur: ['er', 'ir'], ar: ['or', 'er'], or: ['ar', 'oar'], oo: ['ew', 'ue'],
    ew: ['oo', 'ue'], ue: ['ew', 'oo'], ui: ['ue', 'oo'], oi: ['oy'], oy: ['oi'], aw: ['au'], au: ['aw'], air: ['are', 'ear'],
    are: ['air', 'ear'], ear: ['air', 'are'], kn: ['n', 'gn'], wr: ['r', 'wh'], ch: ['sh', 'tch'], sh: ['ch', 's'], th: ['t', 'f'],
    ck: ['k', 'c'], tion: ['sion', 'shun'], sion: ['tion', 'shun'], ture: ['cher', 'tuer'], ph: ['f', 'p'], gh: ['f', 'ph'],
    le: ['el', 'al'], ful: ['full', 'fel'], less: ['les', 'lis'], ness: ['nes', 'nis'], ment: ['mint', 'mant'], ous: ['us', 'ose'],
    able: ['ible', 'abel'], ible: ['able', 'ibel'], ed: ['d', 't'], ing: ['in', 'ink'], ly: ['lee', 'le'], ough: ['augh', 'ouf'],
    augh: ['ough', 'auf'], dis: ['des', 'diz'], mis: ['mes', 'miss'], pre: ['per', 'pri'], sub: ['sup', 'sob'], un: ['an', 'on'],
    re: ['ri', 'ra'], a: ['e', 'u'], e: ['i', 'a'], i: ['e', 'y'], o: ['a', 'u'], u: ['o', 'oo'], y: ['ie', 'ey']
  };
  // Blocks that would spell a real word with the same sound: "night" is a fair answer to
  // the sound of "knight", so that block is never offered (Mirror Mile gives a clue instead).
  const SOUNDS_SAME = {
    knight: ['n'], knot: ['n'], knit: ['n'], write: ['r'], wrap: ['r'], wrote: ['r'], read: ['ee'], reed: ['ea'], beach: ['ee'],
    meat: ['ee'], meet: ['ea'], seam: ['ee'], see: ['ea'], sea: ['ee'], bee: ['e'], feet: ['ea'], high: ['i'], toad: ['oe'],
    flew: ['u', 'ue'], blew: ['ue'], blue: ['ew'], due: ['ew', 'o'], hair: ['are'], fair: ['are'], stair: ['are'], stare: ['air'], bare: ['ear'],
    bear: ['are'], hare: ['air'], pear: ['air', 'are'], pair: ['ear', 'are'], flare: ['air'], wear: ['are'], herd: ['ear'], turn: ['er'],
    haul: ['al'], through: ['ew'], two: ['o', 'oo'], too: ['o'], their: ['ere'], here: ['ear'], hear: ['ere'], bread: ['e'], pole: ['l'],
    wave: ['ai'], taught: ['au'], sunny: ['o'], cord: ['ed'], graph: ['f', 'ff'], photo: ['f']
  };
  const fair = (raw, tiles) => { const bad = SOUNDS_SAME[wordOf(raw)] || []; return tiles.filter((x) => !bad.includes(x)); };

  // ---- Which skill a word belongs to ----
  let home;
  function shows(chunks, level) {
    return [].concat(level.pattern || []).some((p) => {
      const m = /^([a-z])_e$/.exec(p);
      return m ? chunks.length > 1 && chunks[chunks.length - 1] === 'e' && chunks.includes(m[1]) : chunks.includes(p) || wordOf(chunks.join('')).includes(p);
    });
  }
  function build() {
    home = new Map();
    const matched = new Set();
    for (const level of window.GAME_DATA.levels) for (const raw of level.forge) {
      const w = wordOf(raw), hit = shows(chunksOf(raw), level);
      if (!home.has(w) || (hit && !matched.has(w))) home.set(w, { level, raw });
      if (hit) matched.add(w);
    }
  }
  function split(level, raw) {
    const parts = SPLIT[level.id];
    if (!parts) return level.id;
    const w = wordOf(raw), hit = parts.find(([, , test]) => test instanceof Set ? test.has(w) : test(w, chunksOf(raw)));
    return hit ? level.id + (hit[0] && '.' + hit[0]) : null;
  }
  function skillOf(raw, level) {
    if (!home) build();
    const h = home.get(wordOf(raw));
    return h ? split(h.level, h.raw) : level && shows(chunksOf(raw), level) ? split(level, raw) : null;
  }
  function label(id) {
    const [lv, part = ''] = id.split('.');
    if (SPLIT[lv]) return (SPLIT[lv].find((p) => p[0] === part) || [])[1] || id;
    const level = window.GAME_DATA.levels.find((l) => l.id === lv);
    if (!level) return id;
    if (![].concat(level.pattern).length) return 'words like ' + (level.id === 'homo' ? 'there and their' : wordOf(level.forge[0]));
    const name = level.label || [].concat(level.pattern).map((p) => p.replace('_', '–')).join(', ');
    return (name || level.title) + ' as in ' + wordOf(level.forge[0]);
  }

  // ---- Tiers ----
  const on = (s) => s.settings.adaptive !== false;
  const book = (s) => s.adapt || (s.adapt = { skills: {}, last: '' });
  const tier = (s, id) => on(s) ? s.adapt?.skills[id]?.tier ?? 1 : 1;
  const wordTier = (s, raw, level) => tier(s, skillOf(raw, level));
  // A level stretches when half its words do and none of its patterns needs practice.
  function levelTier(s, level) {
    const all = level.forge.map((w) => split(level, w)).filter(Boolean).map((id) => tier(s, id));
    if (all.includes(0)) return 0;
    return all.length && all.filter((t) => t === 2).length * 2 >= all.length ? 2 : 1;
  }
  // checked: the game itself saw the answer (built or picked), not a grown-up's tick
  function record(s, raw, level, right, checked) {
    const id = skillOf(raw, level);
    if (!id) return;
    const b = book(s), k = b.skills[id] || (b.skills[id] = { tier: 1, now: [0, 0, 0], rounds: [], words: [] });
    b.last = (b.last + (right ? 1 : 0)).slice(-LAST);
    k.now[0] += right ? 1 : 0; k.now[1]++; k.now[2] += checked ? 1 : 0;
    const w = wordOf(raw);
    if (!k.words.includes(w)) k.words = k.words.concat(w).slice(-15);
    if (k.now[1] < ROUND) return;
    const round = k.now;
    k.now = [0, 0, 0];
    k.rounds = k.rounds.concat([round]).slice(-ROUNDS_UP);
    const move = (to) => { k.tier = to; k.rounds = []; k.words = []; };
    if (round[0] <= ROUND - 2) { // two or more words of five needed help
      k.slow = true;
      return move(Math.max(0, k.tier - 1));
    }
    if (k.tier === 2) return;
    const sum = (i) => k.rounds.reduce((n, r) => n + r[i], 0);
    const proven = k.rounds.length === ROUNDS_UP && sum(0) >= ROUND * ROUNDS_UP - 1 && sum(2) >= 6 && k.words.length >= 6;
    const strong = !k.slow && k.tier === 1 && round[0] === ROUND && round[2] >= 2 && k.words.length >= 4 &&
      b.last.length === LAST && [...b.last].filter((x) => x === '1').length >= LAST * 0.95;
    if (proven || strong) move(k.tier + 1);
  }

  // ---- What the tiers change ----
  const size = (raw) => chunksOf(raw).length * 2 + wordOf(raw).length;
  // Reorders words within one group (fresh words stay ahead of recent ones in game.js).
  function order(s, level, list) {
    const t = levelTier(s, level);
    if (t === 1) return list;
    const weak = (w) => t === 0 && tier(s, split(level, w)) === 0 ? -100 : 0;
    // A little chance keeps two visits from being the same.
    return list.map((w) => [w, weak(w) + (t === 2 ? -1 : 1) * size(w) + Math.random() * 4]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
  }
  // Spare blocks for a word: usual = the level's own spares, already shuffled.
  function spares(raw, usual, t) {
    const target = chunksOf(raw), ok = (list) => fair(raw, [...new Set(list)]).filter((x) => !target.includes(x));
    if (t === 0) {
      const near = new Set(target.flatMap((c) => NEAR[c] || []));
      return ok(usual).sort((a, b) => near.has(a) - near.has(b)).slice(0, 2);
    }
    if (t !== 2) return ok(usual).slice(0, 3);
    // Longest patterns first: the "ai" in "train" matters more than the "n".
    const near = [...target].sort((a, b) => b.length - a.length).flatMap((c) => NEAR[c] || []);
    return ok(near.slice(0, 3).concat(usual, near)).slice(0, target.length > 7 ? 3 : 4);
  }
  function passage(level, lastQuestion) {
    const list = window.PASSAGES?.[level.id] || [];
    const fresh = list.filter((p) => p.q !== lastQuestion);
    return fresh[Math.floor(Math.random() * fresh.length)] || null;
  }
  function lists(s) {
    const out = [[], [], []];
    for (const [id, k] of Object.entries(s.adapt?.skills || {})) out[k.tier].push(label(id));
    return { practice: out[0], steady: out[1], stretch: out[2] };
  }
  return { record, tier, wordTier, levelTier, skillOf, label, order, spares, fair, passage, lists, on };
})();
