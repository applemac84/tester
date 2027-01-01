/*
  ACTION BREAKS: three one-minute action games that are still reading.
    Word Run      - three lanes of word signs rush at Rivet; grab the word Michael says.
    Glitch Grid   - hop around a grid and chomp every word that fits the rule, dodging glitch-bots.
    Sky Crossing  - cross lanes of drifting platforms by hopping onto the right word in each lane.
  One plays halfway through each level (game.js calls actionBreak), rotating, with a
  4-second "get ready" card before and a 3-second "back to reading" card after.
  No losing: mistakes only slow things down. Speed adapts to him. Only reading the
  words wins, so random tapping doesn't score. Words come from the current level,
  with review words from earlier levels; every word has a Michael recording.
  Also playable from the Arcade and the parent screen. Kept in its own file.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const plain = (w) => w.replace(/[-|]/g, '');
  const chunks = (w) => w.split(/[-|]/);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const GAMES = {
    run: { name: 'Word Run', icon: '🏃', how: 'Listen to Michael. Tap a lane to grab the word he says!' },
    grid: { name: 'Glitch Grid', icon: '👾', how: 'Hop around and chomp the right words. Dodge the glitch-bots!' },
    cross: { name: 'Sky Crossing', icon: '🪂', how: 'Hop onto the right word in each lane to get across!' }
  };
  const ORDER = ['run', 'grid', 'cross'];
  const seconds = () => X.actionSeconds || 60;   // tests shorten it

  // ---------- words ----------
  // Words that sound the same (from Michael's pronunciations of every game word).
  // A listening round never offers two of these together: hearing "here" can't pick between here and hear.
  const SAME_SOUND = [["bare","bear"],["blew","blue"],["cry","kry"],["flour","flower"],["grare","greir"],["hair","hare"],["hear","here"],["knight","night"],["made","maid"],["meat","meet"],["pair","pear"],["read","reed"],["right","write"],["road","rode"],["sea","see"],["stair","stare"],["their","there","they're"],["to","too","two"],["vight","vite"],["voam","vome"],["wear","where"],["zear","zere"]];
  const soundMate = new Map(SAME_SOUND.flatMap((g) => g.map((w) => [w, g])));
  const soundsSame = (a, b) => a === b || (soundMate.get(a) || []).includes(b);
  const MULTI = new Set(['two1', 'two2', 'three', 'four', 'five', 'open', 'homo', 'stack', 'roots']);
  function words(index) {
    const lv = WF.levels[index];
    const current = [...new Set(lv.forge.map(plain))];
    const review = [...new Set(WF.levels.slice(0, index).flatMap((l) => l.forge.map(plain)))].filter((w) => !current.includes(w));
    // Wrong choices come only from levels up to this one (at least the first eight, for enough choice)
    const reach = WF.levels.slice(0, Math.max(index + 1, 8));
    const all = [...new Set(reach.flatMap((l) => l.forge.map(plain)))];
    const fake = [...new Set(reach.flatMap((l) => l.creatures.map(plain)))];
    const pats = (Array.isArray(lv.pattern) ? lv.pattern : [lv.pattern]).filter(Boolean);
    let rule = null;
    if (!MULTI.has(lv.id) && pats.length && pats.every((p) => !p.includes('_'))) {
      const others = reach.filter((l) => l !== lv).flatMap((l) => l.forge)
        .filter((raw) => !chunks(raw).some((c) => pats.includes(c)) && !pats.some((p) => plain(raw).includes(p)))
        .map(plain).filter((w) => !current.includes(w));
      // level lists also hold review words, so check each word's own blocks
      const yes = [...new Set(lv.forge.filter((raw) => chunks(raw).some((c) => pats.includes(c))).map(plain))];
      if (others.length >= 12 && yes.length >= 8) rule = { label: pats.map((x) => `“${x}”`).join(' or '), yes, no: [...new Set(others)] };
    }
    const real = { label: 'real', yes: current.concat(shuffle(review).slice(0, 30)), no: fake };
    // mostly this level's words, sometimes a review word
    const next = () => (review.length && Math.random() < 0.25 ? pick(review) : pick(current));
    // two decoys that look alike: same first letter, similar length
    const decoys = (w, n = 2) => {
      const near = shuffle(all.filter((x) => !soundsSame(x, w) && x[0] === w[0] && Math.abs(x.length - w.length) <= 2));
      const rest = shuffle(all.filter((x) => !soundsSame(x, w) && !near.includes(x)));
      return near.concat(rest).slice(0, n);
    };
    return { lv, current, review, rule, real, next, decoys };
  }

  // ---------- shared frame: timer, score, speed ----------
  // Keep the text independent of the animation. Measure once per word, not per frame.
  const measure = document.createElement('canvas').getContext('2d');
  const widths = new Map();
  function fitWord(el, word) {
    if (!widths.has(word)) {
      if (measure) measure.font = '900 100px Sky, system-ui';
      widths.set(word, measure ? measure.measureText(word).width / 100 : word.length * .8);
    }
    el.style.setProperty('--word-width', Math.max(1, widths.get(word)));
    return el;
  }
  // Leave the original icons in place if a sprite sheet can't be loaded.
  function loadArt(stage) {
    for (const name of ['actors', 'run']) {
      const img = new Image();
      img.onload = () => stage.classList.add('act-ready-' + name);
      img.src = 'action/' + name + '.webp';
    }
  }
  function replayButton(g, onclick) {
    const b = h('button', { class: 'speak-btn act-hear', 'aria-label': 'Hear the word', onclick });
    b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 32 32" fill="white"><path d="M2 12h6l7-7v22l-7-7H2Z"/><path d="M20 10q5 6 0 12M24 5q10 11 0 22" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>';
    g.prompt.after(b);
    return b;
  }
  function frame(stage, type, game) {
    const timeFill = h('div', { class: 'act-time-fill' });
    const scoreEl = h('div', { class: 'act-score' }, '0');
    const prompt = h('div', { class: 'act-prompt' });
    const field = h('div', { class: 'act-field act-' + type });
    const box = h('div', { class: 'act-game' },
      h('div', { class: 'act-head' }, h('div', { class: 'act-name' }, GAMES[type].name), h('div', { class: 'act-time' }, timeFill), scoreEl),
      h('div', { class: 'act-instruction' }, prompt), field);
    stage.appendChild(box);
    const g = { field, prompt, score: 0, miss: 0, sp: 1, over: false, timers: [], raf: 0,
      alive: () => !g.over && box.isConnected,
      showScore() { scoreEl.textContent = String(g.score); if (stage.dataset.arcade) X.comicHit?.(scoreEl, type === 'grid' ? 'Zap!' : 'Pow!'); },
      right() { g.score++; g.showScore(); g.sp = clamp(g.sp + 0.06, 0.6, 1.6); WF.sfx([700, 940], 0.01, 'square', 0.06, 0.07); },
      wrong() { g.miss++; g.sp = clamp(g.sp - 0.12, 0.6, 1.6); WF.beep('bad'); },
      later(fn, ms) { g.timers.push(setTimeout(() => { if (g.alive()) fn(); }, ms)); },
      loop(fn) { let last = performance.now(); const step = (t) => { if (!g.alive()) return; fn(Math.min(0.05, (t - last) / 1000)); last = t; g.raf = requestAnimationFrame(step); }; g.raf = requestAnimationFrame(step); },
      stop() { g.over = true; cancelAnimationFrame(g.raf); g.timers.forEach(clearTimeout); clearInterval(g.clock); }
    };
    const started = Date.now();
    g.clock = setInterval(() => {
      if (!box.isConnected) return g.stop();
      const left = Math.max(0, seconds() - (Date.now() - started) / 1000);
      timeFill.style.width = (100 * left / seconds()) + '%';
      timeFill.parentNode.classList.toggle('hurry', left <= 10);
      if (left <= 0) { g.stop(); game.done(g); }
    }, 100);
    return g;
  }

  // ---------- 1. Word Run ----------
  function wordRun(g, W) {
    const lanes = [0, 1, 2];
    let lane = 1, wave = null;
    const rivet = h('div', { class: 'act-rivet' }, '🤖');
    replayButton(g, () => { if (wave) WF.say(wave.target); });
    g.field.append(...lanes.map((i) => h('div', { class: 'act-lane', style: `top:${i * 33.33}%` })), rivet);
    const place = () => { rivet.style.top = (lane * 33.33 + 16.66) + '%'; };
    place();
    const move = (to) => { lane = clamp(to, 0, 2); place(); };
    g.field.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.act-hear')) return;
      const r = g.field.getBoundingClientRect();
      move(Math.floor(3 * (e.clientY - r.top) / r.height));
    });
    const key = (e) => { if (!g.alive()) return document.removeEventListener('keydown', key); if (e.key === 'ArrowUp') move(lane - 1); if (e.key === 'ArrowDown') move(lane + 1); };
    document.addEventListener('keydown', key);
    g.prompt.textContent = 'Grab the word you hear!';
    function newWave() {
      const target = W.next();
      const ws = shuffle([target, ...W.decoys(target)]);
      const signs = ws.map((w, i) => {
        const el = h('div', { class: 'act-sign', style: `top:${i * 33.33 + 16.66}%` }, w);
        g.field.appendChild(fitWord(el, w));
        return { w, el, lane: i };
      });
      wave = { target, signs, x: 104 };
      WF.say(target);
    }
    g.loop((dt) => {
      if (!wave) return;
      wave.x -= dt * 28 * g.sp;   // % of the field per second
      wave.signs.forEach((s) => { s.el.style.left = Math.max(16, wave.x) + '%'; });
      if (wave.x <= 16 && !wave.hit) {
        wave.hit = true;
        const s = wave.signs.find((x) => x.lane === lane);
        if (s.w === wave.target) { g.right(); s.el.classList.add('good'); rivet.classList.add('grab'); }
        else {
          g.wrong(); s.el.classList.add('bad'); rivet.classList.add('bump');
          wave.signs.find((x) => x.w === wave.target).el.classList.add('show');
        }
        const old = wave;
        g.later(() => { old.signs.forEach((x) => x.el.remove()); rivet.classList.remove('grab', 'bump'); newWave(); }, 650);
      }
    });
    g.later(newWave, 300);
  }

  // ---------- 2. Glitch Grid ----------
  function glitchGrid(g, W) {
    const COLS = 5, ROWS = 4;
    const rule = W.rule && Math.random() < 0.7 ? W.rule : W.real;
    g.prompt.textContent = rule.label === 'real' ? 'Chomp every REAL word! Made-up words are traps.' : `Chomp every word with ${rule.label}!`;
    const grid = h('div', { class: 'act-cells' });
    const chomp = h('button', { class: 'btn act-chomp', onclick: () => eat() }, 'Chomp!');
    g.field.append(grid, chomp);
    let cells = [], me = 0, bots = [], zapUntil = 0;
    const rc = (i) => [Math.floor(i / COLS), i % COLS];
    const dist = (a, b) => { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.abs(r1 - r2) + Math.abs(c1 - c2); };
    function stepToward(a, b) {
      const [r1, c1] = rc(a), [r2, c2] = rc(b);
      if (r1 !== r2 && (c1 === c2 || Math.random() < 0.5)) return (r1 + Math.sign(r2 - r1)) * COLS + c1;
      return r1 * COLS + c1 + Math.sign(c2 - c1);
    }
    function newGrid() {
      const yes = shuffle(rule.yes).slice(0, 8), no = shuffle(rule.no).slice(0, 12);
      cells = shuffle(yes.map((w) => ({ w, ok: true })).concat(no.map((w) => ({ w, ok: false }))));
      me = 0; bots = [COLS - 1, COLS * ROWS - 1];
      build();
    }
    // Tiles are built once per grid and then only updated: rebuilding them on every
    // bot step swallowed any tap that was in progress.
    const rivet = h('span', { class: 'act-me' }, '🤖');
    const glitches = [0, 1].map(() => h('span', { class: 'act-bot' }, '👾'));
    function build() {
      grid.replaceChildren(...cells.map((c, i) => fitWord(h('button', { class: 'act-cell', onclick: () => tap(i) }, c.w), c.w)));
      draw();
    }
    function draw() {
      cells.forEach((c, i) => {
        const t = grid.children[i];
        if (c.eaten) t.firstChild.data = '';
        t.classList.toggle('eaten', !!c.eaten);
        t.classList.toggle('me', i === me);
        t.classList.toggle('bot', bots.includes(i));
      });
      const put = (el, i) => { if (el.parentNode !== grid.children[i]) grid.children[i].appendChild(el); };
      put(rivet, me);
      glitches.forEach((el, k) => put(el, bots[k]));
    }
    function tap(i) {
      if (!g.alive()) return;
      if (i === me) return eat();
      me = dist(i, me) === 1 ? i : stepToward(me, i);
      WF.sfx([520], 0.005, 'triangle', 0.04, 0.04);
      caught(); draw();
    }
    function eat() {
      const c = cells[me];
      if (!g.alive() || c.eaten) return;
      if (c.ok) {
        c.eaten = true; g.right(); draw();
        if (cells.every((x) => !x.ok || x.eaten)) {
          g.prompt.textContent = 'Grid cleared! 🎉';
          g.score += 2; g.showScore(); g.later(() => { g.prompt.textContent = rule.label === 'real' ? 'Chomp every REAL word!' : `Chomp every word with ${rule.label}!`; newGrid(); }, 900);
        }
      } else {
        g.wrong(); WF.say(c.w);
        const t = grid.children[me]; t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
      }
    }
    function caught() {
      if (!bots.includes(me) || Date.now() < zapUntil) return;
      zapUntil = Date.now() + 1500; me = 0;
      g.prompt.textContent = '⚡ Zapped! Back to the corner.';
      WF.beep('bad');
      g.later(() => { g.prompt.textContent = rule.label === 'real' ? 'Chomp every REAL word!' : `Chomp every word with ${rule.label}!`; }, 1400);
    }
    function botStep() {
      bots = bots.map((b) => {
        let n = Math.random() < 0.55 ? stepToward(b, me) : b + pick([1, -1, COLS, -COLS]);
        if (n < 0 || n >= COLS * ROWS || (Math.abs((n % COLS) - (b % COLS)) > 1)) n = b;
        return n;
      });
      caught(); draw();
      g.later(botStep, 1500 / g.sp);
    }
    newGrid();
    g.later(botStep, 2000);
  }

  // ---------- 3. Sky Crossing ----------
  function skyCrossing(g, W) {
    const LANES = 3;
    let row = 0, on = null, lanes = [];
    const rivet = h('div', { class: 'act-rivet act-rider' }, '🤖');
    const hear = replayButton(g, () => { const l = lanes[row]; if (l?.kind === 'hear') WF.say(l.target); });
    const goal = h('div', { class: 'act-bank act-goal' }, '🏁');
    const start = h('div', { class: 'act-bank act-start' });
    g.field.append(goal, start, rivet);
    const top = (r) => 100 - (r + 1) * (100 / (LANES + 2));   // row 0 = start bank, LANES + 1 = goal
    function kinds() {
      const k = ['hear', 'real'].concat(W.rule ? ['pattern'] : ['hear']);
      return shuffle(k).slice(0, LANES);
    }
    function newCrossing() {
      lanes.forEach((l) => l.els.forEach((p) => p.el.remove()));
      row = 0; on = null;
      lanes = kinds().map((kind, i) => {
        let target, others;
        if (kind === 'hear') { target = W.next(); others = W.decoys(target); }
        else if (kind === 'real') { target = pick(W.real.yes); others = shuffle(W.real.no).slice(0, 2); }
        else { target = pick(W.rule.yes); others = shuffle(W.rule.no).slice(0, 2); }
        const dir = i % 2 ? -1 : 1;
        const els = shuffle([target, ...others]).map((w, j) => {
          const el = h('button', { class: 'act-plat', style: `top:${top(i + 1) + 2}%` }, w);
          const p = { w, el, x: j * 36 + Math.random() * 6 };
          el.style.left = raftLeft(p.x) + '%';   // in place before the first animation frame
          el.onclick = () => hop(i + 1, p);
          g.field.appendChild(fitWord(el, w));
          return p;
        });
        return { kind, target, dir, els };
      });
      ask();
      place();
    }
    function ask() {
      const l = lanes[row];
      if (!l) return;
      g.prompt.textContent = l.kind === 'hear' ? 'Hop onto the word you hear!' : l.kind === 'real' ? 'Hop onto the REAL word!' : `Hop onto the word with ${W.rule.label}!`;
      hear.hidden = l.kind !== 'hear';
      lanes.forEach((x, i) => x.els.forEach((p) => p.el.classList.toggle('next', i === row)));
      if (l.kind === 'hear') WF.say(l.target);
    }
    function hop(r, p) {
      if (!g.alive() || r !== row + 1) return;
      const l = lanes[row];
      if (p.w === l.target) {
        g.right(); on = { r, p }; row++;
        rivet.classList.remove('hop'); void rivet.offsetWidth; rivet.classList.add('hop');
        p.el.classList.add('good');
        if (row === LANES) {
          lanes.forEach((x) => x.els.forEach((q) => q.el.classList.remove('next')));
          g.later(() => { on = null; row = LANES + 1; place(); g.score += 2; g.showScore(); hear.hidden = true; g.prompt.textContent = 'Made it across! 🎉'; WF.beep('win'); }, 500);
          g.later(newCrossing, 1700);
        } else ask();
      } else {
        g.wrong(); WF.say(l.kind === 'hear' ? l.target : p.w);   // hear it again, or hear the word he tapped
        p.el.classList.remove('shake'); void p.el.offsetWidth; p.el.classList.add('shake');
        rivet.classList.remove('splash'); void rivet.offsetWidth; rivet.classList.add('splash');
      }
      place();
    }
    // Project the full 108-unit drift onto the usable width. A raft stays
    // readable to the edge, then wraps on the same tick as before.
    const raftLeft = x => 1.5 + (x + 8) * 77 / 108;
    function place() {
      const x = on ? raftLeft(on.p.x) + 10 : 50;
      rivet.style.left = x + '%';
      rivet.style.top = (top(on ? on.r : row) + 100 / (LANES + 2) / 2) + '%';
    }
    g.loop((dt) => {
      lanes.forEach((l) => l.els.forEach((p) => {
        p.x += l.dir * dt * 7 * g.sp;
        if (p.x > 100) p.x -= 108; if (p.x < -8) p.x += 108;
        p.el.style.left = raftLeft(p.x) + '%';
      }));
      if (on) place();
    });
    newCrossing();
  }

  // ---------- cards around the game ----------
  function countdown(stage, title, sub, n, then) {
    loadArt(stage);
    const num = h('div', { class: 'act-count' }, String(n));
    const card = h('div', { class: 'act-card' }, h('div', { class: 'act-card-title' }, title), h('div', { class: 'prompt big' }, sub), num);
    stage.appendChild(card);
    const tick = () => {
      if (!card.isConnected) return;
      if (n <= 0) { card.remove(); then(); return; }
      num.textContent = String(n); WF.sfx([n === 1 ? 880 : 600], 0.005, 'square', 0.05, 0.08);
      n--; setTimeout(tick, 1000);
    };
    tick();
  }
  function play(stage, type, index, finish) {
    const W = words(index);
    const game = { done: (g) => finish(g) };
    const g = frame(stage, type, game);
    ({ run: wordRun, grid: glitchGrid, cross: skyCrossing })[type](g, W);
  }
  const blocksFor = (g) => Math.min(15, Math.ceil(g.score / 2)) + (g.miss === 0 && g.score >= 8 ? 5 : 0);
  function record(type, g) {
    const a = S().action || (S().action = {});
    const r = a[type] || (a[type] = { best: 0, played: 0 });
    const best = g.score > r.best && r.played > 0;
    r.best = Math.max(r.best, g.score); r.played++;
    WF.save();
    WF.track('action');
    return best;
  }

  // Called by game.js halfway through a level.
  function actionBreak({ stage, index, gain, resume }) {
    const type = ORDER[(S().actionNext || 0) % ORDER.length];
    S().actionNext = (S().actionNext || 0) + 1;
    WF.save();
    countdown(stage, '⚡ Action break!', `${GAMES[type].icon} ${GAMES[type].name}: ${GAMES[type].how}`, 4, () => {
      play(stage, type, index, (g) => {
        const best = record(type, g);
        const n = blocksFor(g);
        stage.innerHTML = '';
        if (n) gain(n);
        countdown(stage, best ? '🏆 New best!' : `${g.score} point${g.score === 1 ? '' : 's'}!`, `+${n} 🧱 · 📖 Back to reading…`, 3, () => { stage.innerHTML = ''; resume(); });
      });
    });
  }

  // On its own, from the Arcade or the parent screen (exit = where Done goes).
  function playAction(type, exit = WF.showParent) {
    WF.clear();
    const next = WF.levels.findIndex((l) => !S().completed[l.id]);
    const lvIndex = next < 0 ? WF.levels.length - 1 : Math.max(0, next - 1);   // his latest finished level
    const stage = h('div', { class: 'stage', 'data-kind': 'action' });
    if (exit === X.showArcade) stage.dataset.arcade = type;
    app.appendChild(h('div', { class: 'topbar' }, h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => WF.showHome() }, '🏠'), h('div'), WF.bankPill()));
    app.appendChild(stage);
    if (window.ChapterPlay) {
      window.ChapterPlay.theme(app, lvIndex, 'action');
      window.ChapterPlay.bar(app);
    }
    countdown(stage, `${GAMES[type].icon} ${GAMES[type].name}`, GAMES[type].how, 3, () => {
      play(stage, type, lvIndex, (g) => {
        const best = record(type, g);
        const n = X.arcadePay(blocksFor(g));
        if (n) WF.earn(n);
        X.pathStep('game');
        stage.innerHTML = '';
        stage.appendChild(h('div', { class: 'act-card act-results' },
          h('div', { class: 'act-card-title' }, best ? '🏆 New best!' : `${g.score} point${g.score === 1 ? '' : 's'}!`),
          h('div', { class: 'prompt big' }, X.payLine(n), ` · Best: ${S().action[type].best}`),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: () => playAction(type, exit) }, '⚡ Again!'),
            h('button', { class: 'btn secondary', onclick: () => exit() }, 'Done'))));
      });
    });
  }

  function parentCard() {
    const a = S().action || {};
    return h('div', { class: 'card' },
      h('h3', null, '⚡ Action breaks'),
      h('p', null, 'Halfway through each level, a one-minute action game that is still reading: Word Run (grab the word you hear), Glitch Grid (chomp the words that fit the rule) and Sky Crossing (hop onto the right word). They take turns, with a 4-second "get ready" card before and a 3-second "back to reading" card after. No losing: mistakes only slow things down.'),
      h('label', { class: 'toggle' }, h('span', null, 'Action breaks in levels'),
        h('input', { type: 'checkbox', checked: S().settings.actionBreaks !== false ? 'checked' : false, onchange: (e) => { S().settings.actionBreaks = e.target.checked; WF.save(); } })),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        ORDER.map((t) => h('button', { class: 'chip', onclick: () => playAction(t) }, `${GAMES[t].icon} ${GAMES[t].name}` + (a[t] ? ` · best ${a[t].best}` : '')))));
  }

  const baseCards = X.parentCards;
  X.parentCards = () => [].concat(baseCards ? baseCards() : [], parentCard());
  X.actionBreak = actionBreak;
  X.playAction = playAction;
  X.actionWords = words;   // for tests
  X.soundsSame = soundsSame;
})();
