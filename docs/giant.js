/*
  GIANT BOSSES: one per chapter, awake once every boss in that chapter is beaten.
  Asked for by the player: much bigger, a lot more health, a longer and more epic
  fight, but only a little harder. So it is a long battle, not a race:
    - three phases: build words, hit the word you hear, finish the sentences
    - 900 health (a normal boss has 100-130): about 30 right answers, 4-5 minutes
    - no countdown clock. The giant slowly charges an attack; a right answer hits it
      and stops the charge. A finished charge costs one of five hearts.
    - three right in a row powers up the next hit (double damage)
    - each giant has one special move that fills a round and comes back every third
      turn (giantrules.js). Only The Abyss King heals, and only a little.
    - out of hearts = Rivet is repaired and carries on from the same
      health, with a slower charge each time (none at all after three repairs).
    - leaving saves the health and the phase
  First win: a Gold Chest and 50 blocks. Later wins, once a day: a Wood Chest.
  Art: giant/giants.webp (3 x 2 sheet, chapter order). Voices: audio/giant-audio.js.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plain = (w) => w.replace(/[-|]/g, '');
  const chunks = (w) => w.split(/[-|]/);
  const HP = 900, HEARTS = 5, HIT = 20;
  const PHASES = [
    { name: 'Break the armour!', how: 'Build the word', until: 600, charge: 13, hit: HIT },
    { name: 'Hit the weak spot!', how: 'Tap the word you hear', until: 300, charge: 7, hit: HIT },
    { name: 'Finish it!', how: 'Fill the gap', until: 0, charge: 16, hit: HIT * 2 }
  ];
  const GIANTS = [
    { id: 'sky', name: 'Skybreaker', start: 0, size: 8 },
    { id: 'space', name: 'Void Emperor', start: 8, size: 7 },
    { id: 'rail', name: 'Titan Anvil', start: 15, size: 8 },
    { id: 'depths', name: 'The Abyss King', start: 23, size: 8 },
    { id: 'neon', name: 'Overdrive X', start: 31, size: 8 },
    { id: 'wilds', name: 'Extinction Rex', start: 39, size: 8 }
  ];
  const last = (g) => g.start + g.size - 1;
  const crowns = (g) => WF.levels.slice(g.start, g.start + g.size).filter((l) => S().bossWins[l.id]).length;
  const awake = (g) => crowns(g) === g.size;
  const saved = (g) => (S().giants || {})[g.id] || {};
  const put = (g, data) => { S().giants = { ...(S().giants || {}), [g.id]: { ...saved(g), ...data } }; WF.save(); };
  const pic = (g, cls = '') => { const i = GIANTS.indexOf(g); return h('div', { class: 'giant-pic ' + cls, 'aria-hidden': 'true', style: `background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 100}%` }); };
  const line = (key) => WF.sayLine('giant.' + key);
  const theme = (g, screen) => window.ChapterPlay?.theme(app, last(g), screen);

  // ---------- the way in ----------
  const issues = [
    ['A string in the sky!', 'Cut me loose!', '#e74822'],
    ['A planet goes missing!', 'Save the next one!', '#1565cf'],
    ['A hammer hits the rails!', 'Duck, Rivet!', '#9236c9'],
    ['A fin! And a starfish?', 'Look out below!', '#007d91'],
    ['Toilet paper on the track!', 'Follow that roll!', '#ce218a'],
    ['One huge footprint!', 'Tiny gloves?!', '#34821b']
  ];
  const tint = g => '--burst:' + issues[GIANTS.indexOf(g)][2];
  const sheet = i => 'background-position:' + i % 3 * 50 + '% ' + Math.floor(i / 3) * 100 + '%';
  const earned = g => saved(g).villainCard === true;
  function album() {
    const dialog = h('dialog', { class: 'villain-album', 'aria-label': 'Giant cards' });
    const close = h('button', { onclick: () => dialog.close() }, 'Done');
    const grid = h('div', { class: 'villain-grid' }, GIANTS.map((g,i) => {
      const card = h('button', { class: earned(g) ? 'collected' : 'locked',
        'aria-label': g.name + (earned(g) ? ' · collected' : ' · locked'), style: sheet(i) },
        h('span', null, earned(g) ? '★' : '🔒'));
      card.onclick = () => {
        if (!earned(g)) { tip.textContent = 'Beat ' + g.name + ' to earn this cover.'; return; }
        card.classList.toggle('zoomed');
        tip.textContent = card.classList.contains('zoomed') ? 'Tap the cover to go back.' : hint;
      };
      return card;
    }));
    const hint = 'Win a new fight to collect each cover.';
    const tip = h('p', null, hint);
    dialog.append(h('header', null, 'Giant cards · ' + GIANTS.filter(earned).length + '/6', close), grid, tip);
    document.body.append(dialog);
    dialog.onclose = () => dialog.remove();
    dialog.showModal();
  }
  function panel(index, caption, kind) {
    return h('div', { class: 'issue-panel ' + kind },
      h('div', { class: 'issue-art', 'aria-hidden': 'true',
        style: kind === 'clue' || kind === 'reveal' ? sheet(index) : 'background-position:' + [1,50,99][index % 3] + '% ' + [1,50,99][Math.floor(index / 3)] + '%' }),
      h('b', null, caption));
  }
  function intro(g) {
    WF.clear();
    theme(g, 'event');
    const s = saved(g), going = s.hp > 0;
    const i = GIANTS.indexOf(g), [clue, call] = issues[i];
    const go = h('button', { class: 'btn giant-go', onclick: () => fight(g) }, going ? 'Keep fighting!' : 'Fight!');
    const skip = h('button', { class: 'issue-skip', onclick: () => {
      const focus = document.activeElement === skip;
      finish();
      if (focus) go.focus();
    } }, 'Skip intro »');
    const page = h('div', { class: 'giant-intro issue', style: tint(g) },
      h('header', null, h('b', null, 'Rivet vs. the Giants'), h('span', null, 'Issue #0' + (i + 1)), h('button', {class:'album-link', onclick:album}, 'Cards'), skip),
      h('div', { class: 'issue-panels' }, panel(i, clue, 'clue'), panel(7, call, 'call'), panel(i, g.name, 'reveal')),
      h('div', { class: 'giant-card' },
        h('div', null, h('div', { class: 'giant-facts' },
          h('span', null, '❤️ ' + (going ? s.hp + ' left of ' : '') + HP), h('span', null, '3 rounds'), h('span', null, 'No countdown')),
          h('p', null, X.giantRules?.[g.id] ? h('b', null, 'Special move: ' + X.giantRules[g.id].name + ' ') : '', 'Get 3 right in a row to power up your next hit!')),
        h('div', { class: 'giant-actions' }, go,
          h('button', { class: 'btn secondary', onclick: () => WF.showAdventure({ focus: last(g) }) }, 'Not yet'))));
    app.appendChild(page);
    function finish() {
      if (!page.isConnected || page.classList.contains('ready')) return;
      page.classList.add('ready');
      skip.hidden = true;
    }
    // No battle clock runs on this page. A resume opens directly on the complete spread.
    if (going || matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else {
      page.classList.add('opening');
      setTimeout(finish, 3600);
    }
    WF.sfx([60, 52, 44, 38], 0.22, 'sawtooth', 0.12, 0.5);
    if (!going) line('villain.' + g.id);
  }

  // ---------- the fight ----------
  function fight(g) {
    const levels = WF.levels.slice(g.start, g.start + g.size);
    const all = levels.flatMap((lv) => lv.forge.map((raw) => ({ raw, lv })));
    const hears = shuffle(levels.flatMap((lv, i) => [...new Set(lv.forge.map(plain))].map((w) => ({ w, index: g.start + i }))));
    const gaps = shuffle(levels.flatMap((lv) => lv.signals));
    const s0 = saved(g);
    let hp = s0.hp > 0 ? s0.hp : HP, secs = s0.hp > 0 ? s0.secs || 0 : 0, repairs = s0.hp > 0 ? s0.repairs || 0 : 0;
    let hearts = HEARTS, combo = 0, charge = 0, busy = true, over = false, n = 0, misses = 0;
    let phase = PHASES.findIndex((p) => hp > p.until);
    // His special move (giantrules.js), and how many turns this round has had
    const rule = X.giantRules?.[g.id];
    let taught = false, free = false, turn = 0, limit = PHASES[0].charge;
    // The building round climbs to the chapter's longest words (bosswords.js); every 4th hit counts double.
    const words = window.BossWords?.climb(all, Math.ceil((hp - PHASES[0].until) / (HIT * 1.25) * (rule ? 2 / 3 : 1))) || shuffle(all);
    let stretch = 1; // a long word gives him longer before the next attack

    WF.clear();
    theme(g, 'boss');
    const hpFill = h('div', { class: 'giant-hp-fill' }), hpText = h('b', null);
    const chargeFill = h('div', { class: 'giant-charge-fill' });
    const heartEl = h('div', { class: 'giant-hearts' }), comboEl = h('div', { class: 'giant-combo' });
    const body = pic(g), fx = h('div', { class: 'giant-fx' });
    const area = h('div', { class: 'giant-area boss-area' }), prop = h('div', { class: 'giant-prop' });
    const chargeText = h('span', null, 'ATTACK');
    const screen = h('div', { class: 'giant-screen boss-screen foe-' + g.id, style: tint(g) },
      h('div', { class: 'giant-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: leave }, '🏠'),
        h('div', { class: 'giant-hp' }, hpFill, h('i'), h('i'), h('span', null, g.name), hpText)),
      h('div', { class: 'giant-stage' }, h('b', {class:'issue-round'}), h('div', { class: 'giant-body' }, body), prop, fx,
        h('div', { class: 'giant-charge' }, chargeFill, chargeText)),
      h('div', { class: 'giant-side' }, h('div', { class: 'giant-mid' }, heartEl, comboEl), area));
    app.appendChild(screen);
    window.ChapterPlay?.bar(app);

    const alive = () => !over && screen.isConnected;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const store = () => put(g, { hp, secs: Math.round(secs), repairs });
    function draw() {
      hpFill.style.width = (hp / HP * 100) + '%';
      hpText.textContent = '❤️ ' + hp;
      heartEl.textContent = '❤️'.repeat(hearts) + '🖤'.repeat(HEARTS - hearts);
      heartEl.setAttribute('aria-label', hearts + ' hearts');
      comboEl.textContent = combo >= 3 ? '⚡ POWER STRIKE READY!' : combo ? '⚡'.repeat(combo) + '·'.repeat(3 - combo) : '';
      comboEl.classList.toggle('ready', combo >= 3);
      screen.dataset.phase = phase + 1;
      screen.querySelector('.issue-round').textContent = 'Round ' + (phase + 1) + ' / 3';
    }
    function pop(text, cls) {
      const el = h('div', { class: 'giant-pop ' + cls, style: `left:${30 + Math.random() * 40}%;top:${25 + Math.random() * 25}%` }, text);
      fx.appendChild(el); setTimeout(() => el.remove(), 1000);
    }
    const bump = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    function leave() { if (over) return; over = true; clearInterval(clock); store(); WF.showHome(); }

    // The charge runs only while a question is waiting for an answer
    let tick = performance.now();
    const clock = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.3, (now - tick) / 1000); tick = now;
      if (!screen.isConnected) { over = true; clearInterval(clock); return; }
      if (busy || document.hidden) return;
      secs += dt;
      if (repairs >= 3 || free) { chargeFill.style.width = '0%'; return; }
      charge += dt * (X.giantSpeed || 1) / (   // tests speed it up
        limit * stretch * (1 + repairs * 0.35));
      c.onCharge?.(Math.min(1, charge));
      chargeFill.style.width = Math.min(100, charge * 100) + '%';
      chargeFill.parentNode.classList.toggle('soon', charge > 0.75);
      if (charge >= 1) attack();
    }, 100);

    async function attack() {
      charge = 0; hearts--; combo = 0; c.onCharge?.(0);
      bump(body, 'smash'); bump(screen, 'quake');
      WF.sfx([110, 70, 45], 0.07, 'sawtooth', 0.13, 0.35);
      pop(['ZAP!', 'VOOM!', 'CLANG!', 'SPLASH!', 'SKRRRT!', 'STOMP!'][GIANTS.indexOf(g)], 'dmg');
      draw();
      if (hearts <= 0) repair();
    }
    function wrong() {
      misses++; combo = 0; charge = Math.min(0.98, charge + 0.12);
      WF.beep('bad'); draw();
    }
    async function hit() {
      if (!alive() || busy) return;
      busy = true;
      const power = combo >= 3, dmg = Math.min(hp, PHASES[phase].hit * (power ? 2 : 1));
      combo = power ? 0 : combo + 1; charge = 0; misses = 0; free = false; c.onCharge = null;
      chargeFill.style.width = '0%';
      hp -= dmg;
      if (hp > 0) store();
      pop((power ? 'POW! ' : '') + '-' + dmg, power ? 'dmg power' : 'dmg');
      bump(body, power ? 'crush' : 'ouch');
      if (power) { bump(screen, 'quake'); WF.sfx([220, 440, 880, 1320], 0.05, 'square', 0.09, 0.2); } else WF.beep('hit');
      draw();
      await wait(power ? 850 : 520);
      if (!alive()) return;
      if (hp <= 0) return win();
      if (hp <= PHASES[phase].until) { phase++; turn = 0; return banner(); }
      ask();
    }

    async function banner() {
      busy = true; charge = 0; hearts = HEARTS;
      const own = rule?.round === phase, p = own ? rule : PHASES[phase];
      prop.replaceChildren(); draw(); bump(body, 'roar');
      WF.sfx([70, 90, 60], 0.12, 'sawtooth', 0.11, 0.4);
      area.replaceChildren(h('div', { class: 'giant-banner' }, h('small', null, 'ROUND ' + (phase + 1)), h('strong', null, p.name), h('span', null, p.how)));
      if (own && !taught) return teach('ROUND ' + (phase + 1));
      line('phase' + (phase + 1));
      await wait(2600);
      if (alive()) ask();
    }
    // The first time his special move comes up: a card, then one turn with no attack
    function teach(top = 'NEW MOVE') {
      busy = true; charge = 0; chargeFill.style.width = '0%';
      area.replaceChildren(h('div', { class: 'giant-banner' }, h('small', null, top), h('strong', null, rule.name), h('span', null, rule.how),
        h('span', { class: 'gr-free' }, 'First one is free: no attack!'),
        h('button', { class: 'btn', onclick: () => { if (alive()) { taught = free = true; ask(); } } }, '👍 Ready!')));
      line('rule.' + g.id);
    }
    function ask() {
      const special = rule && (phase === rule.round || turn % 3 === 2);
      if (special && !taught) return teach();
      busy = false; tick = performance.now(); misses = 0;
      area.replaceChildren(); prop.replaceChildren(); stretch = 1; c.onCharge = null; X.giantAnswer = null;
      limit = special ? rule.charge : PHASES[phase].charge;
      if (!special) free = false;
      chargeText.textContent = free ? 'FREE TURN' : 'ATTACK';
      chargeFill.parentNode.classList.remove('soon');
      turn++;
      if (special) { rule.ask(c); c.turn++; } else [askBuild, askHear, askGap][phase]();
      window.ChapterPlay?.styleTask(area);
    }
    // What a special move can use
    const c = {
      turn: 0, levels, area, prop, shuffle, onCharge: null, hit: () => hit(), wrong, pic: () => pic(g), open: () => alive() && !busy,
      hp: () => hp, next: (kind) => kind === 'hear' ? hears[n++ % hears.length] : gaps[n++ % gaps.length],
      stretch: (x) => { stretch = x; }, tell: (x) => { X.giantAnswer = x; },
      speaker: (w) => speaker(w), row: (...x) => h('div', { class: 'row' }, x[0], h('div', { class: 'prompt' }, x[1])),
      heal(x) { const top = phase ? PHASES[phase - 1].until : HP, was = hp; hp = Math.min(top, hp + x); if (hp > was) pop('+' + (hp - was), 'heal'); draw(); },
      build: (entry, prompt, done) => build(entry, prompt, done),
      // One answer button. hold(): right, but this question is not finished yet
      choice(o, right, { onRight, onWrong, hold } = {}) {
        const b = h('button', { class: 'giant-target' }, h('span', null, o));
        b.onclick = () => {
          if (!alive() || busy || b.classList.contains('dim') || b.classList.contains('right')) return;
          if (!right) { b.classList.add('dim'); wrong(); return onWrong?.(); }
          b.classList.add('right'); onRight?.();
          if (hold?.()) WF.beep('pop'); else hit();
        };
        return b;
      }
    };
    const speaker = (w) => h('button', { class: 'speak-btn', 'aria-label': 'Hear the word', onclick: () => WF.say(w) }, '🔊');

    function askBuild() { build(words[n++ % words.length], 'Build it!'); }
    function build({ raw, lv }, prompt, done) {
      const target = chunks(raw), word = plain(raw);
      stretch = Math.max(1, target.length / 6);
      const tiles = shuffle(target.concat(shuffle((lv.extraTiles || []).filter((x) => !target.includes(x))).slice(0, 2)));
      const syl = new Set(); let k = 0;
      raw.split('|').forEach((part, i) => { if (i) syl.add(k); k += part.split('-').length; });
      let filled = 0;
      const slots = h('div', { class: 'slots boss-slots' }, target.map((c, i) => h('div', { class: 'slot-box' + (syl.has(i) ? ' syl' : ''), 'data-letters': c.length })));
      const pool = h('div', { class: 'pool' }, tiles.map((c) => {
        const b = h('button', { class: 'tile' }, c);
        b.onclick = () => {
          if (!alive() || busy || b.classList.contains('used')) return;
          if (c === target[filled]) {
            b.classList.add('used'); b.classList.remove('glow');
            const s = slots.children[filled++]; s.textContent = c; s.classList.add('full');
            WF.beep('pop');
            if (filled === target.length) { done?.(); hit(); }
          } else {
            wrong(); WF.say(word);
            if (misses >= 2) [...pool.children].find((x) => !x.classList.contains('used') && x.textContent === target[filled])?.classList.add('glow');
          }
        };
        return b;
      }));
      area.append(h('div', { class: 'row' }, speaker(word), h('div', { class: 'prompt' }, prompt)), slots, pool);
      X.giantAnswer = target;
      WF.say(word);
    }
    function askHear() {
      const { w, index } = hears[n++ % hears.length];
      const options = shuffle([w, ...X.actionWords(index).decoys(w, 3)]);
      area.append(h('div', { class: 'row' }, speaker(w), h('div', { class: 'prompt' }, 'Tap the word you hear!')),
        h('div', { class: 'giant-targets' }, options.map((o) => {
          const b = h('button', { class: 'giant-target' }, o);
          b.onclick = () => {
            if (!alive() || busy || b.classList.contains('dim')) return;
            if (o === w) { b.classList.add('right'); hit(); } else { b.classList.add('dim'); wrong(); WF.say(w); }
          };
          return b;
        })));
      WF.say(w);
    }
    function askGap() {
      const q = gaps[n++ % gaps.length], [before, after] = q.text.split('___');
      const gap = h('span', { class: 'giant-gap' }, '\u00a0');
      area.append(h('div', { class: 'giant-sentence' }, before, gap, after),
        h('div', { class: 'giant-targets three' }, shuffle(q.options).map((o) => {
          const b = h('button', { class: 'giant-target' }, o);
          b.onclick = () => {
            if (!alive() || busy || b.classList.contains('dim')) return;
            if (o === q.options[0]) { b.classList.add('right'); gap.textContent = o; WF.say(o); hit(); } else { b.classList.add('dim'); wrong(); }
          };
          return b;
        })));
    }

    async function repair() {
      busy = true; repairs++; hearts = HEARTS; combo = 0; charge = 0;
      store(); prop.replaceChildren();
      WF.sfx([392, 523, 659], 0.12, 'triangle', 0.08, 0.25);
      area.replaceChildren(h('div', { class: 'giant-banner repair' },
        h('small', null, 'PIT STOP'), h('strong', null, 'Rivet is fixed!'),
        h('span', null, `${g.name} is still hurt: ❤️ ${hp}. ` + (repairs >= 3 ? 'It is too tired to attack now.' : 'It is getting slower.')),
        h('button', { class: 'btn', onclick: () => { draw(); ask(); } }, '💪 Keep going!')));
      line('repair');
      draw();
    }

    function win() {
      over = true; clearInterval(clock);
      const s = saved(g), first = !s.wins, time = Math.round(secs), today = WF.dayKey();
      window.Track?.fight(S(), { id: 'giant.' + g.id, won: true, try: 1 + repairs, hp: 0, max: HP, secs: time });
      const chest = first ? 'gold' : s.day !== today ? 'wood' : null;
      const blocks = first ? 50 : 15;
      S().giants = { ...(S().giants || {}), [g.id]: { villainCard: true, wins: (s.wins || 0) + 1, best: Math.min(s.best || Infinity, time), day: today } };
      if (chest) S().chests[chest] = (S().chests[chest] || 0) + 1;
      WF.earn(blocks);
      area.replaceChildren();
      bump(screen, 'quake'); body.classList.add('fall');
      for (let i = 0; i < 14; i++) setTimeout(() => { if (screen.isConnected) pop(['💥', '⭐', '✨'][i % 3], 'boom'); }, i * 110);
      WF.sfx([90, 70, 55, 40, 32], 0.16, 'sawtooth', 0.13, 0.5);
      line('win');
      setTimeout(() => {
        if (!screen.isConnected) return;
        WF.clear(); theme(g, 'event');
        WF.beep('win');
        app.appendChild(h('div', { class: 'giant-intro giant-won' },
          h('div', { class: 'giant-confetti', 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) => h('i', { style: `left:${(i * 37) % 100}%;animation-delay:-${(i * 0.37) % 4}s;background:hsl(${i * 47},95%,62%)` }))),
          h('div', {class:'issue-panel celebrate prize'},
            h('button', {class:'prize-cover', style:sheet(GIANTS.indexOf(g)), onclick:album, 'aria-label':'View giant cards'}),
            h('b', null, s.villainCard ? 'Victory!' : 'New card!')),
          h('div', { class: 'giant-card' },
            h('h1', null, g.name + ' is down!'),
            h('div', { class: 'giant-facts' }, h('span', null, '⏱ ' + Math.floor(time / 60) + ':' + String(time % 60).padStart(2, '0')), h('span', null, '+' + blocks + ' 🧱'),
              chest ? h('span', null, chest === 'gold' ? '🥇 Gold Chest' : '📦 Wood Chest') : ''),
            h('div', { class: 'giant-trophies', 'aria-label': 'Giants beaten' }, GIANTS.map((x) => h('span', { class: saved(x).wins ? 'won' : '' }, pic(x)))),
            h('div', { class: 'giant-actions' },
              chest ? h('button', { class: 'btn', onclick: () => WF.openChest(chest, WF.showHome) }, '🎁 Open chest') : '',
              h('button', { class: 'btn secondary', onclick: () => intro(g) }, '⚔️ Again'),
              h('button', { class: 'btn secondary', onclick: () => WF.showHome() }, 'Done')))));
        WF.track(['bossFight', 'bossWin']);
        X.pathStep?.('level');
      }, 2600);
    }
    draw();
    banner();
  }

  // ---------- where to find them ----------
  // Map: a button for the chapter on screen. Home: a badge while a giant is waiting.
  function mapButton(chapter) {
    const g = GIANTS[chapter];
    if (!g) return '';
    const ready = awake(g), won = saved(g).wins;
    return h('button', { class: 'giant-map' + (ready ? ' ready' : '') + (won ? ' won' : ''), 'aria-label': g.name + (ready ? '' : `, asleep. Beat all ${g.size} bosses to wake it`),
      onclick: () => { WF.beep(ready ? 'pop' : 'bad'); if (ready) intro(g); else WF.notify(`😴 ${g.name} is asleep. Beat all ${g.size} bosses here to wake it up!`); } },
      pic(g), h('span', null, h('b', null, g.name), h('small', null, ready ? (saved(g).hp > 0 ? '❤️ ' + saved(g).hp + ' left' : earned(g) ? '★ Card earned' : won ? '🏆 Win a card!' : 'Giant boss!') : `😴 ${crowns(g)} / ${g.size} bosses`)));
  }
  function homeButton() {
    const g = GIANTS.find((x) => awake(x) && !saved(x).wins);
    if (!g) return '';
    return h('button', { class: 'sky-panel sky-giant', 'aria-label': 'Giant boss: ' + g.name, onclick: () => { WF.beep('pop'); intro(g); } }, pic(g), h('span', null, 'GIANT BOSS!'));
  }
  Object.assign(X, { giantCards: album, giantMap: mapButton, giantHome: homeButton, showGiant: (id) => intro(GIANTS.find((g) => g.id === id)), giants: GIANTS });
})();
