/*
  GIANT RULES: one special move per giant, so each fight plays differently (giant.js
  runs the fight; this file only asks the question). A giant's move fills one whole
  round and every third turn of the other rounds. The first time it comes up there is
  a short card, and that turn is free: no attack is charging.
    sky    Lightning tennis  tap the word you hear to bat the lightning back
    space  Three emperors    only one copy holds the word that fits the sentence
    rail   Armour plates     read four words, tap the two that match the plate
    depths Healing crystals  he heals a little until you build a short word
    neon   Scrambled blocks  swap two blocks to fix the word
    wilds  Meteor lanes      read the clue, jump to the safe word
  Every ask(c) ends in c.hit() or c.wrong(). Words stay still on plain panels; only the
  picture side (c.prop) moves. c.tell() gives the answer to the tests.
*/
(() => {
  const X = window.WordForgeExtras, WF = window.WordForge;
  if (!X || !WF) return;
  const { h } = WF;
  const uniq = (a) => [...new Set(a)];
  const size = (a) => '--len:' + Math.max(5, ...a.map((w) => w.length)); // longest word sets the letter size

  // ---------- sky ----------
  function tennis(c) {
    const { w, index } = c.next('hear');
    const ball = h('div', { class: 'gr-ball', 'aria-hidden': 'true' }, '⚡');
    c.prop.append(ball);
    c.onCharge = (n) => { ball.style.setProperty('--n', n.toFixed(3)); };
    const options = c.shuffle([w, ...X.actionWords(index).decoys(w, 2)]);
    c.tell(w);
    c.area.append(c.row(c.speaker(w), 'Bat it back!'),
      h('div', { class: 'gr-lanes', style: size(options) }, options.map((o) => c.choice(o, o === w, {
        onRight: () => ball.classList.add('back'), onWrong: () => WF.say(w) }))));
    WF.say(w);
  }

  // ---------- space ----------
  function copies(c) {
    const q = c.next('gap'), [before, after] = q.text.split('___');
    const gap = h('span', { class: 'giant-gap' }, '\u00a0');
    c.tell(q.options[0]);
    c.area.append(h('div', { class: 'giant-sentence' }, before, gap, after),
      h('div', { class: 'gr-lanes gr-copies', style: size(q.options) }, c.shuffle(q.options).map((o) => {
        const b = c.choice(o, o === q.options[0], { onRight: () => { gap.textContent = o; WF.say(o); } });
        b.prepend(c.pic());
        return b;
      })));
  }

  // ---------- rail ----------
  // Plates this chapter can use: the letters a word must have, or three parts.
  function plates(levels) {
    const all = levels.flatMap((l) => l.forge), word = (r) => r.replace(/[-|]/g, '');
    const out = [];
    for (const lv of levels) {
      for (const p of [].concat(lv.pattern || []).filter((x) => x && !x.includes('_'))) {
        const yes = uniq(all.filter((r) => r.split(/[-|]/).includes(p)).map(word)), no = uniq(all.map(word).filter((w) => !w.includes(p)));
        if (yes.length >= 3 && no.length >= 6) out.push({ label: p, how: 'Tap 2 words with', yes, no });
      }
    }
    const parts = (n) => uniq(all.filter((r) => r.split('|').length === n).map(word));
    if (parts(3).length >= 3) out.push({ label: '3 parts', how: 'Tap 2 words with', yes: parts(3), no: parts(1) });
    return out;
  }
  function armour(c) {
    c.plates ||= c.shuffle(plates(c.levels));
    const p = c.plates[c.turn % c.plates.length];
    const yes = c.shuffle(p.yes).slice(0, 2);
    const plate = h('div', { class: 'gr-plate', 'aria-hidden': 'true' }, p.label);
    c.prop.append(plate);
    let found = 0;
    c.tell(yes);
    c.area.append(h('div', { class: 'prompt' }, p.how + ' ', h('b', { class: 'gr-key' }, p.label)),
      h('div', { class: 'giant-targets' }, c.shuffle(yes.concat(c.shuffle(p.no).slice(0, 2))).map((o) => c.choice(o, yes.includes(o), {
        hold: () => found < 2, onRight: () => { found++; plate.classList.add(found > 1 ? 'off' : 'crack'); WF.say(o); } }))));
  }

  // ---------- depths ----------
  function crystals(c) {
    const word = (r) => r.replace(/[-|]/g, '');
    c.short ||= c.shuffle(c.levels.flatMap((lv) => lv.forge.filter((r) => word(r).length <= 6 && r.split(/[-|]/).length >= 2 && r.split(/[-|]/).length <= 4).map((raw) => ({ raw, lv }))));
    if (!c.gems) c.gems = 3;
    const row = h('div', { class: 'gr-gems', 'aria-hidden': 'true' }, [0, 1, 2].map((i) => h('i', { class: i < c.gems ? '' : 'gone' }, '💎')));
    c.prop.append(row);
    let healed = 0;
    c.onCharge = (n) => { // at most 8 health a turn, and only while he waits
      const due = Math.floor(n * 8);
      if (due > healed) { c.heal(due - healed); healed = due; }
    };
    c.build(c.short[c.turn % c.short.length], 'Build it to smash a crystal!', () => { c.gems--; row.children[c.gems].classList.add('pop'); });
  }

  // ---------- neon ----------
  function scramble(c) {
    c.mixed ||= c.shuffle(c.levels.flatMap((lv) => lv.forge).filter((r) => { const b = r.split(/[-|]/); return b.length >= 3 && b.length <= 5 && uniq(b).length === b.length; }));
    const target = c.mixed[c.turn % c.mixed.length].split(/[-|]/), word = target.join('');
    const now = target.slice(), i = Math.floor(Math.random() * now.length), j = (i + 1 + Math.floor(Math.random() * (now.length - 1))) % now.length;
    [now[i], now[j]] = [now[j], now[i]];
    c.stretch(Math.max(1, target.length / 4));
    let held = null, missed = 0;
    c.tell(target);
    const pool = h('div', { class: 'pool gr-mix' }, now.map((_, k) => h('button', { class: 'tile', onclick: () => tap(k) })));
    const draw = () => now.forEach((b, k) => {
      const t = pool.children[k]; t.textContent = b;
      t.classList.toggle('held', held === k); t.classList.toggle('glow', missed >= 2 && b !== target[k]);
    });
    function tap(k) {
      if (!c.open()) return;
      if (held === null) { held = k; WF.beep('pop'); return draw(); }
      if (held === k) { held = null; return draw(); }
      const before = now.filter((b, n) => b === target[n]).length;
      [now[held], now[k]] = [now[k], now[held]]; held = null;
      const right = now.filter((b, n) => b === target[n]).length;
      if (right === now.length) { draw(); pool.classList.add('fixed'); return c.hit(); }
      if (right <= before) { missed++; c.wrong(); WF.say(word); } else WF.beep('pop');
      draw();
    }
    draw();
    c.area.append(c.row(c.speaker(word), 'Swap 2 blocks to fix it!'), pool);
    WF.say(word);
  }

  // ---------- wilds ----------
  const CLUES = [
    ['It has stripes and sharp teeth.', 'tiger', 'robot', 'paper'], ['This person flies a plane.', 'pilot', 'tiger', 'sailor'],
    ['You can sing it or dance to it.', 'music', 'bacon', 'mirror'], ['You write or draw on it.', 'paper', 'music', 'tiger'],
    ['Making no sound at all.', 'silent', 'famous', 'jealous'], ['You eat it with eggs.', 'bacon', 'robot', 'motor'],
    ['A machine that can walk and talk.', 'robot', 'bacon', 'paper'], ['You see this person when you are sick.', 'doctor', 'sailor', 'tractor'],
    ['This person works on a ship.', 'sailor', 'doctor', 'mirror'], ['This person plays a part in a movie.', 'actor', 'tractor', 'motor'],
    ['A farmer drives it in a field.', 'tractor', 'actor', 'doctor'], ['Look in it to see your own face.', 'mirror', 'motor', 'visitor'],
    ['Someone who comes to your house.', 'visitor', 'mirror', 'tractor'], ['Use it to call a friend.', 'telephone', 'telescope', 'paragraph'],
    ['Use it to look at the moon.', 'telescope', 'telephone', 'autograph'], ['You watch shows on it.', 'television', 'telescope', 'paragraph'],
    ['A star signs their name for you.', 'autograph', 'photograph', 'telephone'], ['You take it with a camera.', 'photograph', 'autograph', 'paragraph'],
    ['A train that runs under the city.', 'subway', 'submarine', 'preheat'], ['A ship that goes deep under the sea.', 'submarine', 'subway', 'television'],
    ['Very, very big.', 'enormous', 'nervous', 'jealous'], ['Not safe at all.', 'dangerous', 'famous', 'joyous'],
    ['Everyone knows who you are.', 'famous', 'curious', 'nervous'], ['How you feel before a big test.', 'nervous', 'enormous', 'famous'],
    ['You want to find out more.', 'curious', 'dangerous', 'enormous'], ['You want what your friend has.', 'jealous', 'joyous', 'dangerous'],
    ['It keeps your milk cold.', 'refrigerator', 'hippopotamus', 'vocabulary'], ['A huge animal that loves mud.', 'hippopotamus', 'refrigerator', 'auditorium'],
    ['All the words that you know.', 'vocabulary', 'auditorium', 'hippopotamus'], ['You use it to make up a story.', 'imagination', 'refrigerator', 'auditorium'],
    ['A big room where people watch a show.', 'auditorium', 'imagination', 'hippopotamus'], ['You paid for it at the store.', 'bought', 'caught', 'taught'],
    ['You got the ball before it fell.', 'caught', 'bought', 'taught'], ['What a good teacher did.', 'taught', 'caught', 'bought'],
    ['Bread, before you bake it.', 'dough', 'though', 'thought'], ['Not being good.', 'naughty', 'daughter', 'thoughtful'],
    ['A girl, to her mom and dad.', 'daughter', 'naughty', 'doctor'], ['Get the oven hot first.', 'preheat', 'prepay', 'subway'],
    ['Give the money first.', 'prepay', 'preheat', 'submarine'], ['How you carry a full glass.', 'carefully', 'joyfully', 'thankfully']
  ];
  function lanes(c) {
    c.clues ||= c.shuffle(CLUES);
    const [clue, ...words] = c.clues[c.turn % c.clues.length];
    const rocks = h('div', { class: 'gr-rocks', 'aria-hidden': 'true' }, h('i', null, '☄️'), h('i', null, '☄️'));
    c.prop.append(rocks);
    c.onCharge = (n) => { rocks.style.setProperty('--n', n.toFixed(3)); };
    c.tell(words[0]);
    c.area.append(h('div', { class: 'giant-sentence gr-clue' }, clue), h('div', { class: 'prompt' }, 'Which word is safe?'),
      h('div', { class: 'gr-lanes', style: size(words) }, c.shuffle(words).map((o) => c.choice(o, o === words[0], {
        onRight: () => { rocks.classList.add('back'); WF.say(o); } }))));
  }

  // round: the round this move fills (0 to 2). charge: seconds before an attack.
  X.giantRules = {
    sky: { round: 1, name: 'Lightning tennis!', how: 'Tap the word you hear to bat it back.', charge: 7, ask: tennis },
    space: { round: 2, name: 'Three emperors!', how: 'Only one holds the word that fits.', charge: 16, ask: copies },
    rail: { round: 1, name: 'Armour plates!', how: 'Tap the two words that match the plate.', charge: 13, ask: armour },
    depths: { round: 1, name: 'Healing crystals!', how: 'Build short words to smash them.', charge: 11, ask: crystals },
    neon: { round: 1, name: 'Scrambled blocks!', how: 'Swap two blocks to fix the word.', charge: 13, ask: scramble },
    wilds: { round: 1, name: 'Meteor lanes!', how: 'Read the clue. Jump to the safe word.', charge: 14, ask: lanes }
  };
  X.giantClues = CLUES;     // for tests
  X.giantPlates = plates;
})();
