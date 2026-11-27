/* Word Forge — a small phonics game for iPad.
   Everything runs in the browser. Progress is saved on this device only. */
(function () {
  'use strict';

  const DATA = window.GAME_DATA;
  const app = document.getElementById('app');
  const STORE_KEY = 'wordforge.v1';

  // ------------------------------------------------------------------
  // Saved progress (on this device only)
  // ------------------------------------------------------------------
  const defaultState = () => ({
    completed: {},          // levelId -> times finished
    blocks: [],             // reward colours collected
    hints: {},              // word -> hint count
    log: [],                // recent read-aloud attempts
    micTest: [],            // parent microphone test results
    settings: { speechCheck: true, unlockAll: false }
  });
  let state = load();
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) {}
    return defaultState();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function logAttempt(entry) {
    state.log.unshift(Object.assign({ t: Date.now() }, entry));
    state.log = state.log.slice(0, 300);
    save();
  }
  function addHint(word) {
    state.hints[word] = (state.hints[word] || 0) + 1;
    save();
  }

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
    }
    return el;
  }
  const chunksOf = (w) => w.split('-');
  const wordOf = (w) => w.replace(/-/g, '');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (s) => s.toLowerCase().replace(/[^a-z\s']/g, ' ').replace(/\s+/g, ' ').trim();

  // Which chunks of a word show the pattern (for hint highlighting).
  function patternIndexes(chunks, pattern) {
    const out = [];
    const m = /^([a-z])_e$/.exec(pattern);
    if (m) {
      if (chunks[chunks.length - 1] === 'e') {
        for (let i = chunks.length - 2; i >= 0; i--) {
          if (chunks[i] === m[1]) { out.push(i); break; }
        }
        out.push(chunks.length - 1);
      }
    } else {
      chunks.forEach((c, i) => { if (c === pattern) out.push(i); });
    }
    return out;
  }

  // ------------------------------------------------------------------
  // Sound: iPad voice, optional recorded clips, little effect beeps
  // ------------------------------------------------------------------
  let voice = null;
  function chooseVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang));
    voice = vs.find((v) => /samantha|ava|allison|karen|daniel/i.test(v.name)) ||
            vs.find((v) => /en-(US|CA)/i.test(v.lang)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) {
    chooseVoice();
    speechSynthesis.onvoiceschanged = chooseVoice;
  }
  function say(text, rate) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || 'en-US';
        u.rate = rate || 0.85;
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        u.onend = finish; u.onerror = finish;
        setTimeout(finish, 2500 + text.length * 120);
        speechSynthesis.speak(u);
      } catch (e) { resolve(); }
    });
  }
  const clipCache = {};
  function playPatternSound(level) {
    const fallback = () => say(level.sound, 0.7);
    if (!level.soundClip) return fallback();
    if (clipCache[level.soundClip] === false) return fallback();
    return new Promise((resolve) => {
      const a = new Audio(level.soundClip);
      a.onended = resolve;
      a.onerror = () => { clipCache[level.soundClip] = false; fallback().then(resolve); };
      a.play().catch(() => { clipCache[level.soundClip] = false; fallback().then(resolve); });
    });
  }

  let actx = null;
  function beep(kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === 'good' ? [523, 659, 784] : kind === 'win' ? [523, 659, 784, 1047, 784, 1047] : kind === 'pop' ? [880] : [220, 180];
      const step = kind === 'win' ? 0.12 : 0.08;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bad' ? 'triangle' : 'square';
        o.frequency.value = f;
        const t = actx.currentTime + i * step;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + step * 1.6);
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + step * 1.8);
      });
    } catch (e) {}
  }

  // ------------------------------------------------------------------
  // Microphone: speech-to-text check, and record-and-replay
  // ------------------------------------------------------------------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speechSupported = !!SR;
  const HOMOPHONES = [
    ['night', 'knight', 'nite'], ['right', 'write', 'rite'], ['high', 'hi'], ['plane', 'plain'],
    ['made', 'maid'], ['tale', 'tail'], ['sale', 'sail'], ['rode', 'road', 'rowed'],
    ['know', 'no'], ['knew', 'new'], ['knot', 'not'], ['sight', 'site', 'cite'], ['tide', 'tied'],
    ['eight', 'ate'], ['hole', 'whole'], ['flight', 'flite'], ['light', 'lite'], ['tight', 'tite'],
    ['cube', 'queue'], ['bike', 'byke']
  ];
  function sameSound(a, b) {
    if (a === b) return true;
    return HOMOPHONES.some((g) => g.includes(a) && g.includes(b));
  }

  // Listen once. Resolves { heard: 'text' } or { error: 'reason' }.
  function listenOnce(maxMs) {
    return new Promise((resolve) => {
      if (!speechSupported) return resolve({ error: 'unsupported' });
      let settled = false;
      const finish = (r) => { if (!settled) { settled = true; try { rec.abort(); } catch (e) {} resolve(r); } };
      let rec;
      try {
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        rec.onresult = (e) => {
          const r = e.results[e.results.length - 1];
          finish({ heard: r && r[0] ? r[0].transcript : '' });
        };
        rec.onerror = (e) => finish({ error: e.error || 'error' });
        rec.onend = () => finish({ heard: '' });
        rec.start();
        setTimeout(() => { try { rec.stop(); } catch (e) {} }, maxMs || 4500);
        setTimeout(() => finish({ heard: '' }), (maxMs || 4500) + 2500);
      } catch (e) { finish({ error: 'start-failed' }); }
    });
  }
  // Strict-ish match: the target word must be what was heard (allowing
  // same-sounding spellings and a little extra like "um" or "the").
  function heardMatches(heard, target) {
    const words = norm(heard).split(' ').filter(Boolean);
    if (!words.length) return false;
    const filler = ['um', 'uh', 'the', 'a', 'it', 'is', 'its', "it's", 'says', 'say'];
    const core = words.filter((w) => !filler.includes(w));
    if (core.length === 0 || core.length > 2) return false;
    return core.some((w) => sameSound(w, target));
  }

  const recordSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  let micStream = null;
  async function recordClip(ms, onTick) {
    if (!micStream) micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return new Promise((resolve) => {
      const chunks = [];
      let mr;
      try { mr = new MediaRecorder(micStream); } catch (e) { return resolve(null); }
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }) : null);
      mr.start();
      const stop = () => { if (mr.state !== 'inactive') mr.stop(); };
      if (onTick) onTick(stop);
      setTimeout(stop, ms);
    });
  }
  function playBlob(blob) {
    return new Promise((resolve) => {
      if (!blob) return resolve();
      const a = new Audio(URL.createObjectURL(blob));
      a.onended = resolve; a.onerror = resolve;
      a.play().catch(resolve);
    });
  }

  // ------------------------------------------------------------------
  // Pictures (original robot and creatures, drawn in code)
  // ------------------------------------------------------------------
  function botSVG(cls) {
    const wrap = h('div', { class: cls });
    wrap.innerHTML = `
      <svg viewBox="0 0 100 110" width="100%" height="100%" aria-label="Rivet the robot">
        <line x1="50" y1="6" x2="50" y2="20" stroke="#cfd6ea" stroke-width="4"/>
        <circle cx="50" cy="6" r="6" fill="#ffd23f"/>
        <rect x="18" y="20" width="64" height="42" rx="8" fill="#ff9b3d"/>
        <rect x="18" y="54" width="64" height="8" rx="3" fill="#c56a18"/>
        <rect x="27" y="30" width="46" height="20" rx="5" fill="#1b2440"/>
        <rect x="34" y="35" width="10" height="10" rx="2" fill="#6ff0ff"/>
        <rect x="56" y="35" width="10" height="10" rx="2" fill="#6ff0ff"/>
        <rect x="28" y="66" width="44" height="26" rx="6" fill="#3fb6c4"/>
        <rect x="42" y="72" width="16" height="8" rx="2" fill="#ffd23f"/>
        <rect x="10" y="68" width="14" height="8" rx="4" fill="#3fb6c4"/>
        <rect x="76" y="68" width="14" height="8" rx="4" fill="#3fb6c4"/>
        <rect x="24" y="94" width="52" height="12" rx="6" fill="#2a3352"/>
        <circle cx="34" cy="100" r="4" fill="#8d97b5"/><circle cx="50" cy="100" r="4" fill="#8d97b5"/><circle cx="66" cy="100" r="4" fill="#8d97b5"/>
      </svg>`;
    return wrap;
  }
  function creatureSVG(seed) {
    const hues = [150, 280, 20, 200, 330, 60];
    const hue = hues[seed % hues.length];
    const eyes = 1 + (seed % 3);
    let eyeSvg = '';
    for (let i = 0; i < eyes; i++) {
      const x = 75 + (i - (eyes - 1) / 2) * 26;
      eyeSvg += `<circle cx="${x}" cy="52" r="10" fill="white"/><circle cx="${x + 2}" cy="54" r="5" fill="#111"/>`;
    }
    const wrap = h('div', { class: 'creature' });
    wrap.innerHTML = `
      <svg viewBox="0 0 150 130" width="100%" height="100%" aria-label="a creature">
        <rect x="25" y="25" width="100" height="85" rx="18" fill="hsl(${hue} 65% 55%)"/>
        <rect x="25" y="92" width="100" height="18" rx="8" fill="hsl(${hue} 55% 40%)"/>
        <rect x="35" y="10" width="14" height="22" rx="5" fill="hsl(${hue} 65% 45%)"/>
        <rect x="101" y="10" width="14" height="22" rx="5" fill="hsl(${hue} 65% 45%)"/>
        ${eyeSvg}
        <rect x="58" y="76" width="34" height="8" rx="4" fill="#1b1b2b"/>
      </svg>`;
    return wrap;
  }

  // ------------------------------------------------------------------
  // Word with hint ladder: 1) split + highlight  2) pattern sound  3) word
  // ------------------------------------------------------------------
  function hintWord(raw, level, opts) {
    opts = opts || {};
    const chunks = chunksOf(raw);
    const pats = patternIndexes(chunks, level.pattern);
    const el = h('div', { class: 'big-word' }, chunks.map((c, i) => h('span', { class: 'chunk' + (pats.includes(i) ? ' pat' : '') }, c)));
    let step = 0;
    const next = async () => {
      step = Math.min(step + 1, 3);
      if (!opts.noLog) addHint(wordOf(raw));
      if (step === 1) { el.classList.add('split'); beep('pop'); }
      else if (step === 2) { el.classList.add('split'); await playPatternSound(level); }
      else { el.classList.add('split'); await say(opts.speakAs || wordOf(raw)); }
      if (opts.onHint) opts.onHint(step);
    };
    el.addEventListener('click', next);
    const btn = h('button', { class: 'btn secondary small', onclick: next }, '💡 Hint');
    return { el, btn, next, get step() { return step; } };
  }

  // ------------------------------------------------------------------
  // Screens
  // ------------------------------------------------------------------
  function clear() { if ('speechSynthesis' in window) speechSynthesis.cancel(); app.innerHTML = ''; }

  function levelUnlocked(i) {
    const lv = DATA.levels[i];
    if (state.settings.unlockAll) return true;
    if (lv.locked) return false;
    if (i === 0) return true;
    const prev = DATA.levels[i - 1];
    return !!state.completed[prev.id] || !!prev.locked;
  }

  function showStart() {
    clear();
    app.appendChild(h('div', { class: 'home', style: 'justify-content:center' },
      botSVG('hero-bot'),
      h('h1', { class: 'title' }, 'Word Forge'),
      h('button', { class: 'btn', onclick: () => { beep('pop'); say(' '); showHome(); } }, '▶ Start')
    ));
  }

  function showHome() {
    clear();
    const gear = h('button', { class: 'icon-btn gear', 'aria-label': 'Parent settings (hold)' }, h('span', { class: 'gear-fill' }), '⚙️');
    holdToOpen(gear, showParent);

    const levels = h('div', { class: 'levels' }, DATA.levels.map((lv, i) => {
      const open = levelUnlocked(i);
      const done = state.completed[lv.id] || 0;
      return h('button', {
        class: 'level-card' + (open ? '' : ' locked'),
        style: `background:${lv.reward.color}`,
        onclick: () => { if (open) { beep('pop'); playLevel(i); } else { beep('bad'); } }
      },
        h('div', { class: 'pat' }, open ? lv.pattern.replace('_', '–') : '🔒'),
        h('div', null, lv.title),
        h('div', { class: 'stars' }, done ? '★'.repeat(Math.min(done, 5)) : open ? 'New!' : '')
      );
    }));

    const inv = h('div', { class: 'inventory' },
      h('h3', null, `Blocks: ${state.blocks.length}`),
      h('div', { class: 'inv-blocks' },
        state.blocks.length ? state.blocks.map((c) => h('div', { class: 'inv-block', style: `background:${c}` })) :
          h('span', { class: 'empty-note' }, 'Finish a level to get a block.'))
    );

    app.appendChild(h('div', { class: 'home' }, gear, botSVG('hero-bot'), h('h1', { class: 'title' }, 'Word Forge'), levels, inv));
  }

  function holdToOpen(btn, fn) {
    let timer = null;
    const fill = btn.querySelector('.gear-fill');
    const start = (e) => {
      e.preventDefault();
      fill.style.transition = 'transform 2s linear';
      fill.style.transform = 'scaleX(1)';
      timer = setTimeout(fn, 2000);
    };
    const cancel = () => {
      clearTimeout(timer);
      fill.style.transition = 'none';
      fill.style.transform = 'scaleX(0)';
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', cancel);
    btn.addEventListener('pointerleave', cancel);
    btn.addEventListener('pointercancel', cancel);
  }

  // ------------------------------------------------------------------
  // A level: a list of tasks; each correct answer adds a bridge block.
  // ------------------------------------------------------------------
  function playLevel(index) {
    const level = DATA.levels[index];
    const prev = index > 0 ? DATA.levels[index - 1] : null;

    // Split the level's words so build and read use different words.
    const pool = shuffle(level.forge);
    let buildWords = pool.slice(0, 3);
    const readWords = pool.slice(3, 6);
    // One review word from the level before, if there is one.
    if (prev && !prev.locked) buildWords.push(pick(prev.forge, 1)[0]);
    else buildWords.push(pool[6] || pool[0]);
    buildWords = shuffle(buildWords);

    const tasks = [];
    buildWords.forEach((w) => tasks.push({ type: 'forge', word: w, level: level.forge.includes(w) ? level : prev }));
    readWords.forEach((w) => tasks.push({ type: 'read', word: w, level }));
    for (let i = 1; i < level.chain.length; i++) tasks.push({ type: 'chain', from: level.chain[i - 1], word: level.chain[i], level, first: i === 1 });
    pick(level.creatures, 2).forEach((w, i) => tasks.push({ type: 'creature', word: w, level, seed: Math.floor(Math.random() * 100) + i }));
    pick(level.signals, 2).forEach((s) => tasks.push({ type: 'signal', signal: s, level }));

    const total = tasks.length;
    let done = 0;

    clear();
    const home = h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => showHome() }, '🏠');
    const bridge = h('div', { class: 'bridge' });
    for (let i = 0; i < total; i++) bridge.appendChild(h('div', { class: 'slot' }));
    const bot = botSVG('bot');
    bridge.appendChild(bot);
    const stage = h('div', { class: 'stage' });
    app.appendChild(h('div', { class: 'topbar' }, home, bridge));
    app.appendChild(stage);

    const placeBot = () => { bot.style.left = `calc(${((done + 0.5) / total) * 100}% )`; };
    placeBot();

    const advance = () => {
      const slot = bridge.children[done];
      slot.classList.add('filled');
      slot.style.background = level.reward.color;
      done++;
      placeBot();
      if (done >= total) setTimeout(() => finishLevel(level), 700);
      else setTimeout(() => runTask(tasks[done]), 650);
    };

    const runTask = (t) => {
      stage.innerHTML = '';
      const runner = { forge: taskForge, chain: taskChain, read: taskRead, creature: taskCreature, signal: taskSignal }[t.type];
      runner(stage, t, advance);
    };
    runTask(tasks[0]);
  }

  function finishLevel(level) {
    state.completed[level.id] = (state.completed[level.id] || 0) + 1;
    state.blocks.push(level.reward.color);
    save();
    clear();
    beep('win');
    say(`You got the ${level.reward.name}!`);
    app.appendChild(h('div', { class: 'stage' },
      h('div', { class: 'reward-block', style: `background:${level.reward.color}` }),
      h('h1', { class: 'title' }, level.reward.name),
      h('div', { class: 'prompt' }, `Blocks: ${state.blocks.length}`),
      h('button', { class: 'btn', onclick: showHome }, 'Done')
    ));
  }

  // ---------- Task: hear a word, build it from blocks ----------
  function taskForge(stage, t, advance) {
    const target = chunksOf(t.word);
    const word = wordOf(t.word);
    buildTask(stage, {
      prompt: 'Build the word',
      word, target, start: target.map(() => null),
      tiles: shuffle(target.concat(pick(t.level.extraTiles.filter((x) => !target.includes(x)), 3))),
      level: t.level,
      advance
    });
  }

  // ---------- Task: change one block to make the next word ----------
  function taskChain(stage, t, advance) {
    const from = chunksOf(t.from), target = chunksOf(t.word);
    const changed = target.filter((c, i) => c !== from[i]);
    const extras = pick(t.level.extraTiles.filter((x) => !changed.includes(x)), 3);
    buildTask(stage, {
      prompt: 'Change one block to make',
      fromWord: wordOf(t.from),
      word: wordOf(t.word), target, start: from.slice(),
      tiles: shuffle(changed.concat(extras)),
      level: t.level,
      chain: true,
      advance
    });
  }

  function buildTask(stage, o) {
    const slots = o.start.slice();
    const tileState = o.tiles.map(() => false); // used?
    const slotFrom = slots.map(() => -1);       // which tile index filled a slot
    let hintStep = 0;
    let locked = false;

    const speakBtn = h('button', { class: 'speak-btn', 'aria-label': 'Hear the word', onclick: () => say(o.word) }, '🔊');
    const prompt = h('div', { class: 'prompt' }, o.prompt, speakBtn);
    const fromNote = o.chain ? h('div', { class: 'prompt' }, 'Now it says: ', h('b', null, o.fromWord)) : null;
    const slotRow = h('div', { class: 'slots' });
    const poolRow = h('div', { class: 'pool' });
    const fb = h('div', { class: 'feedback' });
    const hintBtn = h('button', { class: 'btn secondary small' }, '💡 Hint');

    function render() {
      slotRow.innerHTML = '';
      slots.forEach((c, i) => {
        slotRow.appendChild(h('button', {
          class: 'slot-box' + (c ? ' full' : ''),
          onclick: () => {
            if (locked || !c) return;
            emptySlot(i);
            beep('pop'); render();
          }
        }, c || ''));
      });
      poolRow.innerHTML = '';
      o.tiles.forEach((c, i) => {
        const glowing = hintStep >= 2 && nextNeeded() === i;
        poolRow.appendChild(h('button', {
          class: 'tile' + (tileState[i] ? ' used' : '') + (glowing ? ' glow' : ''),
          onclick: () => placeTile(i)
        }, c));
      });
    }
    // Take a block out of a slot and put it back in the pile.
    function emptySlot(i) {
      if (slotFrom[i] >= 0) tileState[slotFrom[i]] = false;
      else if (slots[i]) { o.tiles.push(slots[i]); tileState.push(false); } // a block that was already in the word
      slots[i] = null; slotFrom[i] = -1;
    }
    function nextNeeded() {
      const gap = slots.findIndex((c, i) => c !== o.target[i]);
      if (gap < 0) return -1;
      return o.tiles.findIndex((c, i) => !tileState[i] && c === o.target[gap]);
    }
    function placeTile(i) {
      if (locked || tileState[i]) return;
      const empty = slots.indexOf(null);
      if (empty < 0) { fb.className = 'feedback warn'; fb.textContent = 'Tap a block to take it out first.'; return; }
      slots[empty] = o.tiles[i]; slotFrom[empty] = i; tileState[i] = true;
      beep('pop'); fb.textContent = '';
      render();
      if (!slots.includes(null)) check();
    }
    async function check() {
      const right = slots.every((c, i) => c === o.target[i]);
      if (right) {
        locked = true;
        [...slotRow.children].forEach((s) => s.classList.add('right'));
        fb.className = 'feedback good'; fb.textContent = 'Yes! ' + o.word;
        beep('good');
        await say(o.word);
        o.advance();
      } else {
        beep('bad');
        slots.forEach((c, i) => {
          if (c !== o.target[i]) {
            slotRow.children[i].classList.add('wrong');
          }
        });
        fb.className = 'feedback warn'; fb.textContent = 'Close! Fix the red blocks.';
        await wait(650);
        slots.forEach((c, i) => {
          if (c !== o.target[i]) emptySlot(i);
        });
        render();
      }
    }
    hintBtn.onclick = async () => {
      hintStep++;
      addHint(o.word);
      if (hintStep === 1) { fb.className = 'feedback'; fb.textContent = 'Listen slowly…'; await say(o.word, 0.5); }
      else if (hintStep === 2) { fb.textContent = 'Look for the glowing block.'; clearWrong(); render(); }
      else { clearWrong(); const n = nextNeeded(); if (n >= 0) placeTile(n); }
    };
    function clearWrong() {
      // Remove any wrong blocks so the glowing one can go in.
      slots.forEach((c, i) => {
        if (c && c !== o.target[i]) emptySlot(i);
      });
    }

    render();
    stage.append(prompt, fromNote || '', slotRow, poolRow, h('div', { class: 'row' }, hintBtn), fb);
    setTimeout(() => say(o.word), 300);
  }

  // ---------- Task: read a real word aloud; speech-to-text checks it ----------
  function taskRead(stage, t, advance) {
    const word = wordOf(t.word);
    const hw = hintWord(t.word, t.level);
    const fb = h('div', { class: 'feedback' });
    const heard = h('div', { class: 'heard' });
    const controls = h('div', { class: 'row' });
    const prompt = h('div', { class: 'prompt' }, 'Read it out loud');
    let tries = 0;

    const useSpeech = speechSupported && state.settings.speechCheck;
    if (!useSpeech) return taskSayAndCheck(stage, t, advance, { prompt: 'Read it out loud', kind: 'read' });

    function showMic() {
      controls.innerHTML = '';
      const mic = h('button', { class: 'btn mic' }, '🎤 Read it');
      mic.onclick = async () => {
        mic.classList.add('listening'); mic.textContent = '👂 Listening…'; mic.disabled = true;
        fb.textContent = ''; heard.textContent = '';
        const r = await listenOnce(4500);
        tries++;
        if (r.error) {
          logAttempt({ word, heard: '', result: 'mic-error:' + r.error, hints: hw.step });
          // Microphone/speech not available: switch to record-and-replay for this word.
          fb.className = 'feedback warn';
          fb.textContent = r.error === 'not-allowed' ? 'The microphone is turned off. Let’s check by listening instead.' : 'Couldn’t hear. Let’s check by listening instead.';
          await wait(1400);
          stage.innerHTML = '';
          return taskSayAndCheck(stage, t, advance, { prompt: 'Read it out loud', kind: 'read' });
        }
        const text = (r.heard || '').trim();
        if (text && heardMatches(text, word)) {
          logAttempt({ word, heard: text, result: 'match', hints: hw.step, tries });
          beep('good');
          fb.className = 'feedback good'; fb.textContent = 'Yes! ' + word;
          controls.innerHTML = '';
          await say(word);
          advance();
        } else {
          logAttempt({ word, heard: text, result: 'no-match', hints: hw.step, tries });
          heard.innerHTML = '';
          heard.append(text ? h('span', null, 'I heard ', h('b', null, '“' + text + '”'), ' 🤔') : h('span', null, 'I didn’t catch that 🤔'));
          showRetry();
        }
      };
      controls.append(mic, hw.btn);
    }
    function showRetry() {
      controls.innerHTML = '';
      controls.append(
        h('button', { class: 'btn secondary', onclick: () => say(word) }, '🔊 Hear it'),
        h('button', { class: 'btn mic', onclick: () => { heard.textContent = ''; showMic(); controls.querySelector('.mic').click(); } }, '🎤 Try again'),
        h('button', { class: 'btn ghost', onclick: () => { logAttempt({ word, heard: '', result: 'self-said', hints: hw.step, tries }); beep('good'); advance(); } }, 'I said it')
      );
    }
    stage.append(prompt, hw.el, heard, controls, fb);
    showMic();
  }

  // ---------- Record yourself, hear yourself, hear the real thing, decide ----------
  function taskSayAndCheck(stage, t, advance, o) {
    const word = wordOf(t.word);
    const hw = hintWord(t.word, t.level);
    const fb = h('div', { class: 'feedback' });
    const controls = h('div', { class: 'row' });
    let myClip = null;

    function step1() {
      controls.innerHTML = '';
      if (recordSupported) {
        const rec = h('button', { class: 'btn mic' }, '🎤 Say it');
        rec.onclick = async () => {
          rec.classList.add('listening'); rec.textContent = '⏹ Done';
          let stopper = null;
          rec.onclick = () => stopper && stopper();
          try {
            myClip = await recordClip(4000, (s) => { stopper = s; });
          } catch (e) { myClip = null; }
          step2();
        };
        controls.append(rec, hw.btn);
      } else {
        controls.append(h('button', { class: 'btn', onclick: step2 }, 'I said it 👍'), hw.btn);
      }
    }
    async function step2() {
      controls.innerHTML = '';
      if (myClip) { fb.className = 'feedback'; fb.textContent = 'You said…'; await playBlob(myClip); await wait(250); }
      fb.textContent = 'It sounds like…';
      await say(word);
      fb.textContent = 'Did they match?';
      controls.append(
        h('button', { class: 'btn', onclick: () => { logAttempt({ word, heard: '', result: 'self-match:' + o.kind, hints: hw.step }); beep('good'); advance(); } }, '✓ Matched'),
        h('button', { class: 'btn secondary', onclick: () => { logAttempt({ word, heard: '', result: 'self-retry:' + o.kind, hints: hw.step }); fb.textContent = ''; step1(); } }, '↻ Try again'),
        myClip ? h('button', { class: 'btn ghost', onclick: () => playBlob(myClip) }, 'Hear me again') : ''
      );
    }
    stage.append(o.visual || '', h('div', { class: 'prompt' }, o.prompt), hw.el, controls, fb);
    step1();
  }

  // ---------- Task: read a creature's made-up name ----------
  function taskCreature(stage, t, advance) {
    taskSayAndCheck(stage, t, advance, {
      prompt: 'A wild creature! Say its name.',
      kind: 'creature',
      visual: creatureSVG(t.seed)
    });
  }

  // ---------- Task: pick the word that fits the sentence ----------
  function taskSignal(stage, t, advance) {
    const s = t.signal;
    const answer = s.options[0];
    const parts = s.text.split('___');
    const blank = h('span', { class: 'blank' }, ' ');
    const wordSpans = (txt) => txt.split(/\s+/).filter(Boolean).map((w) =>
      h('span', { class: 'w', onclick: () => { addHint(norm(w)); say(norm(w) || w); } }, w));
    const sentence = h('div', { class: 'sentence' }, wordSpans(parts[0]), blank, wordSpans(parts[1] || ''));
    const fb = h('div', { class: 'feedback' });
    let locked = false;
    const opts = h('div', { class: 'options' }, shuffle(s.options).map((opt) => {
      const b = h('button', { class: 'option' }, opt);
      b.onclick = async () => {
        if (locked || b.classList.contains('dim')) return;
        if (opt === answer) {
          locked = true;
          b.classList.add('right');
          blank.textContent = opt;
          beep('good');
          fb.className = 'feedback good'; fb.textContent = 'Signal fixed!';
          await say(s.text.replace('___', opt));
          advance();
        } else {
          beep('bad');
          b.classList.add('shake', 'dim');
          logAttempt({ word: answer, heard: opt, result: 'sentence-wrong-pick' });
          fb.className = 'feedback warn'; fb.textContent = 'Read it with that word. Does it make sense?';
        }
      };
      return b;
    }));
    stage.append(
      h('div', { class: 'prompt' }, 'Fix the broken signal. Pick the word that fits.'),
      sentence, opts,
      h('div', { class: 'prompt', style: 'font-size:16px' }, 'Tap any word to hear it.'),
      fb
    );
  }

  // ------------------------------------------------------------------
  // Parent screen
  // ------------------------------------------------------------------
  function showParent() {
    clear();
    const fmt = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

    const toggle = (label, key, note) => h('label', { class: 'toggle' },
      h('span', null, label, note ? h('div', { style: 'font-size:14px;color:var(--muted)' }, note) : ''),
      h('input', {
        type: 'checkbox', checked: state.settings[key] ? 'checked' : false,
        onchange: (e) => { state.settings[key] = e.target.checked; save(); }
      }));

    // Progress
    const progress = h('div', { class: 'card' }, h('h3', null, 'Progress'),
      h('table', null,
        h('tr', null, h('th', null, 'Level'), h('th', null, 'Pattern'), h('th', null, 'Finished')),
        DATA.levels.map((lv) => h('tr', null, h('td', null, lv.title), h('td', null, lv.pattern), h('td', null, String(state.completed[lv.id] || 0) + '×')))
      ));

    // Words that needed help
    const hintRows = Object.entries(state.hints).sort((a, b) => b[1] - a[1]).slice(0, 15);
    const hints = h('div', { class: 'card' }, h('h3', null, 'Words that needed hints'),
      hintRows.length ? h('div', { class: 'test-words' }, hintRows.map(([w, n]) => h('span', { class: 'chip' }, `${w} · ${n}`))) : h('p', null, 'None yet.'));

    // Reading log
    const resultLabel = (r) => {
      if (r === 'match') return h('span', { class: 'ok' }, 'iPad heard it ✓');
      if (r === 'no-match') return h('span', { class: 'meh' }, 'didn’t match');
      if (r === 'self-said') return h('span', { class: 'meh' }, 'tapped “I said it”');
      if (r.startsWith('self-match')) return h('span', { class: 'ok' }, 'self-check ✓');
      if (r.startsWith('self-retry')) return h('span', { class: 'meh' }, 'self-check: retry');
      if (r === 'sentence-wrong-pick') return h('span', { class: 'meh' }, 'sentence: wrong pick');
      if (r.startsWith('mic-error')) return h('span', { class: 'no' }, r.replace('mic-error:', 'mic problem: '));
      return r;
    };
    const log = h('div', { class: 'card' }, h('h3', null, 'Recent reading'),
      h('p', null, '“Heard” is what the iPad’s speech-to-text typed. Look for patterns, like the same vowel being misread.'),
      state.log.length ? h('table', null,
        h('tr', null, h('th', null, 'When'), h('th', null, 'Word'), h('th', null, 'Heard / picked'), h('th', null, 'Result')),
        state.log.slice(0, 40).map((e) => h('tr', null, h('td', null, fmt(e.t)), h('td', null, h('b', null, e.word)), h('td', null, e.heard || '—'), h('td', null, resultLabel(e.result))))
      ) : h('p', null, 'Nothing yet.'));

    const settings = h('div', { class: 'card' }, h('h3', null, 'Settings'),
      toggle('Check reading with speech-to-text', 'speechCheck',
        speechSupported ? 'Uses the iPad’s speech recognition (usually needs internet; audio may go to Apple). If off, the player records themselves and compares.' : 'Not available in this browser. Record-and-compare will be used instead.'),
      toggle('Unlock all levels', 'unlockAll', 'Includes levels marked locked in words.js (e.g. the igh level).'));

    const data = h('div', { class: 'card' }, h('h3', null, 'Data'),
      h('p', null, 'Progress is saved only on this iPad. Clearing Safari website data erases it.'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        h('button', { class: 'btn secondary small', onclick: () => {
          const txt = JSON.stringify(state);
          if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => alert('Progress copied. Paste it into a note to keep a backup.'), () => prompt('Copy this backup:', txt));
          else prompt('Copy this backup:', txt);
        } }, 'Copy backup'),
        h('button', { class: 'btn secondary small', onclick: () => {
          const txt = prompt('Paste a backup:');
          if (!txt) return;
          try { state = Object.assign(defaultState(), JSON.parse(txt)); save(); alert('Restored.'); showParent(); } catch (e) { alert('That backup didn’t work.'); }
        } }, 'Restore backup'),
        h('button', { class: 'btn secondary small', onclick: () => {
          if (confirm('Erase all progress on this iPad?')) { const s = state.settings; state = defaultState(); state.settings = s; save(); showParent(); }
        } }, 'Reset progress')
      ));

    app.appendChild(h('div', { class: 'parent' },
      h('div', { class: 'row', style: 'justify-content:space-between' },
        h('h2', null, 'Parent screen'),
        h('button', { class: 'btn small', onclick: showHome }, 'Back to game')),
      micTestCard(), progress, hints, log, settings, data
    ));
  }

  // Microphone test: read words correctly and wrongly on purpose to see
  // how well speech-to-text catches mistakes on this iPad.
  function micTestCard() {
    const misreads = {
      night: 'nit', bike: 'bik', cake: 'cak', home: 'hom', light: 'lit', kite: 'kit',
      time: 'tim', rope: 'rop', made: 'mad', tape: 'tap', note: 'not', hope: 'hop', cube: 'cub', game: 'gam'
    };
    const words = Object.keys(misreads);
    let sel = words[0];
    let mode = 'right';

    const card = h('div', { class: 'card' });
    const chipsEl = h('div', { class: 'test-words' });
    const modeEl = h('div', { class: 'row', style: 'justify-content:flex-start' });
    const out = h('div', { class: 'feedback', style: 'font-size:20px' });
    const tally = h('div', { class: 'tally' });
    const btn = h('button', { class: 'btn mic' }, '🎤 Test');

    function render() {
      chipsEl.innerHTML = '';
      words.forEach((w) => chipsEl.appendChild(h('button', { class: 'chip' + (w === sel ? ' sel' : ''), onclick: () => { sel = w; render(); } }, w)));
      modeEl.innerHTML = '';
      modeEl.append(
        h('button', { class: 'chip' + (mode === 'right' ? ' sel' : ''), onclick: () => { mode = 'right'; render(); } }, `Say it right: “${sel}”`),
        h('button', { class: 'chip' + (mode === 'wrong' ? ' sel' : ''), onclick: () => { mode = 'wrong'; render(); } }, `Say it wrong: “${misreads[sel]}”`)
      );
      const r = state.micTest.filter((x) => x.mode === 'right');
      const w = state.micTest.filter((x) => x.mode === 'wrong');
      tally.innerHTML = '';
      tally.append(
        h('div', null, h('b', null, r.length ? `${r.filter((x) => x.match).length}/${r.length}` : '–'), 'correct readings accepted'),
        h('div', null, h('b', null, w.length ? `${w.filter((x) => !x.match).length}/${w.length}` : '–'), 'wrong readings caught')
      );
    }
    btn.onclick = async () => {
      if (!speechSupported) { out.textContent = 'Speech-to-text is not available in this browser.'; return; }
      btn.classList.add('listening'); btn.textContent = '👂 Listening…'; btn.disabled = true; out.textContent = '';
      const r = await listenOnce(4000);
      btn.classList.remove('listening'); btn.textContent = '🎤 Test'; btn.disabled = false;
      if (r.error) { out.className = 'feedback warn'; out.textContent = 'Microphone problem: ' + r.error + (r.error === 'not-allowed' ? ' (allow the microphone in Settings › Safari)' : ''); return; }
      const match = !!r.heard && heardMatches(r.heard, sel);
      state.micTest.push({ word: sel, mode, heard: r.heard, match });
      save();
      const good = (mode === 'right') === match;
      out.className = 'feedback ' + (good ? 'good' : 'warn');
      out.textContent = `Heard “${r.heard || 'nothing'}” → ${match ? 'accepted' : 'not accepted'}` + (good ? ' ✓' : mode === 'right' ? ' (would have marked a right answer wrong)' : ' (missed the mistake)');
      render();
    };

    card.append(
      h('h3', null, 'Microphone test'),
      h('p', null, 'Try this before trusting the speech check. Pick a word, choose “right” or “wrong”, tap Test, and say it. Aim for 10 of each. Ideally your child does the “right” ones too, since kids’ voices are harder for it.'),
      chipsEl, modeEl,
      h('div', { class: 'row', style: 'justify-content:flex-start' }, btn,
        h('button', { class: 'btn ghost', onclick: () => { state.micTest = []; save(); out.textContent = ''; render(); } }, 'Clear results')),
      out, tally
    );
    render();
    return card;
  }

  showStart();
})();
