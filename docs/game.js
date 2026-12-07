/* Word Forge — a small phonics game for iPad.
   Everything runs in the browser. Progress is saved on this device only. */
(function () {
  'use strict';

  const DATA = window.GAME_DATA;
  const HOUSE = window.HOUSE;
  const BOSS = Object.assign({ seconds: 60, hp: 100, hpPerLevel: 0, damage: 20, healPerSecond: 1.2, strikes: 3 }, DATA.boss || {});
  const REWARD = Object.assign({ perTask: 1, noHintBonus: 1, bossWin: 15, bossTry: 3 }, DATA.rewards || {});
  const app = document.getElementById('app');
  const STORE_KEY = 'wordforge.v1';

  // ------------------------------------------------------------------
  // Saved progress (on this device only)
  // ------------------------------------------------------------------
  const defaultState = () => ({
    v: 2,
    completed: {},          // levelId -> times finished
    bank: 0,                // blocks to spend
    earned: 0,              // blocks earned all time
    owned: [],              // house items bought
    equipped: {},           // chosen wall / roof / door look
    bossWins: {},           // levelId -> wins
    bossBest: {},           // levelId -> best time in seconds
    reads: {},              // storyId -> { best, runs: [{t, wpm, sec, miss}] }
    hints: {},              // word -> hint count
    log: [],                // recent read-aloud attempts
    micTest: [],            // parent microphone test results
    settings: { mode: 'together', speechCheck: false, unlockAll: false }
  });
  let state = load();
  function load() {
    let s = null;
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) s = JSON.parse(raw); } catch (e) {}
    if (!s) return defaultState();
    const oldVersion = s.v || 1;
    s = Object.assign(defaultState(), s);
    s.settings = Object.assign(defaultState().settings, s.settings || {});
    if (oldVersion < 2) {
      // Upgrade from the first version: each finished level becomes 25 blocks to spend.
      const old = Array.isArray(s.blocks) ? s.blocks.length : 0;
      s.bank += old * 25; s.earned += old * 25;
      delete s.blocks;
      s.settings.speechCheck = false;
      s.settings.mode = 'together';
      s.v = 2;
    }
    return s;
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  function logAttempt(entry) {
    state.log.unshift(Object.assign({ t: Date.now() }, entry));
    state.log = state.log.slice(0, 300);
    save();
  }
  let taskHinted = false;   // did the current task use a hint?
  function addHint(word) {
    taskHinted = true;
    if (!word) return;
    state.hints[word] = (state.hints[word] || 0) + 1;
    save();
  }
  function earn(n) { state.bank += n; state.earned += n; save(); }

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
      if (kid == null || kid === false || kid === '') continue;
      el.appendChild(typeof kid === 'string' || typeof kid === 'number' ? document.createTextNode(String(kid)) : kid);
    }
    return el;
  }
  // Words are written "c-a-k-e"; "|" marks a syllable break: "s-u-n|s-e-t".
  const chunksOf = (w) => w.split(/[-|]/);
  const wordOf = (w) => w.replace(/[-|]/g, '');
  const syllablesOf = (w) => w.split('|').map((p) => p.replace(/-/g, ''));
  // indexes of chunks that start a new syllable (after the first)
  function sylStarts(w) {
    const out = new Set();
    let n = 0;
    w.split('|').forEach((part, i) => { if (i > 0) out.add(n); n += part.split('-').length; });
    return out;
  }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a, n) => shuffle(a).slice(0, n);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const norm = (s) => s.toLowerCase().replace(/[^a-z\s']/g, ' ').replace(/\s+/g, ' ').trim();
  const patterns = (lv) => Array.isArray(lv.pattern) ? lv.pattern : [lv.pattern];
  const patternLabel = (lv) => lv.label || patterns(lv).map((p) => p.replace('_', '–')).join(' ');

  // Which chunks of a word show a pattern (for hint highlighting).
  function patternIndexes(chunks, pattern) {
    const out = [];
    const m = /^([a-z])_e$/.exec(pattern);
    if (m) {
      if (chunks.length > 1 && chunks[chunks.length - 1] === 'e') {
        for (let i = chunks.length - 2; i >= 0; i--) {
          if (chunks[i] === m[1]) { out.push(i, chunks.length - 1); break; }
        }
      }
    } else {
      chunks.forEach((c, i) => { if (c === pattern) out.push(i); });
    }
    return out;
  }
  // Find the level whose pattern a word uses (review words come from older levels).
  // Every pattern in the word is highlighted; the first match (preferring
  // the current level) decides which pattern sound the hint plays.
  function levelForWord(chunks, preferred) {
    const order = preferred ? [preferred].concat(DATA.levels) : DATA.levels;
    let first = null;
    const idx = new Set();
    for (const lv of order) for (const p of patterns(lv)) {
      const found = patternIndexes(chunks, p);
      if (!found.length) continue;
      if (found.some((i) => idx.has(i))) continue; // already covered by an earlier pattern
      found.forEach((i) => idx.add(i));
      if (!first) first = { level: lv, pattern: p };
    }
    return first ? { level: first.level, pattern: first.pattern, idx: [...idx] }
                 : { level: preferred || DATA.levels[0], pattern: null, idx: [] };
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
  if ('speechSynthesis' in window) { chooseVoice(); speechSynthesis.onvoiceschanged = chooseVoice; }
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
  const clipBad = {};
  function playPatternSound(level, pattern) {
    if (level.sounds && pattern && level.sounds[pattern]) return say(level.sounds[pattern], 0.75);
    const fallback = () => say(level.sound || '', 0.7);
    if (!level.soundClip || clipBad[level.soundClip]) return fallback();
    return new Promise((resolve) => {
      const a = new Audio(level.soundClip);
      a.onended = resolve;
      a.onerror = () => { clipBad[level.soundClip] = true; fallback().then(resolve); };
      a.play().catch(() => { clipBad[level.soundClip] = true; fallback().then(resolve); });
    });
  }

  let actx = null;
  function beep(kind) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = { good: [523, 659, 784], win: [523, 659, 784, 1047, 784, 1047], pop: [880], hit: [180, 120], coin: [988, 1319], bad: [220, 180] }[kind] || [440];
      const step = kind === 'win' ? 0.12 : 0.08;
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = kind === 'bad' ? 'triangle' : kind === 'hit' ? 'sawtooth' : 'square';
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
  // Microphone: optional speech-to-text check, and record-and-replay
  // ------------------------------------------------------------------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speechSupported = !!SR;
  const HOMOPHONES = [
    ['night', 'knight', 'nite'], ['right', 'write', 'rite'], ['high', 'hi'], ['plane', 'plain'],
    ['made', 'maid'], ['tale', 'tail'], ['sale', 'sail'], ['rode', 'road', 'rowed'], ['main', 'mane'],
    ['pain', 'pane'], ['paid', 'payed'], ['pail', 'pale'], ['feet', 'feat'], ['seen', 'scene'],
    ['know', 'no'], ['knot', 'not'], ['sight', 'site', 'cite'], ['tide', 'tied'], ['hole', 'whole'],
    ['light', 'lite'], ['tight', 'tite'], ['cube', 'queue'], ['tee', 'tea'], ['team', 'teem']
  ];
  const sameSound = (a, b) => a === b || HOMOPHONES.some((g) => g.includes(a) && g.includes(b));

  function listenOnce(maxMs) {
    return new Promise((resolve) => {
      if (!speechSupported) return resolve({ error: 'unsupported' });
      let settled = false, rec;
      const finish = (r) => { if (!settled) { settled = true; try { rec.abort(); } catch (e) {} resolve(r); } };
      try {
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        rec = new SR();
        rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = false; rec.maxAlternatives = 1;
        rec.onresult = (e) => { const r = e.results[e.results.length - 1]; finish({ heard: r && r[0] ? r[0].transcript : '' }); };
        rec.onerror = (e) => finish({ error: e.error || 'error' });
        rec.onend = () => finish({ heard: '' });
        rec.start();
        setTimeout(() => { try { rec.stop(); } catch (e) {} }, maxMs || 4500);
        setTimeout(() => finish({ heard: '' }), (maxMs || 4500) + 2500);
      } catch (e) { finish({ error: 'start-failed' }); }
    });
  }
  function heardMatches(heard, target) {
    const words = norm(heard).split(' ').filter(Boolean);
    const filler = ['um', 'uh', 'the', 'a', 'it', 'is', 'its', "it's", 'says', 'say'];
    const core = words.filter((w) => !filler.includes(w));
    if (core.length === 0 || core.length > 2) return false;
    return core.some((w) => sameSound(w, target));
  }

  const recordSupported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  let micStream = null;
  async function recordClip(ms, onStopper) {
    if (!micStream) micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    return new Promise((resolve) => {
      const chunks = [];
      let mr;
      try { mr = new MediaRecorder(micStream); } catch (e) { return resolve(null); }
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: mr.mimeType || 'audio/mp4' }) : null);
      mr.start();
      const stop = () => { if (mr.state !== 'inactive') mr.stop(); };
      if (onStopper) onStopper(stop);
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
  // Pictures (original robot, creatures and bosses, drawn in code)
  // ------------------------------------------------------------------
  function botSVG(cls) {
    return h('div', { class: cls, html: `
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
      </svg>` });
  }
  function creatureSVG(seed) {
    const hue = [150, 280, 20, 200, 330, 60][seed % 6];
    const eyes = 1 + (seed % 3);
    let eyeSvg = '';
    for (let i = 0; i < eyes; i++) {
      const x = 75 + (i - (eyes - 1) / 2) * 26;
      eyeSvg += `<circle cx="${x}" cy="52" r="10" fill="white"/><circle cx="${x + 2}" cy="54" r="5" fill="#111"/>`;
    }
    return h('div', { class: 'creature', html: `
      <svg viewBox="0 0 150 130" width="100%" height="100%" aria-label="a creature">
        <rect x="25" y="25" width="100" height="85" rx="18" fill="hsl(${hue} 65% 55%)"/>
        <rect x="25" y="92" width="100" height="18" rx="8" fill="hsl(${hue} 55% 40%)"/>
        <rect x="35" y="10" width="14" height="22" rx="5" fill="hsl(${hue} 65% 45%)"/>
        <rect x="101" y="10" width="14" height="22" rx="5" fill="hsl(${hue} 65% 45%)"/>
        ${eyeSvg}
        <rect x="58" y="76" width="34" height="8" rx="4" fill="#1b1b2b"/>
      </svg>` });
  }
  function bossSVG(color) {
    return `<svg viewBox="0 0 200 190" width="100%" height="100%" aria-label="the boss">
      <polygon points="40,52 28,8 70,40" fill="#2b2b35"/><polygon points="160,52 172,8 130,40" fill="#2b2b35"/>
      <rect x="25" y="35" width="150" height="135" rx="26" fill="${color}" stroke="#1b1b2b" stroke-width="5"/>
      <rect x="25" y="140" width="150" height="30" rx="12" fill="rgba(0,0,0,0.22)"/>
      <line x1="55" y1="70" x2="90" y2="84" stroke="#1b1b2b" stroke-width="8" stroke-linecap="round"/>
      <line x1="145" y1="70" x2="110" y2="84" stroke="#1b1b2b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="75" cy="98" r="15" fill="#fff"/><circle cx="125" cy="98" r="15" fill="#fff"/>
      <circle cx="78" cy="101" r="7" fill="#d62828"/><circle cx="122" cy="101" r="7" fill="#d62828"/>
      <rect x="62" y="124" width="76" height="22" rx="6" fill="#1b1b2b"/>
      <polygon points="70,124 78,136 86,124" fill="#fff"/><polygon points="92,124 100,136 108,124" fill="#fff"/><polygon points="114,124 122,136 130,124" fill="#fff"/>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // Word with hint ladder: 1) split + highlight  2) pattern sound  3) word
  // ------------------------------------------------------------------
  function hintWord(raw, level) {
    const chunks = chunksOf(raw);
    const found = levelForWord(chunks, level);
    const syl = sylStarts(raw);
    const el = h('div', { class: 'big-word' }, chunks.map((c, i) => h('span', { class: 'chunk' + (found.idx.includes(i) ? ' pat' : '') + (syl.has(i) ? ' syl' : '') }, c)));
    let step = 0;
    const next = async () => {
      step = Math.min(step + 1, 3);
      addHint(wordOf(raw));
      el.classList.add('split');
      if (step === 1) beep('pop');
      // two-part words: hear each part; one-part words: hear the pattern sound
      else if (step === 2) await (syl.size ? say(syllablesOf(raw).join('... '), 0.6) : playPatternSound(found.level, found.pattern));
      else await say(wordOf(raw));
    };
    el.addEventListener('click', next);
    const btn = h('button', { class: 'btn secondary small', onclick: next }, '💡 Hint');
    return { el, btn, get step() { return step; } };
  }

  // ------------------------------------------------------------------
  // Screens
  // ------------------------------------------------------------------
  function clear() { if ('speechSynthesis' in window) speechSynthesis.cancel(); stopBossTimer(); app.innerHTML = ''; }
  const bankPill = () => h('div', { class: 'bank' }, '🧱 ', h('span', { class: 'bank-n' }, String(state.bank)));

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

    const together = state.settings.mode === 'together';
    const modeBtn = h('button', {
      class: 'mode-chip',
      onclick: () => { state.settings.mode = together ? 'solo' : 'together'; save(); beep('pop'); showHome(); }
    }, together ? '👥 Playing with a grown-up' : '🙋 Playing solo');

    const levels = h('div', { class: 'levels' }, DATA.levels.map((lv, i) => {
      const open = levelUnlocked(i);
      const done = state.completed[lv.id] || 0;
      const wins = state.bossWins[lv.id] || 0;
      return h('button', {
        class: 'level-card' + (open ? '' : ' locked'),
        style: `background:${lv.boss ? lv.boss.color : '#ff9b3d'}`,
        onclick: () => { if (open) { beep('pop'); playLevel(i); } else beep('bad'); }
      },
        h('div', { class: 'pat' }, open ? patternLabel(lv) : '🔒'),
        h('div', null, lv.title),
        h('div', { class: 'stars' }, done ? (wins ? '👑 ' : '') + '★'.repeat(Math.min(done, 5)) : open ? 'New!' : '')
      );
    }));

    app.appendChild(h('div', { class: 'home' },
      h('div', { class: 'home-top' }, bankPill(), modeBtn, gear),
      botSVG('hero-bot small-bot'),
      h('h1', { class: 'title' }, 'Word Forge'),
      h('div', { class: 'home-btns' },
        h('button', { class: 'btn house-btn', onclick: () => { beep('pop'); showHouse(); } }, '🏠 My House'),
        h('button', { class: 'btn house-btn', onclick: () => { beep('pop'); showReads(); } }, '⏱ Speed Reads')),
      levels
    ));
  }

  // ------------------------------------------------------------------
  // Speed Reads: read a short story aloud, time it, try to beat your best.
  // A grown-up taps any words he missed; score = words correct per minute.
  // ------------------------------------------------------------------
  function showReads() {
    clear();
    const stories = DATA.stories || [];
    const cards = stories.map((s) => {
      const open = levelUnlocked(s.minLevel);
      const r = state.reads[s.id];
      return h('button', {
        class: 'story-card' + (open ? '' : ' locked'),
        onclick: () => { if (open) { beep('pop'); playRead(s, 1); } else beep('bad'); }
      },
        h('div', { class: 'story-title' }, open ? s.title : '🔒 ' + s.title),
        h('div', { class: 'story-best' }, !open ? 'Finish ' + DATA.levels[s.minLevel].title + ' first' : r ? 'Best: ' + r.best + ' words/min' : 'New!'));
    });
    app.appendChild(h('div', { class: 'home' },
      h('div', { class: 'home-top' }, h('button', { class: 'icon-btn', onclick: showHome }, '⬅️'), bankPill()),
      h('h1', { class: 'title' }, 'Speed Reads'),
      h('p', { class: 'lead' }, 'Read the story out loud. Then read it again and beat your time!'),
      h('div', { class: 'story-list' }, cards)));
  }

  function playRead(story, round) {
    clear();
    const words = story.text.split(/\s+/);
    const total = 3;
    const spans = words.map((w) => h('span', { class: 'rw' }, w));
    const passage = h('div', { class: 'passage' }, spans.flatMap((s) => [s, ' ']));
    const clock = h('div', { class: 'clock' }, '0:00');
    const go = h('button', { class: 'btn' }, '▶ Go!');
    const hear = h('button', { class: 'btn secondary', onclick: () => say(story.text, 0.85) }, '🔊 Hear it first');
    const back = h('button', { class: 'icon-btn', onclick: showReads }, '⬅️');
    const bar = h('div', { class: 'read-actions' }, hear, go);
    app.appendChild(h('div', { class: 'read-screen' },
      h('div', { class: 'home-top' }, back, bankPill()),
      h('h2', null, story.title + ' · Read ' + round + ' of ' + total),
      clock, passage, bar));

    let t0 = 0, timer = null;
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    go.onclick = () => {
      if (!t0) {
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        t0 = Date.now(); beep('pop');
        hear.remove(); go.textContent = '✅ Done!'; go.classList.add('good-btn');
        timer = setInterval(() => { clock.textContent = fmt((Date.now() - t0) / 1000); }, 250);
      } else {
        clearInterval(timer);
        markMisses((Date.now() - t0) / 1000);
      }
    };

    function markMisses(seconds) {
      clear();
      const missed = new Set();
      const mspans = words.map((w, i) => h('span', {
        class: 'rw tap', onclick: (e) => {
          if (missed.has(i)) { missed.delete(i); e.currentTarget.classList.remove('miss'); }
          else { missed.add(i); e.currentTarget.classList.add('miss'); }
        }
      }, w));
      app.appendChild(h('div', { class: 'read-screen' },
        h('h2', null, 'Grown-up: tap any words he missed'),
        h('p', { class: 'lead' }, 'Great reading! Time: ' + fmt(seconds)),
        h('div', { class: 'passage' }, mspans.flatMap((s) => [s, ' '])),
        h('button', { class: 'btn', onclick: () => result(seconds, missed) }, 'Show my score')));
    }

    function result(seconds, missed) {
      clear();
      const correct = words.length - missed.size;
      const wpm = Math.round(correct * 60 / Math.max(seconds, 1));
      const rec = state.reads[story.id] || { best: 0, runs: [] };
      const prevBest = rec.best;
      const isBest = wpm > prevBest;
      rec.runs.unshift({ t: Date.now(), wpm, sec: Math.round(seconds), miss: missed.size });
      rec.runs = rec.runs.slice(0, 20);
      rec.best = Math.max(prevBest, wpm);
      state.reads[story.id] = rec;
      missed.forEach((i) => { const k = norm(words[i]); if (k) state.hints[k] = (state.hints[k] || 0) + 1; });
      const gain = 4 + (isBest && prevBest ? 6 : 0);
      earn(gain);
      beep(isBest ? 'win' : 'good');
      const cmp = !prevBest ? 'That is your first score. Now try to beat it!' : isBest ? '🎉 New best! You beat ' + prevBest + '.' : 'Your best is ' + prevBest + '. Try again!';
      const bank = bankPill();
      app.appendChild(h('div', { class: 'read-screen' },
        h('div', { class: 'home-top' }, bank),
        h('h2', null, story.title),
        h('div', { class: 'big-score' }, String(wpm)),
        h('div', { class: 'lead' }, 'words per minute'),
        h('p', { class: 'lead' }, fmt(seconds) + ' · ' + missed.size + ' missed'),
        h('p', { class: 'lead' }, cmp),
        h('p', { class: 'lead' }, '+' + gain + ' blocks'),
        h('div', { class: 'read-actions' },
          round < total ? h('button', { class: 'btn', onclick: () => playRead(story, round + 1) }, '🔁 Read again (' + (round + 1) + ' of ' + total + ')') : '',
          h('button', { class: 'btn secondary', onclick: showReads }, 'Done'))));
      popGain(bank, gain);
    }
  }

  function holdToOpen(btn, fn) {
    let timer = null;
    const fill = btn.querySelector('.gear-fill');
    const start = (e) => { e.preventDefault(); fill.style.transition = 'transform 2s linear'; fill.style.transform = 'scaleX(1)'; timer = setTimeout(fn, 2000); };
    const cancel = () => { clearTimeout(timer); fill.style.transition = 'none'; fill.style.transform = 'scaleX(0)'; };
    btn.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
  }

  // ------------------------------------------------------------------
  // A level: a list of tasks; each correct answer adds a bridge block
  // and earns blocks to spend. A boss waits at the end.
  // ------------------------------------------------------------------
  function playLevel(index) {
    const level = DATA.levels[index];
    const prev = index > 0 ? DATA.levels[index - 1] : null;

    const pool = shuffle(level.forge);
    const hasChain = level.chain && level.chain.length >= 2;
    let buildWords = pool.slice(0, hasChain ? 3 : 5);
    const readWords = pool.slice(hasChain ? 3 : 5, hasChain ? 6 : 8);
    if (prev && !prev.locked) buildWords.push(pick(prev.forge, 1)[0]);
    else buildWords.push(pool[8] || pool[0]);
    buildWords = shuffle(buildWords);

    const tasks = [];
    buildWords.forEach((w) => tasks.push({ type: 'forge', word: w, level }));
    readWords.forEach((w) => tasks.push({ type: 'read', word: w, level }));
    if (hasChain) for (let i = 1; i < level.chain.length; i++) tasks.push({ type: 'chain', from: level.chain[i - 1], word: level.chain[i], level });
    pick(level.creatures, 2).forEach((w, i) => tasks.push({ type: 'creature', word: w, level, seed: Math.floor(Math.random() * 100) + i }));
    pick(level.signals, 2).forEach((s) => tasks.push({ type: 'signal', signal: s, level }));

    const total = tasks.length;
    let done = 0, earnedRun = 0;

    clear();
    const home = h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => showHome() }, '🏠');
    const bridge = h('div', { class: 'bridge' });
    for (let i = 0; i < total; i++) bridge.appendChild(h('div', { class: 'slot' }));
    const bot = botSVG('bot');
    bridge.appendChild(bot);
    const bank = bankPill();
    const stage = h('div', { class: 'stage' });
    app.appendChild(h('div', { class: 'topbar' }, home, bridge, bank));
    app.appendChild(stage);

    const placeBot = () => { bot.style.left = `${((done + 0.5) / total) * 100}%`; };
    placeBot();

    const advance = () => {
      const gain = REWARD.perTask + (taskHinted ? 0 : REWARD.noHintBonus);
      earn(gain); earnedRun += gain;
      popGain(bank, gain);
      const slot = bridge.children[done];
      slot.classList.add('filled');
      slot.style.background = level.boss ? level.boss.color : '#ff9b3d';
      done++;
      placeBot();
      if (done >= total) setTimeout(() => finishLevel(index, earnedRun), 700);
      else setTimeout(() => runTask(tasks[done]), 650);
    };

    const runTask = (t) => {
      taskHinted = false;
      stage.innerHTML = '';
      let used = false; // a task can only count once, even if a button is tapped twice
      const once = () => { if (used) return; used = true; advance(); };
      ({ forge: taskForge, chain: taskChain, read: taskRead, creature: taskCreature, signal: taskSignal })[t.type](stage, t, once);
    };
    runTask(tasks[0]);
  }

  function popGain(bankEl, n) {
    const num = bankEl.querySelector('.bank-n');
    if (num) num.textContent = String(state.bank);
    bankEl.appendChild(h('span', { class: 'gain' }, '+' + n));
    bankEl.classList.remove('bump'); void bankEl.offsetWidth; bankEl.classList.add('bump');
    beep('coin');
    setTimeout(() => { const g = bankEl.querySelector('.gain'); if (g) g.remove(); }, 900);
  }

  function finishLevel(index, earnedRun) {
    const level = DATA.levels[index];
    state.completed[level.id] = (state.completed[level.id] || 0) + 1;
    save();
    clear();
    beep('win');
    const boss = level.boss || { name: 'Boss', color: '#ff5d6c' };
    say(`Level done! But wait... ${boss.name} is here!`);
    app.appendChild(h('div', { class: 'stage' },
      h('div', { class: 'prompt big' }, 'Level done! ', h('b', null, `+${earnedRun} 🧱`)),
      h('div', { class: 'boss-pic warn-in', html: bossSVG(boss.color) }),
      h('h1', { class: 'title' }, `${boss.name} is here!`),
      h('div', { class: 'prompt' }, `Build words fast to beat it. You have ${BOSS.seconds} seconds and ${BOSS.strikes} strikes!`),
      h('div', { class: 'row' },
        h('button', { class: 'btn boss-go', onclick: () => bossFight(index) }, '⚔️ Fight!'),
        h('button', { class: 'btn ghost', onclick: showHome }, 'Not now'))
    ));
  }

  // ------------------------------------------------------------------
  // Boss fight: a one-minute speed run. Every word built does damage;
  // the boss slowly heals; if time runs out, it runs away.
  // ------------------------------------------------------------------
  let bossTimer = null;
  function stopBossTimer() { if (bossTimer) { clearInterval(bossTimer); bossTimer = null; } }

  function bossFight(index) {
    const level = DATA.levels[index];
    const boss = level.boss || { name: 'Boss', color: '#ff5d6c' };
    // Words: this level plus every level before it.
    let words = [];
    for (let i = 0; i <= index; i++) if (!DATA.levels[i].locked || i === index) words = words.concat(DATA.levels[i].forge);
    words = shuffle(Array.from(new Set(words)));
    let wi = 0;

    clear();
    const maxHp = Math.min(BOSS.hpMax || 999, BOSS.hp + index * (BOSS.hpPerLevel || 0));
    let hp = maxHp;
    let timeLeft = BOSS.seconds;
    let hits = 0;
    let strikes = 0;
    const strikeEl = h('div', { class: 'strikes' });
    let over = false;

    const hpFill = h('div', { class: 'hp-fill' });
    const hpText = h('div', { class: 'hp-text' });
    const timeFill = h('div', { class: 'time-fill' });
    const timeText = h('div', { class: 'time-text' });
    const pic = h('div', { class: 'boss-pic', html: bossSVG(boss.color) });
    const fx = h('div', { class: 'boss-fx' });
    const area = h('div', { class: 'boss-area' });

    app.appendChild(h('div', { class: 'boss-screen' },
      h('div', { class: 'boss-head' },
        h('button', { class: 'icon-btn', onclick: () => { over = true; showHome(); } }, '🏠'),
        h('div', { class: 'boss-name' }, boss.name),
        h('div', { class: 'hp-bar' }, hpFill, hpText)),
      h('div', { class: 'boss-stage' }, h('div', { class: 'boss-wrap' }, pic, fx)),
      h('div', { class: 'boss-mid' }, h('div', { class: 'time-bar' }, timeFill, timeText), strikeEl),
      area
    ));

    const draw = () => {
      hpFill.style.width = Math.max(0, hp / maxHp * 100) + '%';
      strikeEl.innerHTML = '';
      for (let i = 0; i < BOSS.strikes; i++) strikeEl.appendChild(h('span', { class: i < strikes ? 'strike on' : 'strike' }, i < strikes ? '❌' : '⬜'));
      hpText.textContent = `❤️ ${Math.max(0, Math.ceil(hp))}`;
      timeFill.style.width = Math.max(0, timeLeft / BOSS.seconds * 100) + '%';
      timeText.textContent = `⏱️ ${Math.ceil(timeLeft)}`;
      timeFill.classList.toggle('low', timeLeft <= 10);
    };

    // countdown 3-2-1
    (async () => {
      draw();
      for (const n of ['3', '2', '1', 'GO!']) {
        area.innerHTML = '';
        area.appendChild(h('div', { class: 'countdown' }, n));
        beep(n === 'GO!' ? 'good' : 'pop');
        await wait(650);
      }
      if (over) return;
      nextWord();
      let last = performance.now();
      bossTimer = setInterval(() => {
        const now = performance.now();
        const dt = (now - last) / 1000; last = now;
        timeLeft -= dt;
        if (hp < maxHp) {
          const before = Math.ceil(hp);
          hp = Math.min(maxHp, hp + BOSS.healPerSecond * dt);
          if (Math.ceil(hp) > before && Math.random() < 0.35) floatText('+1', 'heal');
        }
        draw();
        if (timeLeft <= 0 && !over) end(false, 'time');
      }, 100);
    })();

    function floatText(t, cls) {
      const el = h('div', { class: 'float ' + cls, style: `left:${30 + Math.random() * 40}%` }, t);
      fx.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }

    function nextWord() {
      if (over) return;
      const raw = words[wi++ % words.length];
      const target = chunksOf(raw);
      const word = wordOf(raw);
      const lv = levelForWord(target, level).level;
      const extras = pick((lv.extraTiles || []).filter((x) => !target.includes(x)), 2);
      const tiles = shuffle(target.concat(extras));
      const used = tiles.map(() => false);
      let filled = 0;

      area.innerHTML = '';
      const syl = sylStarts(raw);
      const slots = h('div', { class: 'slots boss-slots' }, target.map((c, i) => h('div', { class: 'slot-box' + (syl.has(i) ? ' syl' : '') })));
      const pool = h('div', { class: 'pool' });
      tiles.forEach((c, i) => {
        const b = h('button', { class: 'tile' }, c);
        b.onclick = () => {
          if (over || used[i]) return;
          if (c === target[filled]) {
            used[i] = true; b.classList.add('used');
            const s = slots.children[filled];
            s.textContent = c; s.classList.add('full');
            filled++;
            beep('pop');
            if (filled === target.length) hit(word);
          } else {
            b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake', 'nope');
            setTimeout(() => b.classList.remove('nope'), 400);
            beep('bad');
            strikes++;
            draw();
            strikeEl.classList.remove('shake'); void strikeEl.offsetWidth; strikeEl.classList.add('shake');
            if (strikes >= BOSS.strikes) end(false, 'strikes');
          }
        };
        pool.appendChild(b);
      });
      area.append(
        h('div', { class: 'row' }, h('button', { class: 'speak-btn', onclick: () => say(word) }, '🔊'), h('div', { class: 'prompt' }, 'Build it!')),
        slots, pool
      );
      say(word);
    }

    async function hit(word) {
      hits++;
      hp -= BOSS.damage;
      [...area.querySelectorAll('.slot-box')].forEach((s) => s.classList.add('right'));
      pic.classList.remove('ouch'); void pic.offsetWidth; pic.classList.add('ouch');
      floatText('-' + BOSS.damage, 'dmg');
      beep('hit');
      draw();
      if (hp <= 0) return end(true);
      await wait(350);
      nextWord();
    }

    function end(won, why) {
      if (over) return;
      over = true;
      stopBossTimer();
      const secs = Math.round(BOSS.seconds - Math.max(0, timeLeft));
      let gain, best = false;
      if (won) {
        gain = REWARD.bossWin;
        state.bossWins[level.id] = (state.bossWins[level.id] || 0) + 1;
        if (!state.bossBest[level.id] || secs < state.bossBest[level.id]) { state.bossBest[level.id] = secs; best = true; }
      } else gain = REWARD.bossTry;
      earn(gain);
      save();
      if (won) { pic.classList.add('defeated'); beep('win'); say(`You beat ${boss.name}!`); }
      else if (why === 'strikes') { pic.classList.add('runaway'); beep('bad'); say(`Three strikes! ${boss.name} got away!`); }
      else { pic.classList.add('runaway'); beep('bad'); say(`${boss.name} ran away!`); }
      setTimeout(() => {
        clear();
        app.appendChild(h('div', { class: 'stage' },
          won ? h('div', { class: 'reward-icon' }, '👑') : h('div', { class: 'boss-pic small', html: bossSVG(boss.color) }),
          h('h1', { class: 'title' }, won ? `You beat ${boss.name}!` : why === 'strikes' ? `3 strikes! ${boss.name} got away!` : `${boss.name} ran away!`),
          h('div', { class: 'prompt big' }, won ? `Time: ${secs} seconds` + (best ? ' — new best! 🏁' : ` (best: ${state.bossBest[level.id]}s)`) : (why === 'strikes' ? 'Listen to the word, then pick each block with care.' : hits ? `You hit it ${hits} time${hits === 1 ? '' : 's'}. So close!` : 'Build words fast to hit it!')),
          h('div', { class: 'prompt big' }, h('b', null, `+${gain} 🧱`)),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: () => bossFight(index) }, won ? '⚔️ Fight again' : '⚔️ Try again'),
            h('button', { class: 'btn secondary', onclick: showHouse }, '🏠 My House'),
            h('button', { class: 'btn secondary', onclick: showHome }, 'Done'))
        ));
      }, 1300);
    }
  }

  // ---------- Task: hear a word, build it from blocks ----------
  function taskForge(stage, t, advance) {
    const target = chunksOf(t.word);
    const lv = levelForWord(target, t.level).level;
    buildTask(stage, {
      prompt: 'Build the word',
      word: wordOf(t.word), target, start: target.map(() => null), syl: sylStarts(t.word),
      tiles: shuffle(target.concat(pick((lv.extraTiles || t.level.extraTiles).filter((x) => !target.includes(x)), 3))),
      advance
    });
  }

  // ---------- Task: change one block to make the next word ----------
  function taskChain(stage, t, advance) {
    const from = chunksOf(t.from), target = chunksOf(t.word);
    const changed = target.filter((c, i) => c !== from[i]);
    buildTask(stage, {
      prompt: 'Listen. Change one block to make the new word',
      fromWord: wordOf(t.from),
      word: wordOf(t.word), target, start: from.slice(), syl: sylStarts(t.word),
      tiles: shuffle(changed.concat(pick(t.level.extraTiles.filter((x) => !changed.includes(x)), 3))),
      chain: true,
      advance
    });
  }

  function buildTask(stage, o) {
    const slots = o.start.slice();
    const tileState = o.tiles.map(() => false);
    const slotFrom = slots.map(() => -1);
    let hintStep = 0;
    let locked = false;

    const speakBtn = h('button', { class: 'speak-btn', 'aria-label': 'Hear the word', onclick: () => say(o.word) }, '🔊');
    const prompt = h('div', { class: 'prompt' }, o.prompt, speakBtn);
    const fromNote = o.chain ? h('div', { class: 'prompt' }, 'Now it says: ', h('b', null, o.fromWord)) : null;
    const slotRow = h('div', { class: 'slots' });
    const poolRow = h('div', { class: 'pool' });
    const fb = h('div', { class: 'feedback' });
    const hintBtn = h('button', { class: 'btn secondary small' }, '💡 Hint');

    function emptySlot(i) {
      if (slotFrom[i] >= 0) tileState[slotFrom[i]] = false;
      else if (slots[i]) { o.tiles.push(slots[i]); tileState.push(false); }
      slots[i] = null; slotFrom[i] = -1;
    }
    function nextNeeded() {
      const gap = slots.findIndex((c, i) => c !== o.target[i]);
      if (gap < 0) return -1;
      return o.tiles.findIndex((c, i) => !tileState[i] && c === o.target[gap]);
    }
    function render() {
      slotRow.innerHTML = '';
      slots.forEach((c, i) => {
        slotRow.appendChild(h('button', {
          class: 'slot-box' + (c ? ' full' : '') + (o.syl && o.syl.has(i) ? ' syl' : ''),
          onclick: () => { if (locked || !c) return; emptySlot(i); beep('pop'); render(); }
        }, c || ''));
      });
      poolRow.innerHTML = '';
      const glowIdx = hintStep >= 2 ? nextNeeded() : -1;
      o.tiles.forEach((c, i) => {
        poolRow.appendChild(h('button', { class: 'tile' + (tileState[i] ? ' used' : '') + (glowIdx === i ? ' glow' : ''), onclick: () => placeTile(i) }, c));
      });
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
      if (slots.every((c, i) => c === o.target[i])) {
        locked = true;
        [...slotRow.children].forEach((s) => s.classList.add('right'));
        fb.className = 'feedback good'; fb.textContent = 'Yes! ' + o.word;
        beep('good');
        await say(o.word);
        o.advance();
      } else {
        beep('bad');
        slots.forEach((c, i) => { if (c !== o.target[i]) slotRow.children[i].classList.add('wrong'); });
        fb.className = 'feedback warn'; fb.textContent = 'Close! Fix the red blocks.';
        await wait(650);
        slots.forEach((c, i) => { if (c !== o.target[i]) emptySlot(i); });
        render();
      }
    }
    hintBtn.onclick = async () => {
      hintStep++;
      addHint(o.word);
      if (hintStep === 1) { fb.className = 'feedback'; fb.textContent = 'Listen slowly…'; await say(o.word, 0.5); }
      else if (hintStep === 2) { fb.textContent = 'Look for the glowing block.'; slots.forEach((c, i) => { if (c && c !== o.target[i]) emptySlot(i); }); render(); }
      else { slots.forEach((c, i) => { if (c && c !== o.target[i]) emptySlot(i); }); const n = nextNeeded(); if (n >= 0) placeTile(n); }
    };

    render();
    stage.append(prompt, fromNote || '', slotRow, poolRow, h('div', { class: 'row' }, hintBtn), fb);
    setTimeout(() => say(o.word), 300);
  }

  // ---------- Task: read a real word aloud ----------
  function taskRead(stage, t, advance) {
    if (state.settings.mode === 'together') return taskGrownUpCheck(stage, t, advance, { kind: 'read', prompt: 'Read it to your grown-up' });
    if (speechSupported && state.settings.speechCheck) return taskSpeechCheck(stage, t, advance);
    return taskSayAndCheck(stage, t, advance, { prompt: 'Read it out loud', kind: 'read' });
  }

  // Grown-up listens and taps ✓. The word to read is shown big.
  function taskGrownUpCheck(stage, t, advance, o) {
    const word = wordOf(t.word);
    const hw = hintWord(t.word, t.level);
    const fb = h('div', { class: 'feedback' });
    let tries = 0;
    const controls = h('div', { class: 'row' },
      h('button', { class: 'btn good-btn', onclick: () => {
        logAttempt({ word, heard: '', result: 'parent-yes:' + o.kind, hints: hw.step, tries });
        beep('good'); fb.className = 'feedback good'; fb.textContent = 'Yes! ' + word;
        advance();
      } }, '✓ Got it'),
      h('button', { class: 'btn secondary', onclick: () => {
        tries++;
        logAttempt({ word, heard: '', result: 'parent-retry:' + o.kind, hints: hw.step, tries });
        beep('pop'); fb.className = 'feedback warn'; fb.textContent = 'Try again! Tap 💡 if you want help.';
      } }, '↻ Try again'),
      hw.btn
    );
    stage.append(
      o.visual || '',
      h('div', { class: 'prompt' }, o.prompt + ' 👂'),
      hw.el, controls,
      h('div', { class: 'grownup-note' }, 'Grown-up: tap ✓ when it’s read right. ',
        h('button', { class: 'link-btn', onclick: () => say(word) }, '🔊 Hear it')),
      fb
    );
  }

  // Optional (parent screen): the iPad's speech-to-text listens.
  function taskSpeechCheck(stage, t, advance) {
    const word = wordOf(t.word);
    const hw = hintWord(t.word, t.level);
    const fb = h('div', { class: 'feedback' });
    const heard = h('div', { class: 'heard' });
    const controls = h('div', { class: 'row' });
    let tries = 0;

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
          fb.className = 'feedback warn'; fb.textContent = 'Couldn’t hear. Let’s check by listening instead.';
          await wait(1400);
          stage.innerHTML = '';
          return taskSayAndCheck(stage, t, advance, { prompt: 'Read it out loud', kind: 'read' });
        }
        const text = (r.heard || '').trim();
        if (text && heardMatches(text, word)) {
          logAttempt({ word, heard: text, result: 'match', hints: hw.step, tries });
          beep('good'); fb.className = 'feedback good'; fb.textContent = 'Yes! ' + word;
          controls.innerHTML = '';
          await say(word);
          advance();
        } else {
          logAttempt({ word, heard: text, result: 'no-match', hints: hw.step, tries });
          heard.innerHTML = '';
          heard.append(text ? h('span', null, 'I heard ', h('b', null, '“' + text + '”'), ' 🤔') : h('span', null, 'I didn’t catch that 🤔'));
          controls.innerHTML = '';
          controls.append(
            h('button', { class: 'btn secondary', onclick: () => say(word) }, '🔊 Hear it'),
            h('button', { class: 'btn mic', onclick: () => { showMic(); controls.querySelector('.mic').click(); } }, '🎤 Try again'),
            h('button', { class: 'btn ghost', onclick: () => { logAttempt({ word, heard: '', result: 'self-said', hints: hw.step, tries }); beep('good'); advance(); } }, 'I said it')
          );
        }
      };
      controls.append(mic, hw.btn);
    }
    stage.append(h('div', { class: 'prompt' }, 'Read it out loud'), hw.el, heard, controls, fb);
    showMic();
  }

  // Record yourself, hear yourself, hear the real thing, decide.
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
          try { myClip = await recordClip(4000, (s) => { stopper = s; }); } catch (e) { myClip = null; }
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
    const o = { prompt: 'A wild creature! Say its name.', kind: 'creature', visual: creatureSVG(t.seed) };
    if (state.settings.mode === 'together') return taskGrownUpCheck(stage, t, advance, o);
    taskSayAndCheck(stage, t, advance, o);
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
          taskHinted = true;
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
  // My House: spend blocks
  // ------------------------------------------------------------------
  let houseTab = 'build';
  function owns(id) { return state.owned.includes(id); }
  function buy(it) {
    if (owns(it.id) || state.bank < it.cost) return false;
    state.bank -= it.cost;
    state.owned.push(it.id);
    const starter = HOUSE.starters[it.id];
    if (starter) { state.owned.push(starter); state.equipped[it.id] = starter; }
    if (['walls', 'roof', 'door'].includes(it.cat)) state.equipped[it.cat] = it.id;
    save();
    return true;
  }

  function showHouse() {
    clear();
    const scene = h('div', { class: 'house-scene', html: HOUSE.render(state) });
    const bank = bankPill();
    const tabsEl = h('div', { class: 'tabs' });
    const grid = h('div', { class: 'shop-grid' });
    const rooms = h('div', { class: 'rooms' });

    function refresh() {
      scene.innerHTML = HOUSE.render(state);
      bank.querySelector('.bank-n').textContent = String(state.bank);
      drawRooms(); drawTabs(); drawGrid();
    }
    function drawRooms() {
      rooms.innerHTML = '';
      const inside = HOUSE.items.filter((i) => i.cat === 'inside' && owns(i.id));
      const byRoom = {};
      inside.forEach((i) => { (byRoom[i.room] = byRoom[i.room] || []).push(i); });
      Object.keys(byRoom).forEach((r) => rooms.appendChild(h('div', { class: 'room' }, h('div', { class: 'room-name' }, r), h('div', { class: 'room-items' }, byRoom[r].map((i) => h('span', null, i.icon))))));
    }
    function drawTabs() {
      tabsEl.innerHTML = '';
      HOUSE.tabs.forEach(([k, label]) => tabsEl.appendChild(h('button', { class: 'tab' + (k === houseTab ? ' sel' : ''), onclick: () => { houseTab = k; beep('pop'); drawTabs(); drawGrid(); } }, label)));
    }
    function drawGrid() {
      grid.innerHTML = '';
      const list = HOUSE.items.filter((i) => i.cat === houseTab && !(i.hidden && !owns(i.id)));
      // starter looks (free) show first so they can be switched back to
      const starters = HOUSE.items.filter((i) => i.cat === houseTab && i.hidden && owns(i.id));
      starters.concat(list.filter((i) => !starters.includes(i))).sort((a, b) => a.cost - b.cost).forEach((it) => {
        const own = owns(it.id);
        const need = it.needs && !owns(it.needs) ? HOUSE.byId[it.needs] : null;
        const isLook = ['walls', 'roof', 'door'].includes(it.cat);
        const using = isLook && state.equipped[it.cat] === it.id;
        const pic = it.icon ? h('div', { class: 'item-icon' }, it.icon)
          : h('div', { class: 'item-swatch', style: `background:${it.color === 'rainbow' ? 'linear-gradient(90deg,#ff4d4d,#ffd23f,#4cd38a,#4f8ff7,#8a4fd6)' : it.color}` });
        let status, cls = 'shop-item';
        if (need) { status = `🔒 ${need.name} first`; cls += ' locked'; }
        else if (own && isLook) { status = using ? '✓ Using' : 'Use'; cls += using ? ' using' : ' owned'; }
        else if (own) { status = '✓ Got it'; cls += ' owned'; }
        else if (state.bank >= it.cost) { status = `🧱 ${it.cost}`; cls += ' can'; }
        else { status = `🧱 ${it.cost}`; cls += ' cant'; }
        const card = h('button', { class: cls }, pic, h('div', { class: 'item-name' }, it.name), h('div', { class: 'item-cost' }, status));
        card.onclick = () => {
          if (need) { beep('bad'); return; }
          if (own && isLook) { state.equipped[it.cat] = it.id; save(); beep('pop'); refresh(); return; }
          if (own) return;
          if (state.bank < it.cost) { beep('bad'); toast(`You need ${it.cost - state.bank} more 🧱`); return; }
          confirmBuy(it);
        };
        grid.appendChild(card);
      });
    }
    function toast(msg) {
      const t = h('div', { class: 'toast' }, msg);
      app.appendChild(t);
      setTimeout(() => t.remove(), 1600);
    }
    function confirmBuy(it) {
      const pic = it.icon ? h('div', { class: 'item-icon huge' }, it.icon) : h('div', { class: 'item-swatch huge', style: `background:${it.color === 'rainbow' ? 'linear-gradient(90deg,#ff4d4d,#ffd23f,#4cd38a,#4f8ff7,#8a4fd6)' : it.color}` });
      const overlay = h('div', { class: 'overlay' },
        h('div', { class: 'modal' },
          pic,
          h('div', { class: 'modal-title' }, `Buy ${it.name}?`),
          h('div', { class: 'prompt big' }, `🧱 ${it.cost}`),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: () => { overlay.remove(); if (buy(it)) { beep('win'); refresh(); scene.classList.remove('bought'); void scene.offsetWidth; scene.classList.add('bought'); } } }, 'Buy!'),
            h('button', { class: 'btn secondary', onclick: () => overlay.remove() }, 'Not now'))));
      app.appendChild(overlay);
    }

    app.appendChild(h('div', { class: 'house-screen' },
      h('div', { class: 'topbar' }, h('button', { class: 'icon-btn', onclick: showHome }, '◀'), h('div', { class: 'house-title' }, 'My House'), bank),
      scene, rooms, tabsEl, grid));
    refresh();
  }

  // ------------------------------------------------------------------
  // Parent screen
  // ------------------------------------------------------------------
  function showParent() {
    clear();
    const fmt = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
    const toggle = (label, key, note) => h('label', { class: 'toggle' },
      h('span', null, label, note ? h('div', { style: 'font-size:14px;color:var(--muted)' }, note) : ''),
      h('input', { type: 'checkbox', checked: state.settings[key] ? 'checked' : false, onchange: (e) => { state.settings[key] = e.target.checked; save(); } }));

    const progress = h('div', { class: 'card' }, h('h3', null, 'Progress'),
      h('p', null, `Blocks: ${state.bank} to spend · ${state.earned} earned in total · ${state.owned.length} house items`),
      h('table', null,
        h('tr', null, h('th', null, 'Level'), h('th', null, 'Pattern'), h('th', null, 'Finished'), h('th', null, 'Boss wins'), h('th', null, 'Best time')),
        DATA.levels.map((lv) => h('tr', null, h('td', null, lv.title), h('td', null, patternLabel(lv)), h('td', null, (state.completed[lv.id] || 0) + '×'),
          h('td', null, String(state.bossWins[lv.id] || 0)), h('td', null, state.bossBest[lv.id] ? state.bossBest[lv.id] + 's' : '—')))));

    const readRows = (DATA.stories || []).filter((s) => state.reads[s.id]);
    const reads = h('div', { class: 'card' }, h('h3', null, 'Speed Reads (words correct per minute)'),
      readRows.length ? h('table', null,
        h('tr', null, h('th', null, 'Story'), h('th', null, 'Best'), h('th', null, 'Recent')),
        readRows.map((s) => h('tr', null, h('td', null, s.title), h('td', null, String(state.reads[s.id].best)),
          h('td', null, state.reads[s.id].runs.slice(0, 6).map((r) => r.wpm).reverse().join(' → '))))) : h('p', null, 'None yet.'));

    const hintRows = Object.entries(state.hints).sort((a, b) => b[1] - a[1]).slice(0, 20);
    const hints = h('div', { class: 'card' }, h('h3', null, 'Words that needed hints'),
      hintRows.length ? h('div', { class: 'test-words' }, hintRows.map(([w, n]) => h('span', { class: 'chip' }, `${w} · ${n}`))) : h('p', null, 'None yet.'));

    const resultLabel = (r) => {
      if (r.startsWith('parent-yes')) return h('span', { class: 'ok' }, 'grown-up ✓');
      if (r.startsWith('parent-retry')) return h('span', { class: 'meh' }, 'grown-up: try again');
      if (r === 'match') return h('span', { class: 'ok' }, 'iPad heard it ✓');
      if (r === 'no-match') return h('span', { class: 'meh' }, 'iPad: didn’t match');
      if (r === 'self-said') return h('span', { class: 'meh' }, 'tapped “I said it”');
      if (r.startsWith('self-match')) return h('span', { class: 'ok' }, 'self-check ✓');
      if (r.startsWith('self-retry')) return h('span', { class: 'meh' }, 'self-check: retry');
      if (r === 'sentence-wrong-pick') return h('span', { class: 'meh' }, 'sentence: wrong pick');
      if (r.startsWith('mic-error')) return h('span', { class: 'no' }, r.replace('mic-error:', 'mic problem: '));
      return r;
    };
    const log = h('div', { class: 'card' }, h('h3', null, 'Recent reading'),
      state.log.length ? h('table', null,
        h('tr', null, h('th', null, 'When'), h('th', null, 'Word'), h('th', null, 'Heard / picked'), h('th', null, 'Result')),
        state.log.slice(0, 40).map((e) => h('tr', null, h('td', null, fmt(e.t)), h('td', null, h('b', null, e.word)), h('td', null, e.heard || '—'), h('td', null, resultLabel(e.result))))
      ) : h('p', null, 'Nothing yet.'));

    const modeSel = h('div', { class: 'row', style: 'justify-content:flex-start' },
      ['together', 'solo'].map((m) => h('button', { class: 'chip' + (state.settings.mode === m ? ' sel' : ''), onclick: () => { state.settings.mode = m; save(); showParent(); } },
        m === 'together' ? '👥 With a grown-up' : '🙋 Solo')));
    const settings = h('div', { class: 'card' }, h('h3', null, 'Reading out loud'),
      h('p', null, 'With a grown-up: you listen and tap ✓. Solo: the player records themselves, hears it back, then hears the right reading. (Also switchable on the home screen.)'),
      modeSel,
      toggle('Solo: use speech-to-text instead (experimental)', 'speechCheck',
        speechSupported ? 'Uses Apple speech recognition. It often mishears children, so it is off by default.' : 'Not available in this browser.'),
      toggle('Unlock all levels', 'unlockAll', 'Includes any level marked locked in words.js.'));

    const bonus = h('div', { class: 'card' }, h('h3', null, 'Bonus blocks'),
      h('p', null, 'Reward real-world reading (a book, a sign, a recipe).'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        [5, 10, 25].map((n) => h('button', { class: 'btn secondary small', onclick: () => { earn(n); beep('coin'); showParent(); } }, `+${n} 🧱`))));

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
          try { localStorage.setItem(STORE_KEY, txt); state = load(); save(); alert('Restored.'); showParent(); } catch (e) { alert('That backup didn’t work.'); }
        } }, 'Restore backup'),
        h('button', { class: 'btn secondary small', onclick: () => {
          if (confirm('Erase all progress, blocks and the house on this iPad?')) { const s = state.settings; state = defaultState(); state.settings = s; save(); showParent(); }
        } }, 'Reset everything')));

    app.appendChild(h('div', { class: 'parent' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', null, 'Parent screen'), h('button', { class: 'btn small', onclick: showHome }, 'Back to game')),
      progress, reads, hints, log, settings, bonus, micTestCard(), data));
  }

  function micTestCard() {
    const misreads = { night: 'nit', bike: 'bik', cake: 'cak', home: 'hom', rain: 'ran', boat: 'bot', feet: 'fet', kite: 'kit', time: 'tim', rope: 'rop', made: 'mad', note: 'not', hope: 'hop', cube: 'cub' };
    const words = Object.keys(misreads);
    let sel = words[0], mode = 'right';
    const chipsEl = h('div', { class: 'test-words' });
    const modeEl = h('div', { class: 'row', style: 'justify-content:flex-start' });
    const out = h('div', { class: 'feedback', style: 'font-size:20px' });
    const tally = h('div', { class: 'tally' });
    const btn = h('button', { class: 'btn mic small' }, '🎤 Test');
    function render() {
      chipsEl.innerHTML = '';
      words.forEach((w) => chipsEl.appendChild(h('button', { class: 'chip' + (w === sel ? ' sel' : ''), onclick: () => { sel = w; render(); } }, w)));
      modeEl.innerHTML = '';
      modeEl.append(
        h('button', { class: 'chip' + (mode === 'right' ? ' sel' : ''), onclick: () => { mode = 'right'; render(); } }, `Say it right: “${sel}”`),
        h('button', { class: 'chip' + (mode === 'wrong' ? ' sel' : ''), onclick: () => { mode = 'wrong'; render(); } }, `Say it wrong: “${misreads[sel]}”`));
      const r = state.micTest.filter((x) => x.mode === 'right'), w = state.micTest.filter((x) => x.mode === 'wrong');
      tally.innerHTML = '';
      tally.append(
        h('div', null, h('b', null, r.length ? `${r.filter((x) => x.match).length}/${r.length}` : '–'), 'correct readings accepted'),
        h('div', null, h('b', null, w.length ? `${w.filter((x) => !x.match).length}/${w.length}` : '–'), 'wrong readings caught'));
    }
    btn.onclick = async () => {
      if (!speechSupported) { out.textContent = 'Speech-to-text is not available in this browser.'; return; }
      btn.classList.add('listening'); btn.textContent = '👂 Listening…'; btn.disabled = true; out.textContent = '';
      const r = await listenOnce(4000);
      btn.classList.remove('listening'); btn.textContent = '🎤 Test'; btn.disabled = false;
      if (r.error) { out.className = 'feedback warn'; out.textContent = 'Microphone problem: ' + r.error; return; }
      const match = !!r.heard && heardMatches(r.heard, sel);
      state.micTest.push({ word: sel, mode, heard: r.heard, match }); save();
      const good = (mode === 'right') === match;
      out.className = 'feedback ' + (good ? 'good' : 'warn');
      out.textContent = `Heard “${r.heard || 'nothing'}” → ${match ? 'accepted' : 'not accepted'}` + (good ? ' ✓' : mode === 'right' ? ' (would mark a right answer wrong)' : ' (missed the mistake)');
      render();
    };
    const card = h('div', { class: 'card' },
      h('h3', null, 'Microphone test (only matters for solo speech-to-text)'),
      chipsEl, modeEl,
      h('div', { class: 'row', style: 'justify-content:flex-start' }, btn, h('button', { class: 'btn ghost', onclick: () => { state.micTest = []; save(); out.textContent = ''; render(); } }, 'Clear')),
      out, tally);
    render();
    return card;
  }

  showStart();
})();
