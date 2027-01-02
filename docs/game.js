/* Word Forge — a small phonics game for iPad.
   Progress saves locally first. Parents can opt in to cloud backups. */
(function () {
  'use strict';

  const DATA = window.GAME_DATA;
  const HOUSE = window.HOUSE;
  const BOSS = Object.assign({ seconds: 60, hp: 100, hpPerLevel: 0, damage: 20, strikes: 3 }, DATA.boss || {});
  const REWARD = Object.assign({ perTask: 1, noHintBonus: 1, bossWin: 15, bossTry: 3 }, DATA.rewards || {});
  const app = document.getElementById('app');
  const STORE_KEY = 'wordforge.v1';
  const readWorlds = window.ReadWorlds?.supports(DATA.stories) && getComputedStyle(document.documentElement).getPropertyValue('--read-worlds')
    ? window.ReadWorlds : null;
  // Mixed-version or partial downloads can still use the original layout.
  const chapterPlay = window.ChapterPlay && getComputedStyle(document.documentElement).getPropertyValue('--chapter-play')
    ? window.ChapterPlay : null;

  // ------------------------------------------------------------------
  // Local progress and optional parent backups
  // ------------------------------------------------------------------
  const defaultState = () => ({
    v: 2,
    completed: {},          // levelId -> times finished
    bank: 0,                // blocks to spend
    earned: 0,              // blocks earned all time
    owned: [],              // house items bought
    equipped: {},           // chosen wall / roof / door look
    bossWins: {},           // levelId -> wins
    battles: {},            // unfinished fights, keyed by level
    comebacks: {},          // first comeback chest per boss
    bossBest: {},           // levelId -> best time in seconds
    reads: {},              // storyId -> { best, runs: [{t, wpm, sec, miss}] }
    hints: {},              // word -> hint count
    log: [],                // recent read-aloud attempts
    micTest: [],            // parent microphone test results
    chests: { wood: 0, silver: 0, gold: 0 }, // unopened chests
    collection: {},         // itemId -> how many found
    skin: 'classic',        // robot skin in use
    pet: null,              // pet following the robot
    daily: null,            // today's quests
    weekly: null,           // this week's quests
    streak: { count: 0, best: 0, last: null }, // days in a row
    opened: 0,              // chests opened
    lootIntro: false,       // welcome chests given
    nextLegend: true,       // the next chest opened holds a Legendary (first chest, or set by a parent)
    settings: { mode: 'together', speechCheck: false, unlockAll: false }
  });
  let lastSaved;
  let state = load();
  function load() {
    let s = null;
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) s = JSON.parse(raw); } catch (e) {}
    if (!s) return defaultState();
    return migrate(s);
  }
  function migrate(s) {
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
  // An import is deliberately stricter than normal startup migration. Never
  // send pasted data through load(), which falls back to a new game.
  const UNDO_KEY = STORE_KEY + '.beforeRestore';
  function parseBackup(raw) {
    const check = ok => { if (!ok) throw Error('Invalid game backup'); };
    const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    const count = x => Number.isSafeInteger(x) && x >= 0;
    const text = x => typeof x === 'string';
    const records = a => Array.isArray(a) && a.every(obj);
    check(text(raw) && raw.length <= 4000000);
    const s = JSON.parse(raw, (key, value) => {
      check(!['__proto__','prototype','constructor'].includes(key));
      check(typeof value !== 'number' || Number.isFinite(value));
      return value;
    });
    check(obj(s) && obj(s.completed) && obj(s.settings));
    if (s.v === 2) {
      check(count(s.bank) && count(s.earned) && Array.isArray(s.owned) && s.owned.every(text));
      check(obj(s.reads) && obj(s.bossWins) && obj(s.collection) && obj(s.chests));
      check(['wood','silver','gold'].every(k => count(s.chests[k])));
    } else {
      check((s.v === 1 || s.v === undefined) && Array.isArray(s.blocks));
      check(!('bank' in s) && !('owned' in s) && !('earned' in s));
    }
    for (const key of ['completed','hints','collection','chests','bossWins']) {
      if (key in s) check(obj(s[key]) && Object.values(s[key]).every(count));
    }
    for (const key of ['equipped','battles','comebacks','bossBest','reads','streak','giants','action','sessionLog','quiz','recent','session','arcade','path','silly','dash','review','adapt','everyday','custom','medals','places','minis','comics']) {
      if (key in s) check(obj(s[key]));
    }
    if ('stats' in s && window.Track) check(window.Track.valid(s.stats));
    for (const p of Object.values(s.places || {})) {
      check(obj(p) && count(p.done) && count(p.earned) && count(p.mistakes) && Number.isFinite(p.t) && records(p.tasks) && p.tasks.length <= 60);
      check(p.tasks.every(t => text(t.type) && [t.word, t.from, t.signal].every(x => x === undefined || text(x)) && (t.spell === undefined || (Array.isArray(t.spell) && t.spell.every(text)))));
    }
    check(Object.values(s.medals || {}).every((n) => [0, 1, 2].includes(n)));
    for (const e of Object.values(s.review || {})) check(obj(e) && count(e.step) && text(e.due) && (!('done' in e) || text(e.done)));
    for (const e of Object.values(s.everyday || {})) check(obj(e) && count(e.b) && count(e.m) && text(e.last) && (!('as' in e) || text(e.as)) && (!('r' in e) || count(e.r)));
    for (const [word, c] of Object.entries(s.custom || {})) check(/^[a-z']{2,16}$/.test(word) && obj(c) && text(c.as));
    if (s.adapt) {
      const nums = a => Array.isArray(a) && a.length === 3 && a.every(count);
      check(obj(s.adapt.skills) && text(s.adapt.last) && /^[01]{0,40}$/.test(s.adapt.last));
      for (const k of Object.values(s.adapt.skills)) {
        check(obj(k) && [0, 1, 2].includes(k.tier) && nums(k.now) && Array.isArray(k.rounds) && k.rounds.every(nums) && Array.isArray(k.words) && k.words.every(text));
      }
    }
    for (const key of ['playerName','mode','voiceURI','voiceName']) {
      if (key in s.settings) check(text(s.settings[key]));
    }
    for (const key of ['pet','skin','aura']) if (s[key] != null) check(text(s[key]));
    for (const key of ['daily','weekly']) {
      const q = s[key];
      if (q !== null && q !== undefined) check(obj(q) && records(q.quests) && q.quests.every(t => text(t.ev) && text(t.text)));
    }
    for (const r of Object.values(s.reads || {}).concat(Object.values(s.minis || {}))) {
      check(obj(r) && count(r.best) && records(r.runs) && (r.kept === undefined || [0, 1, 2, 3].includes(r.kept)) && (r.first === undefined || count(r.first)) && r.runs.every(run => count(run.wpm) && count(run.miss) && Number.isFinite(run.t)));
    }
    for (const c of Object.values(s.comics || {})) {
      check(obj(c) && [c.at, c.reads, c.secs, c.quick].every(count) && Array.isArray(c.ends) && c.ends.every(text) && obj(c.ans) && obj(c.taps) && Object.values(c.taps).every(count));
      check((c.end === undefined || text(c.end)) && Object.values(c.ans).every(a => obj(a) && count(a.wrong) && Array.isArray(a.pick) && a.pick.every(text)));
    }
    for (const b of Object.values(s.battles || {})) {
      check(obj(b) && Number.isFinite(b.hp) && Array.isArray(b.tricky) && b.tricky.every(text) && (b.best === undefined || count(b.best)));
    }
    for (const key of ['giants','action']) if (s[key]) check(Object.values(s[key]).every(obj));
    for (const giant of Object.values(s.giants || {})) {
      if ('villainCard' in giant) check(typeof giant.villainCard === 'boolean' && (!giant.villainCard || (count(giant.wins) && giant.wins > 0)));
    }
    if ('log' in s) check(records(s.log) && s.log.every(e => text(e.word) && text(e.result) && (!e.heard || text(e.heard)) && (!e.chose || text(e.chose)) && Number.isFinite(e.t)));
    for (const last of Object.values(s.recent || {})) {
      check(obj(last));
      for (const key of ['words','creatures','signals']) if (key in last) check(Array.isArray(last[key]) && last[key].every(text));
    }
    if ('micTest' in s) check(records(s.micTest));
    if ('codes' in s) check(records(s.codes) && s.codes.every(c => text(c.code)));
    const next = migrate(s);
    check(count(next.bank) && count(next.earned));
    return next;
  }
  function preview(s) {
    return Object.values(s.completed).filter(Boolean).length + ' levels · ' + s.bank + ' blocks · ' +
      s.owned.length + ' house items · ' + Object.keys(s.reads).length + ' stories';
  }
  function restoreBackup(raw, cloud = false) {
    let next;
    try { next = parseBackup(raw); }
    catch { alert('This is not a complete, supported Word Forge backup. Your progress is unchanged.'); return false; }
    if (cloud) {
      next.settings.playerName = state.settings.playerName || '';
      next.micTest = state.micTest;
      for (const k of ['voiceURI','voiceName']) if (k in state.settings) next.settings[k] = state.settings[k];
    }
    if (!confirm('Replace progress on this device?\n\nCurrent\n' + preview(state) +
        '\n\nBackup\n' + preview(next) + '\n\nA copy of the current save will be kept on this device.')) return false;
    let before;
    try {
      before = localStorage.getItem(STORE_KEY);
      if (!before || before !== lastSaved) throw Error('Save changed');
      localStorage.setItem(UNDO_KEY, before);
      if (localStorage.getItem(UNDO_KEY) !== before) throw Error('No undo copy');
      window.ForgeCloud?.pause();
      persist(next);
      state = next;
    } catch {
      alert('Could not restore safely. Check storage space, close other game tabs and try again.'); return false;
    }
    try {
      initLoot();
      showParent();
    } catch {
      // A malformed extension field must not leave a broken save installed.
      try { persist(JSON.parse(before)); state = migrate(JSON.parse(before)); showParent(); }
      catch { alert('Restore failed. Your previous save is kept in Data → Undo restore.'); return false; }
      alert('This backup could not be opened. Your previous progress was restored.');
      return false;
    }
    alert('Progress restored. You can undo this in Data on this device.');
    return true;
  }
  function persist(next) {
    const raw = JSON.stringify(next);
    localStorage.setItem(STORE_KEY, raw);
    lastSaved = raw;
    // A backup failure must never turn a successful purchase into a failed one.
    try { window.ForgeCloud?.changed(raw); } catch {}
  }
  function save() { try { persist(state); } catch (e) {} }
  function logAttempt(entry) {
    state.log.unshift(Object.assign({ t: Date.now() }, entry));
    state.log = state.log.slice(0, 300);
    save();
  }
  let taskHinted = false;   // did the current task use a hint?
  let taskRetried = false;  // did a grown-up ask him to try the word again?
  let taskWrong = 0;        // wrong builds of the current word
  let taskTried = [];       // the wrong blocks he put in, one entry per try (track.js)
  let taskHints = 0;        // hints taken on the current word
  const comeBack = (word) => window.WordReview?.miss(state, word, dayKey()); // spaced review (review.js)
  function addHint(word) {
    taskHinted = true;
    taskHints++;
    if (!word) return;
    state.hints[word] = (state.hints[word] || 0) + 1;
    comeBack(word);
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
  // The iPad lists a downloaded Enhanced voice under the same name as the basic one
  // ("Nathan"); only its voiceURI (…enhanced… / …premium… / …compact…) tells them apart.
  const NOVELTY_VOICES = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|princess|junior|ralph|fred|kathy|agnes|bruce|vicki|victoria|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)\b/i;
  function voiceQuality(v) {
    const id = (v.voiceURI || '') + ' ' + v.name;
    if (/premium/i.test(id)) return 3;
    if (/enhanced|neural/i.test(id)) return 2;
    return 1;
  }
  const voiceQualityLabel = (q) => (q === 3 ? 'Premium' : q === 2 ? 'Enhanced' : 'basic');
  function readingVoices() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices()
      .filter((v) => /^en/i.test(v.lang) && !NOVELTY_VOICES.test(v.name))
      .sort((a, b) => voiceQuality(b) - voiceQuality(a) || /en-US/i.test(b.lang) - /en-US/i.test(a.lang) || a.name.localeCompare(b.name));
  }
  function chooseVoice() {
    if (!('speechSynthesis' in window)) return;
    const vs = readingVoices();
    const chosen = (state.settings.voiceURI && vs.find((v) => v.voiceURI === state.settings.voiceURI)) ||
                   (state.settings.voiceName && vs.find((v) => v.name === state.settings.voiceName));
    voice = chosen ||
            vs.find((v) => voiceQuality(v) > 1 && /en-(US|CA|GB|AU)/i.test(v.lang)) ||
            vs.find((v) => /samantha|ava|allison|karen|daniel/i.test(v.name)) ||
            vs.find((v) => /en-(US|CA)/i.test(v.lang)) || vs[0] || null;
  }
  if ('speechSynthesis' in window) { chooseVoice(); speechSynthesis.onvoiceschanged = chooseVoice; }
  // Say something. A single word with a studio file or recording plays that;
  // if the file fails, the iPad voice says it instead.
  let activeWord = null;
  function stopWord() {
    if (!activeWord) return;
    activeWord.cancelled = true;
    activeWord.source?.stop();
    activeWord = null;
  }
  async function speakWord(text, rate) {
    stopWord();
    const word = String(text).trim().toLowerCase();
    const wordKey = 'word.' + word;
    const clip = window.wordAudio?.get(word);
    if (clip || hasAudio(wordKey)) {
      const session = {
        started(id, source) { this.source = source; },
        speed: rate === 0.5 ? 0.78 : 1
      };
      activeWord = session;
      if (hasAudio(wordKey) && await playLine(wordKey, null, rate, session)) return;
      if (session.cancelled) return;
      if (clip && await playDecoded(wordKey, clip, session)) return;
      if (session.cancelled) return;
    }
    return speakTTS(text, rate);
  }
  let finishSpeech;
  function speakTTS(text, rate) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) return resolve();
      try {
        finishSpeech?.();
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.lang = (voice && voice.lang) || 'en-US';
        u.rate = rate || 0.85;
        const finish = () => {
          if (finishSpeech === finish) finishSpeech = null;
          clearTimeout(timeout);
          resolve();
        };
        const timeout = setTimeout(() => {
          if (finishSpeech === finish) speechSynthesis.cancel();
          finish();
        }, 3500 + text.length * 180);
        finishSpeech = u.onend = u.onerror = finish;
        speechSynthesis.speak(u);
      } catch (e) { resolve(); }
    });
  }
  const clipBad = {};
  // A parent recording of sound.<pattern> wins; otherwise the studio hint for this level's pattern.
  function patternKey(level, pattern) {
    if (!pattern) return null;
    if (hasAudio('sound.' + pattern)) return 'sound.' + pattern;
    return hasAudio('sound.' + level.id + '.' + pattern) ? 'sound.' + level.id + '.' + pattern : null;
  }
  function playPatternSound(level, pattern) {
    if (!patternKey(level, pattern) && level.sounds?.[pattern]) return say(level.sounds[pattern], 0.75);
    return runPrompt(() => playPattern(level, pattern));
  }
  function playPattern(level, pattern) {
    const session = speaking = wordHighlighter([], () => null);
    const key = patternKey(level, pattern);
    if (key) return playLine(key, level.sounds?.[pattern] || level.sound, undefined, session);
    const fallback = () => session.cancelled ? Promise.resolve() : speakTTS(level.sound || '', 0.7);
    if (!level.soundClip || clipBad[level.soundClip]) return fallback();
    return new Promise((resolve) => {
      const a = new Audio(level.soundClip);
      session.stop = () => { session.cancelled = true; a.pause(); resolve(); };
      a.onended = resolve;
      a.onerror = () => { clipBad[level.soundClip] = true; fallback().then(resolve); };
      a.play().catch(() => { clipBad[level.soundClip] = true; fallback().then(resolve); });
    });
  }

  // ------------------------------------------------------------------
  // Audio lines. For each line the game plays, in order:
  //   1. a recording made on the parent screen (kept on this iPad)
  //   2. a studio file listed in audio/manifest.js (random pick if several)
  //   3. the iPad voice reading the fallback text
  // Files and recordings play through Web Audio so they still work
  // after animations and timers (iPad blocks plain <audio> there).
  // ------------------------------------------------------------------
  const AUDIO_FILES = window.AUDIO_FILES || {};
  const ANNOUNCER = [
    ['announce.common', 'Common!'],
    ['announce.rare', 'Rare!'],
    ['announce.epic', 'Epic!'],
    ['announce.legendary', 'Legendary!'],
    ['announce.mythic', 'Mythic!'],
    ['announce.boss_incoming', 'Boss incoming!'],
    ['announce.boss_defeated', 'Boss defeated!'],
    ['announce.comeback', 'Comeback King!'],
    ['announce.quest_complete', 'Quest complete!'],
    ['announce.level_complete', 'Level complete!'],
    ['announce.unstoppable', 'Unstoppable!'],
    ['announce.new_best', 'New best!']
  ];
  const clipCache = {};   // key -> Blob recorded on the parent screen
  const decoded = {};     // key or file -> decoded AudioBuffer
  const badFile = {};
  let clipDB = null;

  function openClipDB() {
    if (clipDB) return Promise.resolve(clipDB);
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('wordforge-audio', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('clips');
        req.onsuccess = () => { clipDB = req.result; resolve(clipDB); };
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }
  async function loadClips() {
    const db = await openClipDB();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const store = db.transaction('clips').objectStore('clips');
        const req = store.openCursor();
        req.onsuccess = () => {
          const c = req.result;
          if (!c) return resolve();
          clipCache[c.key] = c.value;
          c.continue();
        };
        req.onerror = () => resolve();
      } catch (e) { resolve(); }
    });
  }
  async function saveClip(key, blob) {
    clipCache[key] = blob;
    delete decoded['clip:' + key];
    const db = await openClipDB();
    if (!db) return;
    try { db.transaction('clips', 'readwrite').objectStore('clips').put(blob, key); } catch (e) {}
  }
  async function deleteClip(key) {
    delete clipCache[key];
    delete decoded['clip:' + key];
    const db = await openClipDB();
    if (!db) return;
    try { db.transaction('clips', 'readwrite').objectStore('clips').delete(key); } catch (e) {}
  }

  const hasRecording = (key) => !!clipCache[key];
  const studioFiles = (key) => (AUDIO_FILES[key] || []).filter((f) => !badFile[f]);
  const hasAudio = (key) => hasRecording(key) || studioFiles(key).length > 0;
  function audioSource(key) { return hasRecording(key) ? 'mine' : studioFiles(key).length ? 'studio' : 'voice'; }

  async function playDecoded(id, getArrayBuffer, preview) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') await actx.resume();
      let buf = decoded[id];
      if (!buf) {
        const ab = await getArrayBuffer();
        buf = await new Promise((res, rej) => actx.decodeAudioData(ab, res, rej));
        if (!id.startsWith('word.') && !id.startsWith('audio/sentence/')) decoded[id] = buf;
      }
      if (preview?.cancelled) return false;
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      await new Promise((resolve) => {
        const s = actx.createBufferSource();
        s.buffer = buf;
        if (preview?.speed) s.playbackRate.value = preview.speed;
        s.connect(actx.destination);
        const timeout = preview ? null : setTimeout(resolve, buf.duration * 1000 + 300);
        s.onended = () => { clearTimeout(timeout); resolve(); };
        const start = actx.currentTime;
        s.start(start);
        if (preview) preview.started(id, s, start);
      });
      return true;
    } catch (e) { return false; }
  }
  const blobBuffer = (blob) => (blob.arrayBuffer ? blob.arrayBuffer() : new Response(blob).arrayBuffer());

  // Play one line. keys: a key or a list to try in order. fallback: text for the iPad voice (or null for silence).
  // Returns true if a recording or file played, false if it fell back to the iPad voice (or silence).
  async function playLine(keys, fallback, rate, preview) {
    for (const key of [].concat(keys)) {
      if (clipCache[key] && await playDecoded('clip:' + key, () => blobBuffer(clipCache[key]), preview)) return true;
      // try each studio take until one plays; broken files are skipped from then on
      for (const f of shuffle(studioFiles(key))) {
        if (preview?.cancelled) return false;
        if (await playDecoded(f, () => fetch(f).then((r) => { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }), preview)) return true;
        if (preview?.cancelled) return false;
        badFile[f] = true;
      }
    }
    if (fallback && !preview?.cancelled) await speakTTS(fallback, rate);
    return false;
  }
  // Announcer lines that only play when a recording or studio file exists (no robot voice mid-game).
  // Narration is scoped to the current activity. Timers never start a second
  // voice over a recording, and changing screens invalidates pending decodes.
  const VOICE_GAP = 750;
  let narration = Promise.resolve(), voiceEpoch = 0, speaking = null;
  let lastLine = -Infinity, lastPrompt = -Infinity, promptPlayback = Promise.resolve();
  function interruptSpeech() {
    voiceEpoch++;
    narration = Promise.resolve();
    speaking?.stop();
    speaking = null;
    stopWord();
    promptPlayback = Promise.resolve();
    lastLine = lastPrompt = -Infinity;
    finishSpeech?.();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function narrate(keys, fallback, valid = () => true) {
    const epoch = voiceEpoch;
    const run = async () => {
      if (epoch !== voiceEpoch) return;
      await promptPlayback;
      if (epoch !== voiceEpoch) return;
      const delay = Math.max(lastPrompt,lastLine) + VOICE_GAP - performance.now();
      if (delay > 0) await wait(delay);
      if (epoch !== voiceEpoch || !valid()) return;
      const session = speaking = wordHighlighter([], () => null);
      try {
        await playLine(keys, fallback, undefined, session);
      } finally {
        if (speaking === session) {
          speaking = null;
          lastLine = performance.now();
        }
      }
    };
    narration = narration.then(run).catch(e => console.warn('Voice unavailable', e));
    return narration;
  }
  function announce(key) { if (hasAudio(key)) return narrate(key, null); }
  // Play the first recorded line among keys; say nothing (and add no pause) if none is recorded.
  function narrateRecorded(keys, valid) { const k = [].concat(keys).filter(hasAudio); return k.length ? narrate(k, null, valid) : Promise.resolve(); }
  async function afterNarration(valid, run) {
    const epoch = voiceEpoch;
    const pending = narration;
    await pending;
    const delay = lastLine + VOICE_GAP - performance.now();
    if (delay > 0) await wait(delay);
    if (epoch === voiceEpoch && pending === narration && valid()) return run();
  }
  function say(text, rate) {
    return runPrompt(() => speakWord(text,rate));
  }
  function runPrompt(play) {
    interruptSpeech();
    const epoch = voiceEpoch;
    promptPlayback = play().finally(() => {
      if (epoch === voiceEpoch) lastPrompt = performance.now();
    });
    return promptPlayback;
  }


  // Every sound a parent can record, grouped for the recording screen.
  function recordableLines() {
    const sounds = [], seen = new Set();
    DATA.levels.forEach((lv) => patterns(lv).forEach((p) => {
      if (seen.has(p)) return;
      seen.add(p);
      const text = (lv.sounds && lv.sounds[p]) || lv.sound || p;
      sounds.push({ key: 'sound.' + p, label: p.replace('_', '-'), text, max: 6000 });
    }));
    return [
      { title: 'Phonics sounds', note: 'Say the sound the way his teacher does. These play on the 2nd hint.', lines: sounds },
      { title: 'Announcer', note: 'Go big! These play when chests open, bosses fall and quests finish.', lines: ANNOUNCER.map(([key, text]) => ({ key, label: text, text, max: 5000 })) },
      { title: 'Boss intros', note: 'Plays when a boss shows up.', lines: DATA.levels.filter((l) => l.boss).map((l) => ({ key: 'boss.' + l.id, label: l.boss.name, text: `${l.boss.name} is here!`, max: 6000 })) },
      { title: 'Stories', note: 'Read the story at a steady pace. Plays on "Hear it first".', lines: (DATA.stories || []).map((s) => ({ key: 'story.' + s.id, label: s.title, text: s.text, max: 60000 })) }
    ];
  }

  // ---------- Parent: voice and recordings screen ----------
  function showVoiceStudio() {
    clear();
    const voices = readingVoices();
    const goodVoices = voices.filter((v) => voiceQuality(v) > 1);
    const pickEl = h('select', {
      class: 'voice-select',
      onchange: (e) => {
        const v = voices.find((x) => x.voiceURI === e.target.value);
        state.settings.voiceURI = v ? v.voiceURI : '';
        state.settings.voiceName = v ? v.name : '';
        save(); chooseVoice(); say('Hi! Let\'s build the word night.');
      }
    },
      h('option', { value: '' }, 'Automatic'),
      voices.map((v) => h('option', {
        value: v.voiceURI,
        selected: (state.settings.voiceURI ? state.settings.voiceURI === v.voiceURI : state.settings.voiceName === v.name) ? 'selected' : false
      }, `${v.name} · ${voiceQualityLabel(voiceQuality(v))} (${v.lang})`)));
    const voiceCard = h('div', { class: 'card' },
      h('h3', null, 'Reading voice'),
      h('p', null, 'Michael reads downloaded words and completed sentences. The iPad voice covers missing recordings.'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        pickEl,
        h('button', { class: 'btn secondary small', onclick: () => say('Hi! Let\'s build the word night. N, igh, t. Night!') }, '▶ Test'),
        h('button', { class: 'btn secondary small', onclick: () => showVoiceStudio() }, '↻ Refresh list')),
      !voices.length ? h('p', { class: 'meh' }, 'No English voices found yet. Tap Refresh in a moment.')
        : goodVoices.length ? h('p', { class: 'ok' }, `Found ${goodVoices.length} Enhanced/Premium voice${goodVoices.length === 1 ? '' : 's'}: they are at the top of the list.`)
        : h('p', { class: 'meh' }, 'No Enhanced or Premium voice is visible to the game yet. After downloading one, restart the iPad, then fully close and reopen the game. (Novelty voices like Bubbles are hidden.)'));

    const srcLabel = { mine: '🎙 Your recording', studio: '🎧 Studio file', voice: '🗣 iPad voice' };
    let recording = null;
    const groups = recordableLines().map((g) => h('div', { class: 'card' },
      h('h3', null, g.title),
      h('p', null, g.note),
      h('div', { class: 'rec-list' }, g.lines.map((ln) => {
        const src = h('span', { class: 'rec-src' });
        const del = h('button', { class: 'btn ghost small' }, '🗑');
        const rec = h('button', { class: 'btn secondary small' }, '● Record');
        const refresh = () => {
          const s = audioSource(ln.key);
          src.textContent = srcLabel[s];
          src.className = 'rec-src ' + s;
          del.style.display = s === 'mine' ? '' : 'none';
        };
        del.onclick = async () => { await deleteClip(ln.key); beep('pop'); refresh(); };
        rec.onclick = async () => {
          if (recording) { recording(); return; }
          rec.textContent = '■ Stop'; rec.classList.add('recording');
          let stopper = null;
          recording = () => stopper && stopper();
          try {
            const blob = await recordClip(ln.max, (s) => { stopper = s; });
            if (blob) { await saveClip(ln.key, blob); beep('good'); }
          } catch (e) { alert('The microphone is not available. Allow it in Settings → Safari → Microphone.'); }
          recording = null;
          rec.textContent = '● Record'; rec.classList.remove('recording');
          refresh();
        };
        refresh();
        return h('div', { class: 'rec-row' },
          h('div', { class: 'rec-main' },
            h('div', { class: 'rec-label' }, ln.label),
            h('div', { class: 'rec-text' }, ln.text.length > 90 ? ln.text.slice(0, 90) + '…' : ln.text),
            src),
          h('div', { class: 'rec-btns' },
            h('button', { class: 'btn secondary small', onclick: () => playLine(ln.key, ln.text) }, '▶'),
            rec, del));
      }))));

    app.appendChild(h('div', { class: 'parent' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', null, 'Voices & sounds'), h('button', { class: 'btn small', onclick: showParent }, 'Back')),
      voiceCard,
      h('div', { class: 'card' }, h('h3', null, 'How sounds are chosen'),
        h('p', null, 'Each sound plays your recording if there is one, then a studio file (see docs/audio/VOICE-PACK.md), then the iPad voice. Recordings stay on this iPad and are not in backups.')),
      groups));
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
    interruptSpeech();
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
    interruptSpeech();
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
    return runPrompt(() => new Promise(resolve => {
      if (!blob) return resolve();
      const url = URL.createObjectURL(blob);
      const player = new Audio(url);
      const finish = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      speaking = {stop() { player.pause(); finish(); }};
      player.onended = player.onerror = finish;
      player.play().catch(finish);
    }));
  }

  // ------------------------------------------------------------------
  // Pictures (original robot, creatures and bosses, drawn in code)
  // ------------------------------------------------------------------
  function botSVG(cls, skinId) {
    const sk = (typeof SKIN_BY_ID !== 'undefined' && SKIN_BY_ID[skinId || state.skin]) || { id: 'classic', p: ['#ff9b3d', '#c56a18', '#3fb6c4', '#6ff0ff', '#ffd23f'] };
    const [head, shade, body, eye, ant] = sk.p;
    const defs = sk.id === 'rainbow' ? '<defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".25" stop-color="#ffd23f"/><stop offset=".5" stop-color="#4cd38a"/><stop offset=".75" stop-color="#4f8ff7"/><stop offset="1" stop-color="#b46cff"/></linearGradient></defs>' : '';
    const aura = !skinId && ITEM_BY_ID['aura:'+state.aura];
    const orbit = aura ? '<g fill="'+aura.color+'"><animateTransform attributeName="transform" type="rotate" from="0 50 55" to="360 50 55" dur="8s" repeatCount="indefinite"/>'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 50 55)" d="M50 5l2 5 4 2-4 2-2 5-2-5-4-2 4-2Z"/>').join('')+'</g>' : '';
    const pet = !skinId && state.pet && typeof PET_BY_ID !== 'undefined' && PET_BY_ID[state.pet] ? `<span class="pet">${PET_BY_ID[state.pet].base?'👑':''}${PET_BY_ID[state.pet].icon}</span>` : '';
    return h('div', { class: cls, html: `
      <svg viewBox="0 0 100 110" width="100%" height="100%" aria-label="Rivet the robot">${defs}${orbit}
        <line x1="50" y1="6" x2="50" y2="20" stroke="#cfd6ea" stroke-width="4"/>
        <circle cx="50" cy="6" r="6" fill="${ant}"/>
        <rect x="18" y="20" width="64" height="42" rx="8" fill="${head}"/>
        <rect x="18" y="54" width="64" height="8" rx="3" fill="${shade}"/>
        <rect x="27" y="30" width="46" height="20" rx="5" fill="#1b2440"/>
        <rect x="34" y="35" width="10" height="10" rx="2" fill="${eye}"/>
        <rect x="56" y="35" width="10" height="10" rx="2" fill="${eye}"/>
        <rect x="28" y="66" width="44" height="26" rx="6" fill="${body}"/>
        <rect x="42" y="72" width="16" height="8" rx="2" fill="${ant}"/>
        <rect x="10" y="68" width="14" height="8" rx="4" fill="${body}"/>
        <rect x="76" y="68" width="14" height="8" rx="4" fill="${body}"/>
        <rect x="24" y="94" width="52" height="12" rx="6" fill="#2a3352"/>
        <circle cx="34" cy="100" r="4" fill="#8d97b5"/><circle cx="50" cy="100" r="4" fill="#8d97b5"/><circle cx="66" cy="100" r="4" fill="#8d97b5"/>
      </svg>${pet}` });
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
  // plain: a story word with no blocks. It has no pattern to point at, so the hints
  // are the word said slowly, then the word.
  function hintWord(raw, level, plain, own) {
    const chunks = chunksOf(raw);
    const found = plain || own ? { idx: [] } : levelForWord(chunks, level);
    const syl = sylStarts(raw);
    const el = h('div', { class: 'big-word' }, chunks.map((c, i) => h('span', { class: 'chunk' + (found.idx.includes(i) ? ' pat' : '') + (syl.has(i) ? ' syl' : '') }, c)));
    let step = 0;
    const next = async () => {
      step = Math.min(step + 1, 3);
      addHint(wordOf(raw));
      if (plain) return say(raw, step === 1 ? 0.6 : undefined);
      el.classList.add('split');
      if (step === 1) beep('pop');
      // two-part words: hear each part; one-part words: hear the pattern sound
      // everyday words and foods do not follow the level's pattern: hear the word slowly
      else if (step === 2) await (own ? say(wordOf(raw), 0.6) : syl.size ? say(syllablesOf(raw).join('... '), 0.6) : playPatternSound(found.level, found.pattern));
      else await say(wordOf(raw));
    };
    el.addEventListener('click', next);
    const btn = h('button', { class: 'btn secondary small', onclick: next }, '💡 Hint');
    return { el, btn, get step() { return step; } };
  }

  // ------------------------------------------------------------------
  // Screens
  // ------------------------------------------------------------------
  let signalPlayback = null;
  function clear(keepNarration = false) {
    if (keepNarration !== true) interruptSpeech();
    disposeLobby?.();
    disposeLobby = null;
    signalPlayback?.stop();
    signalPlayback = null;
    stopBossTimer();
    app.innerHTML = '';
    delete app.dataset.theme;
    delete app.dataset.screen;
    delete app.dataset.read;
    delete app.dataset.page;
  }
  const bankPill = () => h('div', { class: 'bank' }, '🧱 ', h('span', { class: 'bank-n' }, String(state.bank)));

  function levelUnlocked(i) {
    const lv = DATA.levels[i];
    if (state.settings.unlockAll) return true;
    if (lv.locked) return false;
    if (i === 0) return true;
    const prev = DATA.levels[i - 1];
    return !!state.completed[prev.id] || !!prev.locked;
  }

  let disposeLobby = null;
  // iPads only allow speech after one utterance started directly by a tap.
  let speechUnlocked = false;
  function unlockSpeech() {
    if (speechUnlocked || !('speechSynthesis' in window)) return;
    speechUnlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  }
  function showHome() {
    clear();
    const levels = DATA.levels;
    const available = (lv,i) => !lv.locked && levelUnlocked(i);
    const resume = levels.findIndex((lv,i) => available(lv,i) && state.battles[lv.id]);
    const next = levels.findIndex((lv,i) => available(lv,i) && !state.completed[lv.id]);
    const left = window.LevelPlace?.latest(state, levels) ?? -1; // a level he is partway through
    const completed = levels.filter(lv => !lv.locked && state.completed[lv.id]).length;
    const total = levels.filter(lv => !lv.locked).length;
    const icon = id => h('span', {class:'sky-icon sky-'+id,'aria-hidden':true});
    const gear = h('button', {class:'sky-panel sky-gear', 'aria-label':'Parent settings (hold)' + (window.ForgeCloud?.stopped() ? '. Backups stopped' : '')}, h('span', { class: 'gear-fill' }), '⚙',
      window.ForgeCloud?.stopped() ? h('span', { class: 'gear-alert', 'aria-hidden': true }) : '');
    holdToOpen(gear, showParent);
    const go = fn => () => {
      beep('pop');
      unlockSpeech();
      if (actx?.state === 'suspended') actx.resume().catch(() => {});
      fn();
    };
    const counter = (symbol,n,label,fn) => h('button', {class:'sky-panel sky-counter','aria-label':n+' '+label, onclick:go(fn)},h('span',null,symbol),n);
    const dock = (id,name,fn) => h('button',{class:'sky-link',onclick:go(fn)},icon(id),name);
    const side = (id,name,n,fn) => h('button',{class:'sky-panel sky-side '+id,onclick:go(fn)},icon(id),name,n?h('b',null,n):'');
    const hero = h('div',{class:'sky-stage'},botSVG('hero-bot'));
    const title = h('img',{class:'sky-logo',src:'sky/logo.webp',alt:'Word Forge · Sky Kingdom'});
    const player = (state.settings.playerName || '').trim() || 'Player';
    const profile = h('button',{class:'sky-profile sky-panel',onclick:go(showAdventure),'aria-label':player+', '+completed+' of '+total+' levels complete'},
      icon('robot'),h('span',null,player,h('small',null,'Lv '+(next>=0?next+1:total),
        h('i',null,h('b',{style:'width:'+(100*completed/total)+'%'})))));
    const step = extras().pathStrip ? extras().nextStep() || 'done' : null;
    const lobby = h('main',{class:'sky-home'},title,hero,
      h('div',{class:'sky-head'},profile,counter('🔥',streakNow(),'day streak',showQuests),counter('🧱',state.bank,'blocks',showHouse),
        counter('⭐',forgeProgress().stars,'Forge stars',showLoot),gear),
      side('scroll','Quests',questBadge(),showQuests),side('chest','Loot',chestCount(),showLoot),
      extras().giantHome?.() || '',
      step ? extras().pathStrip() : '',
      h('button',{class:'sky-play',onclick:go(()=>{
        // Today's path (arcade.js): a level, then a story, then an Arcade game
        if (step==='story') showReads();
        else if (step==='game') extras().showArcade();
        else if (left>=0) playLevel(left);
        else if (resume>=0) showCamp(resume);
        else if (next>=0) playLevel(next);
        else if (step==='level') playLevel(Math.floor(Math.random()*levels.length));
        else showAdventure();
      })}, h('span',{'aria-hidden':true},'▶'), h('div',null,'PLAY',
        step==='story'||step==='game' ? h('small',null,step==='story'?'Next: a story':'Next: Arcade')
          : left>=0 ? h('small',null,'Keep going!') : '')),
      h('nav',{class:'sky-panel sky-dock'},dock('mountain','Adventure',showAdventure),dock('books','Stories',showReads),
        extras().showArcade ? dock('arcade','Arcade',()=>extras().showArcade()) : dock('chest','The Vault',showLoot),dock('house','My House',showHouse)));
    app.appendChild(lobby);
    try {
      disposeLobby = window.skyHero?.(hero,{skin:SKIN_BY_ID[state.skin] || SKIN_BY_ID.classic,pet:PET_BY_ID[state.pet],aura:ITEM_BY_ID['aura:'+state.aura]});
    } catch (e) { console.warn('Using simple Rivet', e); }
  }

  function showAdventure({ focus, victory } = {}) {
    clear();
    // Keep the list usable during a partial update, or on older browsers.
    if (window.ForgeAdventure && window.ResizeObserver && window.HTMLDialogElement?.prototype.showModal &&
        getComputedStyle(document.documentElement).getPropertyValue('--adventure-ready')) {
      try {
        disposeLobby = ForgeAdventure.mount({
          app, h, state, levels: DATA.levels, patternLabel, unlocked: levelUnlocked, focus, victory,
          sound() { unlockSpeech(); beep('pop'); },
          changeMode(selected) {
            const mode = state.settings.mode === 'solo' ? 'together' : 'solo';
            if (commitLoot({ ...state, settings: { ...state.settings, mode } })) showAdventure({focus:selected});
          },
          home: showHome, fallback: showAdventureList, giant: extras().giantMap,
          play: playLevel, camp: showCamp, fight: bossFight, loot: showLoot, house: showHouse
        });
        return;
      } catch (e) { console.warn('Using adventure list', e); }
    }
    showAdventureList();
  }

  function showAdventureList() {
    clear();
    const together = state.settings.mode === 'together';
    const modeBtn = h('button', {
      class: 'mode-chip',
      onclick: () => { state.settings.mode = together ? 'solo' : 'together'; save(); beep('pop'); showAdventure(); }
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
        h('div', { class: 'stars' }, done ? (state.comebacks[lv.id] ? '🏆 ' : '') + (wins ? '👑 ' : '') + '★'.repeat(Math.min(done, 5)) : open ? 'New!' : ''),
        window.Medals?.best(state, lv.id) != null ? h('div', { class: 'card-medal', html: window.Medals.svg(window.Medals.best(state, lv.id)) }) : ''
      );
    }));

    app.appendChild(h('div', { class: 'home' },
      h('div', { class: 'home-top' },h('button',{class:'icon-btn','aria-label':'Home',onclick:showHome},'⬅️'),modeBtn,bankPill()),
      h('h1',{class:'title'},'Adventure'),
      DATA.levels.map((lv, i) => state.battles[lv.id] && levelUnlocked(i)
        ? h('button', { class: 'btn secondary small', onclick: () => showCamp(i) }, '⚔️ Resume ' + lv.boss.name)
        : null),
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
    if (readWorlds) {
      return readWorlds.library({ app, h, state, data: DATA, unlocked: levelUnlocked,
        play: story => playRead(story, 1), home: showHome, adventure: showAdventure, header: extras().readsHeader, comics: extras().comicsButton?.() });
    }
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
      h('h1', { class: 'title' }, 'Stories'),
      h('p', { class: 'lead' }, 'Read the story out loud. Then read it again and beat your time!'),
      extras().readsHeader?.() || '',
      h('div', { class: 'story-list' }, cards)));
  }

  function wordHighlighter(spans, timings, bar) {
    const session = {
      index: -1,
      stop() {
        if (session.cancelled) return;
        session.cancelled = true;
        cancelAnimationFrame(session.frame);
        session.source?.stop();
        spans[session.index]?.classList.remove('speaking');
      },
      started(file, source, start) {
        session.source = source;
        // Only the matching studio track has word timings. Follow the audio
        // clock so a suspended tab or dropped frame cannot cause drift.
        const cues = timings(file);
        if (cues?.length !== spans.length) return;
        function update() {
          if (session.cancelled) return;
          const ms = (actx.currentTime - start) * 1000;
          let i = session.index;
          while (i + 1 < cues.length && cues[i + 1] <= ms) i++;
          if (i !== session.index) {
            spans[session.index]?.classList.remove('speaking');
            session.index = i;
            spans[i].classList.add('speaking');
            const rect = spans[i].getBoundingClientRect();
            const pane = bar && app.dataset.page === 'story' && spans[i].parentElement.getBoundingClientRect();
            if (pane) {
              if (rect.top < pane.top || rect.bottom > pane.bottom) {
                spans[i].parentElement.scrollTop += rect.top - pane.top - pane.height / 3;
              }
            } else if (rect.top < 0 || rect.bottom > (bar ? bar.getBoundingClientRect().top : innerHeight)) {
              spans[i].scrollIntoView({ block: 'center' });
            }
          }
          if (i + 1 < cues.length) session.frame = requestAnimationFrame(update);
        }
        update();
      }
    };
    return session;
  }

  function playRead(story, round, ready) {
    clear();
    // True stories start with a few words to know (questions.js), once per sitting
    if (round === 1 && !ready && extras().wordsFirst?.(app, story, () => playRead(story, round, true), showReads)) {
      if (readWorlds) readWorlds.theme(app, readWorlds.world(story), 'quiz');
      return;
    }
    const words = story.text.split(/\s+/);
    const total = 3;
    const spans = words.map((w) => h('span', { class: 'rw' }, w));
    const passage = h('div', { class: 'passage' }, spans.flatMap((s) => [s, ' ']));
    const clock = h('div', { class: 'clock' }, '0:00');
    const go = h('button', { class: 'btn' }, '▶ Go!');
    const hear = h('button', { class: 'btn secondary', onclick: listen }, '🔊 Hear it first');
    const back = h('button', { class: 'icon-btn', onclick: () => {
      stopPreview();
      clearInterval(timer);
      ghost?.stop();
      showReads();
    } }, '⬅️');
    const bar = h('div', { class: 'read-actions' }, hear, go);
    app.appendChild(h('div', { class: 'read-screen' },
      h('div', { class: 'home-top' }, back, bankPill()),
      h('h2', null, story.title + ' · Read ' + round + ' of ' + total),
      clock, passage, bar));
    const worlds = readWorlds;
    worlds?.reading(app, h, story, round, back, clock, passage, state.reads[story.id]);

    let t0 = 0, timer = null, ghost = null;
    let preview = null;
    function onVisibilityChange() {
      if (document.hidden) stopPreview();
    }
    function stopPreview() {
      if (!preview) return;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      preview.stop();
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      preview = null;
      hear.textContent = '🔊 Hear it first';
    }
    async function listen() {
      if (preview) return stopPreview();
      hear.textContent = '⏹ Stop';
      const session = wordHighlighter(spans, file => window.STORY_TIMINGS?.[file], bar);
      preview = session;
      document.addEventListener('visibilitychange', onVisibilityChange);
      await playLine('story.' + story.id, story.text, 0.85, session);
      if (preview === session) stopPreview();
    }
    const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    go.onclick = () => {
      if (!t0) {
        stopPreview();
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        if (passage.getBoundingClientRect().top < 0) passage.scrollIntoView({ block: 'start' });
        t0 = Date.now(); beep('pop');
        ghost = extras().readStart?.(story, passage) || null;
        worlds?.race(passage);
        hear.remove(); go.textContent = '✅ Done!'; go.classList.add('good-btn');
        timer = setInterval(() => { clock.textContent = fmt((Date.now() - t0) / 1000); }, 250);
      } else {
        clearInterval(timer);
        ghost?.stop();
        markMisses((Date.now() - t0) / 1000);
      }
    };

    function markMisses(seconds) {
      clear();
      if (worlds) worlds.theme(app, worlds.world(story), 'mark');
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

    function result(seconds, missed, sure) {
      clear();
      const correct = words.length - missed.size;
      const wpm = Math.round(correct * 60 / Math.max(seconds, 1));
      // Nobody reads aloud faster than about 250 words a minute: a tap on Done
      // before the story was read is not saved (it would spoil the best and the charts).
      if (wpm > 250) {
        if (worlds) worlds.theme(app, worlds.world(story), 'retry');
        app.appendChild(h('div', { class: 'read-screen' },
          h('h2', null, 'Whoa, super fast! ⚡'),
          h('p', { class: 'lead' }, 'Read the whole story out loud, then tap Done.'),
          h('div', { class: 'read-actions' },
            h('button', { class: 'btn', onclick: () => playRead(story, round) }, '🔁 Try again'),
            h('button', { class: 'btn secondary', onclick: showReads }, 'Back'))));
        return;
      }
      const rec = state.reads[story.id] || { best: 0, runs: [] };
      const scores = window.StoryScore;
      // Much faster than ever before: a grown-up says whose read it was
      if (!sure && scores?.odd(rec, wpm)) {
        if (worlds) worlds.theme(app, worlds.world(story), 'retry');
        app.appendChild(h('div', { class: 'read-screen' },
          h('h2', null, 'Wow, ' + wpm + ' words a minute!'),
          h('p', { class: 'lead' }, 'Grown-up: ' + (rec.best ? 'his best was ' + rec.best + '. ' : '') + 'Did he read the whole story out loud?'),
          h('div', { class: 'read-actions' },
            h('button', { class: 'btn', onclick: () => result(seconds, missed, true) }, '✅ Yes, he read it all'),
            h('button', { class: 'btn secondary', onclick: () => playRead(story, round) }, '🔁 Read it again'),
            h('button', { class: 'btn secondary', onclick: showReads }, '👤 Someone else read it'))));
        return;
      }
      const prevBest = rec.best;
      // A new best needs at least 95% of the words right, so rushing never beats reading.
      // (The first score only sets the starting point.)
      const accurate = missed.size * 20 <= words.length;
      const faster = wpm > prevBest;
      const isBest = faster && (accurate || !prevBest);
      const rushed = faster && !isBest;
      const prior = worlds?.catalog(DATA, state, levelUnlocked);
      const paid = scores?.pay(scores.count(rec) + 1) || { blocks: 4 };
      if (scores) rec.first = scores.first(rec) ?? (rec.runs.length ? undefined : wpm);
      window.ReadWorlds?.remember(rec, words.length, wpm, missed.size);
      rec.runs.unshift({ t: Date.now(), wpm, sec: Math.round(seconds), miss: missed.size });
      rec.runs = rec.runs.slice(0, 20);
      rec.best = isBest ? wpm : prevBest;
      state.reads[story.id] = rec;
      missed.forEach((i) => { const k = norm(words[i]); if (k) { state.hints[k] = (state.hints[k] || 0) + 1; comeBack(k); } });
      const gain = paid.blocks + (isBest && prevBest ? 6 : 0);
      if (isBest && prevBest) state.chests.wood++;
      if (paid.silver) state.chests.silver++;
      earn(gain);
      save();
      // The score is safe now. The first time through a story, three questions come before the result.
      if (!extras().storyQuiz?.(app, story, showResult)) showResult(null);
      else if (worlds) worlds.theme(app, worlds.world(story), 'quiz');

      function showResult(quiz) {
      track(isBest && prevBest ? ['speedRead', 'speedBest'] : 'speedRead');
      extras().pathStep?.('story');
      beep(isBest ? 'win' : 'good');
      if (isBest && prevBest) announce('announce.new_best');
      const quizLine = quiz ? h('div', { class: 'sr-quiz' }, `Questions: ${quiz.right} of ${quiz.of} right first time` + (quiz.blocks ? ` · +${quiz.blocks} blocks` : '')) : '';
      if (worlds) {
        const info = worlds.catalog(DATA, state, levelUnlocked);
        const w = worlds.world(story);
        worlds.finish({app, h, info, story, wpm, miss: missed.size, words: words.length, gain,
          bonus: isBest && prevBest, silver: paid.silver, isBest, prevBest, rushed, quiz: quizLine, ghost: ghost?.verdict(seconds),
          chart: extras().storyChart?.(story), newCup: prior.read[w] < 8 && info.read[w] === 8,
          again: round < total && h('button', {class:'btn', onclick:()=>playRead(story,round+1)}, 'Read again ('+(round+1)+' of 3)'),
          done: h('button', {class:'btn secondary', onclick:showReads}, 'Stories')});
        return;
      }
      const cmp = !prevBest ? 'That is your first score. Now try to beat it!' : isBest ? '🎉 New best! You beat ' + prevBest + '.' : rushed ? 'So fast! Get 95% of the words right to make it your new best.' : 'Your best is ' + prevBest + '. Try again!';
      const bank = bankPill();
      app.appendChild(h('div', { class: 'read-screen' },
        h('div', { class: 'home-top' }, bank),
        h('h2', null, story.title),
        h('div', { class: 'big-score' }, String(wpm)),
        h('div', { class: 'lead' }, 'words per minute'),
        h('p', { class: 'lead' }, fmt(seconds) + ' · ' + missed.size + ' missed'),
        h('p', { class: 'lead' }, cmp),
        h('p', { class: 'lead' }, '+' + gain + ' blocks' + (isBest && prevBest ? ' and a 📦 Wood Chest!' : '') + (paid.silver ? ' and a Silver Chest!' : '')),
        quizLine,
        ghost?.verdict(seconds) || '',
        extras().storyChart?.(story) || '',
        h('div', { class: 'read-actions' },
          round < total ? h('button', { class: 'btn', onclick: () => playRead(story, round + 1) }, '🔁 Read again (' + (round + 1) + ' of ' + total + ')') : '',
          h('button', { class: 'btn secondary', onclick: showReads }, 'Done'))));
      popGain(bank, gain);
      }
    }
  }

  // ------------------------------------------------------------------
  // Loot: chests with random prizes, a collection, daily and weekly
  // quests, and a day streak. Prizes are robot skins, pets that follow
  // Rivet, and shiny boss cards. Beating a boss the first time gives
  // its normal card.
  // ------------------------------------------------------------------
  const RARITY = {
    common:    { name: 'Common',    color: '#9aa4bf', dupe: 3 },
    rare:      { name: 'Rare',      color: '#4f8ff7', dupe: 8 },
    epic:      { name: 'Epic',      color: '#b46cff', dupe: 20 },
    mythic: { name: 'Mythic', color: '#d691ff', dupe: 0 },
    legendary: { name: 'Legendary', color: '#ffb627', dupe: 50 }
  };
  const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];
  const CHESTS = {
    wood:   { name: 'Wood Chest',   color: '#a0642c', trim: '#ffd23f', odds: { common: 70, rare: 24, epic: 5, legendary: 1 }, blocks: [3, 8], from: 'Beat a boss or a story best' },
    silver: { name: 'Silver Chest', color: '#9fb0c8', trim: '#f2f6ff', odds: { common: 45, rare: 38, epic: 14, legendary: 3 }, blocks: [8, 15], from: 'All 3 daily quests, or a story read 3 times' },
    gold:   { name: 'Gold Chest',   color: '#f2b51d', trim: '#fff3b0', odds: { common: 15, rare: 45, epic: 30, legendary: 10 }, blocks: [20, 40], from: 'Weekly quests and streaks' }
  };
  // Skin colours: head, head shadow, body, eyes, antenna
  const SKINS = [
    { id: 'classic', name: 'Classic Rivet', rarity: 'common', p: ['#ff9b3d', '#c56a18', '#3fb6c4', '#6ff0ff', '#ffd23f'] },
    { id: 'mint', name: 'Mint', rarity: 'common', p: ['#5ee0b0', '#2f9e78', '#f4f7ff', '#b0fff0', '#ff7aa8'] },
    { id: 'berry', name: 'Berry', rarity: 'common', p: ['#ff6fa3', '#c23d70', '#7d5cff', '#ffe3f0', '#ffd23f'] },
    { id: 'ocean', name: 'Ocean', rarity: 'common', p: ['#3d8bff', '#2257b0', '#58d6ff', '#a8f0ff', '#ffffff'] },
    { id: 'lime', name: 'Lime', rarity: 'common', p: ['#9be04a', '#5f9a1f', '#ffd23f', '#eaffc0', '#ff9b3d'] },
    { id: 'slate', name: 'Slate', rarity: 'common', p: ['#8a94ad', '#5b6480', '#c9d1e6', '#6ff0ff', '#ff5d6c'] },
    { id: 'lava', name: 'Lava', rarity: 'rare', p: ['#ff4d2e', '#a8240e', '#3a3a3a', '#ffd23f', '#ff9b3d'] },
    { id: 'ice', name: 'Ice', rarity: 'rare', p: ['#bfe9ff', '#7fb6d6', '#ffffff', '#3da8ff', '#bfe9ff'] },
    { id: 'grape', name: 'Grape', rarity: 'rare', p: ['#8a4fd6', '#5a2a9a', '#d0a6ff', '#ffe36b', '#ff6fa3'] },
    { id: 'sunset', name: 'Sunset', rarity: 'rare', p: ['#ffb03d', '#e0603a', '#ff6f91', '#fff2a8', '#ff4d6d'] },
    { id: 'shadow', name: 'Shadow', rarity: 'epic', p: ['#2c2f3f', '#14161f', '#3a3f55', '#ff3b3b', '#ff3b3b'] },
    { id: 'ghost', name: 'Ghost', rarity: 'epic', p: ['#eef2ff', '#b9c2dd', '#dfe6ff', '#7d5cff', '#b9c2dd'] },
    { id: 'camo', name: 'Camo', rarity: 'epic', p: ['#6b7d3a', '#3f4a22', '#9a8a4f', '#d7ff6b', '#3f4a22'] },
    { id: 'gold', name: 'Gold', rarity: 'legendary', p: ['#ffd23f', '#c99a10', '#fff0a0', '#ffffff', '#ffffff'] },
    { id: 'diamond', name: 'Diamond', rarity: 'legendary', p: ['#9ff3ff', '#3fc4dd', '#e6fdff', '#ffffff', '#ff6fd8'] },
    { id: 'rainbow', name: 'Rainbow', rarity: 'legendary', p: ['url(#rb)', '#8a4fd6', 'url(#rb)', '#ffffff', '#ffd23f'] }
  ];
  const PETS = [
    ['puppy', 'Puppy', '🐶', 'common'], ['kitten', 'Kitten', '🐱', 'common'], ['frog', 'Frog', '🐸', 'common'], ['turtle', 'Turtle', '🐢', 'common'],
    ['chick', 'Chick', '🐥', 'common'], ['mouse', 'Mouse', '🐭', 'common'], ['bunny', 'Bunny', '🐰', 'common'], ['bee', 'Bee', '🐝', 'common'],
    ['fox', 'Fox', '🦊', 'rare'], ['panda', 'Panda', '🐼', 'rare'], ['owl', 'Owl', '🦉', 'rare'], ['penguin', 'Penguin', '🐧', 'rare'],
    ['octopus', 'Octopus', '🐙', 'rare'], ['parrot', 'Parrot', '🦜', 'rare'],
    ['unicorn', 'Unicorn', '🦄', 'epic'], ['shark', 'Shark', '🦈', 'epic'], ['wolf', 'Wolf', '🐺', 'epic'], ['trex', 'T-Rex', '🦖', 'epic'],
    ['dragon', 'Dragon', '🐉', 'legendary'], ['alien', 'Alien', '👽', 'legendary'], ['star', 'Star Buddy', '🌟', 'legendary']
  ].map(([id, name, icon, rarity]) => ({ id, name, icon, rarity }));
  // A set has two suits and three companions. Its aura is earned, never rolled.
  const THEMES = [
    ['Hero Squad','⚡','Bolt','Comet','#2076eb','#ff3a45','#ffeb42','Thunder Run',
      [['falcon','🦅','#804521','wings'],['lion','🦁','#ffad13','mane'],['rhino','🦏','#8399b5','horn']]],
    ['Lava Kingdom','🌋','Cinder','Obsidian','#ff650f','#492359','#ffde43','Lava Orbit',
      [['salamander','🦎','#ff6027','spikes'],['scorpion','🦂','#b83236','claws'],['phoenix','🔥','#ffae0a','wings']]],
    ['Galaxy Guardians','🪐','Nova','Orbit','#7035eb','#2a578c','#67faff','Star Dust',
      [['jelly','🪼','#ea64ff','tentacles'],['whale','🐳','#458cec','fins'],['cometcat','🐈','#c695ff','ears']]],
    ['Dino World','🦖','Fossil','Raptor','#d39c5e','#268756','#deff5c','Amber Sparks',
      [['trike','🦕','#479674','horn'],['raptor','🦖','#acdc4e','spikes'],['ptero','🪽','#c67236','wings']]],
    ['Shadow Ninjas','🥷','Nightfall','Smoke','#452097','#48516b','#f96cff','Shadow Mist',
      [['bat','🦇','#7a66cc','wings'],['panther','🐈‍⬛','#393659','ears'],['cobra','🐍','#5fc034','mane']]],
    ['Cyber Bots','🤖','Circuit','Pixel','#1ccec4','#2159ba','#baff18','Pixel Trail',
      [['drone','🛸','#45bdf0','rotor'],['crab','🦀','#ea4934','claws'],['mech','🦾','#a8c5da','rotor']]],
    ['Dragon Realm','🐲','Drake','Knight','#da2866','#374ba8','#ffcf55','Dragon Fire',
      [['wyvern','🐲','#cc2653','wings'],['hydra','🐉','#10bb9f','hydra'],['griffin','🦅','#eeb651','mane']]]
  ];
  const AURAS = [
    ['glow','Glow Bugs','✨','#ffe445',1],['bubbles','Bubbles','🫧','#45edff',4],
    ['bloom','Bloom','🌸','#ff7cc5',8],['frost','Ice Storm','❄️','#a3edff',12],
    ['splash','Tidal Wave','💧','#238eff',18],['sparks','Fireworks','🎆','#ff5858',25],
    ['lucky','Lucky Leaves','🍀','#66fc52',35],['solar','Solar Crown','☀️','#ffb622',50]
  ].map(([ref,name,icon,color,goal],i)=>({kind:'aura',id:'aura:'+ref,ref,name,icon,color,goal,style:i,rarity:i<3?'rare':i<6?'epic':'legendary'}));
  for (const [team,icon,first,second,c,d,accent,name,animals] of THEMES) {
    const members = [];
    [first,second].forEach((label,i)=>{
      const id = label.toLowerCase();
      SKINS.push({id,name:label,team,rarity:i?'epic':'rare',p:[i?d:c,'#202348',i?c:d,accent,accent]});
      members.push('skin:'+id);
    });
    animals.forEach(([id,icon,color,shape],i)=>{
      const name = ({cometcat:'Comet Cat',trike:'Triceratops',ptero:'Pterodactyl',mech:'Mini Mech',jelly:'Moon Jelly'})[id] || id[0].toUpperCase()+id.slice(1);
      PETS.push({id,name,icon,color,shape,team,accent,rarity:['common','rare','epic'][i]});
      members.push('pet:'+id);
    });
    const ref = 'set_'+first.toLowerCase();
    AURAS.push({kind:'aura',id:'aura:'+ref,ref,name,icon,color:c,accent,team,members,style:AURAS.length,rarity:'mythic'});
  }
  SKINS.push({id:'prism',name:'Prism',rarity:'legendary',p:['#84fcec','#403280','#ff49af','#fff786','#00ffff']},
    {id:'eclipse',name:'Eclipse',rarity:'legendary',p:['#282341','#7e25bf','#fc811d','#ffc937','#ff734c']});
  for (const pet of PETS.slice()) {
    PETS.push({...pet,id:'evo_'+pet.id,base:pet.id,name:'Armoured '+pet.name,rarity:'legendary'});
  }

  const SKIN_BY_ID = Object.fromEntries(SKINS.map((s) => [s.id, s]));
  const PET_BY_ID = Object.fromEntries(PETS.map((p) => [p.id, p]));
  const cardRarity = (i) => (i < 8 ? 'common' : i < 15 ? 'rare' : i < 22 ? 'epic' : 'legendary');
  const ALL_ITEMS = [].concat(
    SKINS.map((s) => ({ id: 'skin:' + s.id, kind: 'skin', team:s.team, ref: s.id, name: s.name + ' skin', rarity: s.rarity })),
    PETS.map((p) => ({ id: 'pet:' + p.id, kind: 'pet', base:p.base, team:p.team, ref: p.id, name: p.name, icon: p.icon, rarity: p.rarity })),
    AURAS,
    DATA.levels.filter((l) => l.boss).flatMap((l, i) => [
      { id: 'card:' + l.id, kind: 'card', ref: l.id, name: l.boss.name, color: l.boss.color, rarity: cardRarity(i) },
      { id: 'mythic:' + l.id, kind: 'mythic', ref:l.id, name:'Mythic '+l.boss.name, color:l.boss.color, rarity:'mythic' },
      { id: 'shiny:' + l.id, kind: 'shiny', ref: l.id, name: 'Shiny ' + l.boss.name, color: l.boss.color, rarity: 'epic' }
    ])
  );
  const ITEM_BY_ID = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));
  // Chests drop skins, pets and shiny cards. Normal boss cards come from beating bosses.
  const CHEST_ITEMS = ALL_ITEMS.filter((i) => ['skin','pet','shiny'].includes(i.kind) && !i.base && i.id !== 'skin:classic');
  const has = (id) => !!state.collection[id];
  const ownedCount = () => ALL_ITEMS.filter((i) => has(i.id)).length;

  const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100];
  const DAILY_POOL = [
    { ev: 'silly', text: () => 'Play a round of Silly or Sensible', n: [1, 1] },
    { ev: 'dash', text: (n) => n === 1 ? 'Play a round of Word Dash' : `Play Word Dash ${n} times`, n: [1, 2] },
    { ev: 'dash15', text: () => 'Score 15+ points in one Word Dash', n: [1, 1] },
    { ev: 'build', text: (n) => `Build ${n} words`, n: [6, 10] },
    { ev: 'read', text: (n) => `Read ${n} words out loud`, n: [3, 6] },
    { ev: 'clean', text: (n) => `Get ${n} right with no hints`, n: [6, 10] },
    { ev: 'signal', text: (n) => `Fix ${n} broken signals`, n: [2, 4] },
    { ev: 'creature', text: (n) => `Read ${n} creature words`, n: [2, 4] },
    { ev: 'level', text: () => 'Finish a level', n: [1, 1] },
    { ev: 'bossFight', text: (n) => n === 1 ? 'Fight a boss (win or lose!)' : `Fight ${n} bosses (win or lose!)`, n: [1, 2] },
    { ev: 'bossWin', text: () => 'Beat a boss', n: [1, 1] },
    { ev: 'speedRead', text: (n) => n === 1 ? 'Read a story' : `Read ${n} stories`, n: [1, 2] }
  ];
  const WEEKLY_POOL = [
    { ev: 'dash', text: (n) => `Play Word Dash ${n} times`, n: [4, 5] },
    { ev: 'day', text: (n) => `Play on ${n} different days`, n: [4, 4] },
    { ev: 'bossWin', text: (n) => `Beat ${n} bosses`, n: [5, 7] },
    { ev: 'speedRead', text: (n) => `Read ${n} stories`, n: [5, 6] },
    { ev: 'speedBest', text: (n) => `Beat a story best ${n} times`, n: [2, 3] },
    { ev: 'build', text: (n) => `Build ${n} words`, n: [50, 70] },
    { ev: 'clean', text: (n) => `Get ${n} right with no hints`, n: [50, 70] },
    { ev: 'level', text: (n) => `Finish ${n} levels`, n: [4, 6] }
  ];

  const pad2 = (n) => String(n).padStart(2, '0');
  function dayKey(d) { d = d || new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
  function weekKey() { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d); }
  function seeded(str) {
    let x = 2166136261;
    for (const c of str) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); }
    return () => { x = Math.imul(x ^ (x >>> 15), 2246822507); x = Math.imul(x ^ (x >>> 13), 3266489909); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
  }
  function makeQuests(pool, key, count) {
    const rnd = seeded(key), list = pool.slice(), out = [];
    while (out.length < count && list.length) {
      const q = list.splice(Math.floor(rnd() * list.length), 1)[0];
      if (q.ev === 'bossWin' && out.some((o) => o.ev === 'bossFight')) continue;
      if (q.ev === 'bossFight' && out.some((o) => o.ev === 'bossWin')) continue;
      const n = q.n[0] + Math.floor(rnd() * (q.n[1] - q.n[0] + 1));
      const goal = n >= 20 ? Math.round(n / 5) * 5 : n;
      out.push({ ev: q.ev, goal, prog: 0, claimed: false, text: q.text(goal) });
    }
    return out;
  }
  function ensureQuests() {
    const d = dayKey(), w = weekKey();
    if (!state.daily || state.daily.day !== d) state.daily = { day: d, quests: makeQuests(DAILY_POOL, 'd' + d, 3), bonus: false, gift: false };
    if (!state.weekly || state.weekly.week !== w) state.weekly = { week: w, quests: makeQuests(WEEKLY_POOL, 'w' + w, 3) };
  }
  function streakNow() {
    const s = state.streak;
    return s.last === dayKey() || s.last === yesterdayKey() || shieldsCover(s.last) ? s.count : 0;
  }
  function notify(msg) {
    const t = h('div', { class: 'toast' }, msg);
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }
  // Days between two dayKey() dates (local calendar days).
  function daysBetween(a, b) {
    const d = (k) => { const [y, m, dd] = k.split('-').map(Number); return new Date(y, m - 1, dd); };
    return Math.round((d(b) - d(a)) / 86400000);
  }
  // Streak shields: one is added each week he plays (keeps at most 2). A shield
  // covers a missed day automatically, so one quiet day never breaks the streak.
  function shieldsCover(last) {
    if (!last) return false;
    const missed = daysBetween(last, dayKey()) - 1;
    return missed >= 1 && missed <= (state.shields || 0);
  }
  function touchDay() {
    const s = state.streak, today = dayKey();
    if (s.last === today) return;
    const wk = weekKey();
    if (state.shieldWeek !== wk) { state.shieldWeek = wk; state.shields = Math.min(2, (state.shields || 0) + 1); }
    const wasCount = s.count;
    let shielded = false;
    if (s.last && s.last !== yesterdayKey() && s.count > 0 && shieldsCover(s.last)) {
      state.shields -= daysBetween(s.last, today) - 1;
      shielded = true;
    }
    s.count = s.last === yesterdayKey() || shielded ? s.count + 1 : 1;
    if (shielded) setTimeout(() => notify(`🛡️ Your streak shield kept your ${s.count}-day streak going!`), 2900);
    else if (s.count === 1 && wasCount > 1) setTimeout(() => notify('🔥 Welcome back! A new streak starts today.'), 300);
    s.last = today;
    s.best = Math.max(s.best || 0, s.count);
    state.weekly.quests.forEach((q) => { if (q.ev === 'day' && q.prog < q.goal) q.prog++; });
    if (STREAK_MILESTONES.includes(s.count)) {
      state.chests.gold++;
      setTimeout(() => notify(`🔥 ${s.count}-day streak! You got a Gold Chest!`), 300);
    } else if (s.count > 1) setTimeout(() => notify(`🔥 ${s.count} days in a row!`), 300);
    if (s.count >= 3) announce('announce.unstoppable');
  }
  // Record something he did (one event name or a list) for quests and the streak.
  function track(evs) {
    ensureQuests();
    touchDay();
    const done = [];
    [].concat(evs).forEach((ev) => {
      state.daily.quests.concat(state.weekly.quests).forEach((q) => {
        if (q.ev !== ev || q.prog >= q.goal) return;
        q.prog++;
        if (q.prog >= q.goal) done.push(q.text);
      });
    });
    save();
    if (done.length) announce('announce.quest_complete');
    done.forEach((t, i) => setTimeout(() => { beep('coin'); notify('📜 Quest done: ' + t); }, 700 + i * 2500));
  }
  function questBadge() {
    ensureQuests();
    const d = state.daily;
    let n = d.gift ? 0 : 1;
    n += d.quests.filter((q) => q.prog >= q.goal && !q.claimed).length;
    n += state.weekly.quests.filter((q) => q.prog >= q.goal && !q.claimed).length;
    if (!d.bonus && d.quests.every((q) => q.prog >= q.goal)) n++;
    return n;
  }
  const chestCount = () => Object.keys(CHESTS).reduce((a, k) => a + (state.chests[k] || 0), 0);
  const badge = (n) => (n ? h('span', { class: 'badge' }, String(n)) : '');

  function initLoot() {
    state.chests = Object.assign({ wood: 0, silver: 0, gold: 0 }, state.chests);
    state.collection = state.collection || {};
    state.streak = Object.assign({ count: 0, best: 0, last: null }, state.streak);
    if (!has('skin:classic')) state.collection['skin:classic'] = 1;
    DATA.levels.forEach((l) => { if (state.bossWins[l.id] && !has('card:' + l.id)) state.collection['card:' + l.id] = 1; });
    if (!SKIN_BY_ID[state.skin]) state.skin = 'classic';
    if (state.pet && !PET_BY_ID[state.pet]) state.pet = null;
    window.ForgeAdventure?.credit(state, DATA.levels);
    if (!state.lootIntro) { state.lootIntro = true; state.chests.silver += 1; state.chests.wood += 2; }
    ensureQuests();
    save();
  }

  // ---------- pictures ----------
  function chestSVG(type) {
    const c = CHESTS[type];
    return `<svg viewBox="0 0 120 100" width="100%" height="100%" aria-label="${c.name}">
      <rect x="10" y="42" width="100" height="52" rx="6" fill="${c.color}" stroke="rgba(0,0,0,.3)" stroke-width="3"/>
      <path d="M10 46 Q10 8 60 8 Q110 8 110 46 Z" fill="${c.color}" stroke="rgba(0,0,0,.3)" stroke-width="3"/>
      <rect x="10" y="40" width="100" height="8" fill="${c.trim}"/>
      <rect x="30" y="10" width="7" height="84" fill="${c.trim}" opacity=".85"/><rect x="83" y="10" width="7" height="84" fill="${c.trim}" opacity=".85"/>
      <rect x="51" y="34" width="18" height="24" rx="3" fill="${c.trim}" stroke="rgba(0,0,0,.3)" stroke-width="2"/>
      <rect x="57" y="42" width="6" height="9" rx="2" fill="#3a2a10"/>
    </svg>`;
  }
  function itemView(item, size) {
    const cls = 'item-view ' + (size || '');
    if (item.kind === 'skin') return h('div', { class: cls }, botSVG('skin-pic', item.ref));
    if (item.kind === 'pet' || item.kind === 'aura') return h('div', { class: cls + ' pet-pic' }, item.icon);
    return h('div', { class: cls + ' boss-card' + (item.kind === 'shiny' ? ' shiny' : ''), style: `--boss:${item.color}` },
      h('div', { class: 'boss-card-pic', html: window.ForgeAdventure?.picture(DATA.levels.findIndex(l => l.id === item.ref)) || bossSVG(item.color) }));
  }

  // ---------- opening a chest ----------
  // Commit the entire change together. Never spend a chest on a failed write.
  function commitLoot(next) {
    try {
      const current = localStorage.getItem(STORE_KEY);
      if (current !== lastSaved) {
        if (current && JSON.parse(current)?.v === 2) {
          state = load();
          lastSaved = current;
        }
        notify('Progress changed. Please check your loot and try again.');
        return false;
      }
      persist(next);
      state = next;
      return true;
    } catch (e) {
      notify('Could not save. Your loot has not changed.');
      return false;
    }
  }
  function rollChest(type) {
    if (!Object.hasOwn(CHESTS, type) || !(state.chests[type] > 0)) return null;
    const c = CHESTS[type];
    let roll = Math.random() * 100, rarity = 'common';
    for (const k of RARITY_ORDER) { if (roll < c.odds[k]) { rarity = k; break; } roll -= c.odds[k]; }
    const rigged = !!state.nextLegend;
    if (rigged) rarity = 'legendary';
    const pool = CHEST_ITEMS.filter((i) => i.rarity === rarity);
    const fresh = pool.filter((i) => !has(i.id));
    const from = fresh.length && (rigged || Math.random() < 0.7) ? fresh : pool;
    const item = rigged && !has('pet:dragon') ? ITEM_BY_ID['pet:dragon'] : from[Math.floor(Math.random() * from.length)];
    const isNew = !has(item.id);
    const blocks = c.blocks[0] + Math.floor(Math.random() * (c.blocks[1] - c.blocks[0] + 1));
    const dupe = isNew ? 0 : RARITY[rarity].dupe;
    if (!commitLoot({
      ...state, nextLegend: false, opened: (state.opened || 0) + 1,
      chests: { ...state.chests, [type]: state.chests[type] - 1 },
      collection: { ...state.collection, [item.id]: (state.collection[item.id] || 0) + 1 },
      bank: state.bank + blocks + dupe, earned: state.earned + blocks + dupe
    })) return null;
    return { item, isNew, blocks, dupe };
  }
  // Derive progress from the original counters, including pre-upgrade saves.
  function forgeProgress() {
    const copies = CHEST_ITEMS.reduce((n,it)=>n+Math.max(0,(state.collection[it.id]||0)-1),0);
    const wins = Object.values(state.bossWins).reduce((n,x)=>n+x,0);
    const stars = Math.max(0,Math.floor(copies/3)+Math.floor(wins/5)-(state.starsUsed||0));
    return {stars,copies,wins};
  }
  function unlockInfo(it) {
    if (has(it.id)) return null;
    if (it.kind==='card') return {hint:'Beat '+it.name};
    if (it.kind==='mythic') {
      const wins=state.bossWins[it.ref]||0;
      return {ready:wins>=3 || (has('card:'+it.ref)&&has('shiny:'+it.ref)),hint:Math.min(3,wins)+'/3 wins or both cards'};
    }
    if (it.members) {
      const n=it.members.filter(has).length;
      return {ready:n===it.members.length,hint:it.team+' · '+n+'/5'};
    }
    if (it.goal) return {ready:state.opened>=it.goal,hint:Math.min(state.opened,it.goal)+'/'+it.goal+' chests opened'};
    if (it.base) {
      const n=state.collection['pet:'+it.base]||0;
      return {ready:n>=3,cost:n>0&&n<3?3-n:0,hint:Math.min(n,3)+'/3 '+PET_BY_ID[it.base].name+' copies'};
    }
    return {cost:1,hint:'Find in a chest or forge'};
  }
  function claimItem(id,price) {
    const item=ITEM_BY_ID[id];
    if (!item) return false;
    const info=unlockInfo(item);
    if (!info || (!info.ready && !info.cost) || price!==(info.cost||0) || price>forgeProgress().stars) return false;
    return commitLoot({...state,starsUsed:(state.starsUsed||0)+price,collection:{...state.collection,[id]:1}});
  }
  function equip(item) {
    if (!item || !has(item.id)) return false;
    if (['card','shiny','mythic'].includes(item.kind)) {
      return commitLoot({...state,displayCard:state.displayCard===item.id?null:item.id});
    }
    if (!['skin','pet','aura'].includes(item.kind)) return false;
    const value = item.kind !== 'skin' && state[item.kind] === item.ref ? null : item.ref;
    return commitLoot({ ...state, [item.kind]: value });
  }

  // Little synth for chest sounds: notes = [frequency, ...]
  function sfx(notes, step, type, vol, len) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || 'square';
        o.frequency.value = f;
        const t = actx.currentTime + i * (step || 0.08);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (len || 0.18));
        o.connect(g); g.connect(actx.destination);
        o.start(t); o.stop(t + (len || 0.18) + 0.02);
      });
    } catch (e) {}
  }
  const FANFARE = {
    common: [[523, 659, 784], 0.09],
    rare: [[523, 659, 784, 1047], 0.09],
    epic: [[523, 659, 784, 1047, 1319, 1047, 1319], 0.1],
    legendary: [[392, 523, 659, 784, 1047, 784, 1047, 1319, 1568, 1319, 1568, 2093], 0.11]
  };

  function burstParticles(host, color, count, gold) {
    const colors = gold ? ['#ffd23f', '#ffb627', '#fff3b0', '#ffffff'] : [color, '#ffffff', color, '#ffd23f'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 260;
      const p = h('div', {
        class: 'spark' + (i % 3 === 0 ? ' square' : ''),
        style: `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--rot:${Math.round(Math.random() * 720)}deg;background:${colors[i % colors.length]};animation-delay:${Math.random() * 0.15}s`
      });
      host.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  }
  function goldShower(host) {
    for (let i = 0; i < 60; i++) {
      const p = h('div', { class: 'coin-drop', style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 1.2}s;animation-duration:${1.4 + Math.random()}s` }, Math.random() < 0.5 ? '⭐' : '🪙');
      host.appendChild(p);
      setTimeout(() => p.remove(), 3800);
    }
  }

  function openChest(type, after) {
    if (!state.chests[type]) return;
    const result = rollChest(type);          // decided now, so the glow can hint at it
    if (!result) return after();
    const rank = RARITY_ORDER.indexOf(result.item.rarity);
    let taps = 0, shown = -1;
    const fx = h('div', { class: 'loot-fx' });
    const rays = h('div', { class: 'rays' });
    const chest = h('div', { class: 'chest-big', html: chestSVG(type) });
    const stagebox = h('div', { class: 'chest-stage' }, rays, chest);
    const msg = h('div', { class: 'prompt big' }, 'Tap the chest!');
    const box = h('div', { class: 'modal loot-modal' }, h('div', { class: 'modal-title' }, CHESTS[type].name), stagebox, msg);
    const overlay = h('div', { class: 'overlay loot-overlay' }, fx, box);
    app.appendChild(overlay);
    const close = () => { interruptSpeech(); overlay.remove(); if (after) after(); };

    const glow = (r) => {
      const c = RARITY[RARITY_ORDER[r]].color;
      stagebox.style.setProperty('--glow', c);
      stagebox.classList.add('glowing');
      if (r > shown && shown >= 0) {
        stagebox.classList.remove('upgrade'); void stagebox.offsetWidth; stagebox.classList.add('upgrade');
        sfx([660, 880, 1175], 0.06, 'triangle', 0.09);
        flash(c);
        msg.textContent = r === 3 ? '!!!' : r === 2 ? 'Ooh, purple!' : 'It changed colour!';
      }
      shown = r;
    };
    const flash = (c) => {
      const f = h('div', { class: 'flash', style: `background:${c}` });
      overlay.appendChild(f);
      setTimeout(() => f.remove(), 500);
    };

    chest.onclick = () => {
      taps++;
      sfx([330 + taps * 110, 440 + taps * 140], 0.05, 'square', 0.07);
      chest.classList.remove('wiggle'); void chest.offsetWidth; chest.classList.add('wiggle');
      // tap 1 shows white/grey, tap 2 can go blue, tap 3 shows the real colour
      const before = msg.textContent;
      glow(taps === 1 ? 0 : taps === 2 ? Math.min(rank, 1) : rank);
      if (msg.textContent === before) msg.textContent = taps === 1 ? 'Again!' : taps === 2 ? 'One more!' : 'Here it comes!';
      if (taps < 3) return;
      chest.onclick = null;
      setTimeout(openUp, 500);
    };

    function openUp() {
      const c = RARITY[result.item.rarity].color;
      chest.classList.add('burst');
      rays.classList.add('on');
      flash('#ffffff');
      burstParticles(fx, c, 26 + rank * 14, rank === 3);
      sfx([196, 147, 98], 0.05, 'sawtooth', 0.08, 0.25);
      setTimeout(spin, 550);
    }

    // Slot-machine strip that slows down and lands on the prize. Tap it to skip.
    function spin() {
      box.innerHTML = '';
      box.classList.add('spinning');
      const N = 26, landAt = 22;
      const strip = [];
      for (let i = 0; i < N; i++) {
        const it = i === landAt ? result.item : CHEST_ITEMS[Math.floor(Math.random() * CHEST_ITEMS.length)];
        strip.push(h('div', { class: 'reel-cell', style: `--rar:${RARITY[it.rarity].color}` }, itemView(it)));
      }
      const track = h('div', { class: 'reel-track' }, strip);
      const reel = h('div', { class: 'reel' }, track, h('div', { class: 'reel-marker' }));
      box.append(h('div', { class: 'modal-title' }, 'Spinning...'), reel, h('div', { class: 'q-sub' }, 'Tap to skip'));
      let finished = false;
      const cellW = 118; // width + gap, matches CSS
      requestAnimationFrame(() => {
        const target = landAt * cellW - (reel.clientWidth / 2 - cellW / 2) + 4;
        track.style.transition = 'transform 2.4s cubic-bezier(0.12, 0.72, 0.18, 1)';
        track.style.transform = `translateX(${-target}px)`;
      });
      // ticking that slows down with the reel
      let tick = 0;
      const ticks = [0, 60, 130, 200, 280, 360, 450, 550, 660, 780, 910, 1060, 1230, 1420, 1640, 1900, 2200];
      ticks.forEach((t) => setTimeout(() => { if (!finished) sfx([1200 + (tick++ % 2) * 200], 0.01, 'square', 0.03, 0.04); }, t));
      const done = () => { if (finished) return; finished = true; reveal(); };
      reel.onclick = done;
      setTimeout(done, 2650);
    }

    function reveal() {
      const r = result, rar = RARITY[r.item.rarity];
      box.innerHTML = '';
      box.className = 'modal loot-modal revealed rar-' + r.item.rarity;
      box.style.setProperty('--rar', rar.color);
      const [notes, step] = FANFARE[r.item.rarity];
      sfx(notes, step, 'square', 0.07, 0.22);
      if (rank >= 2) setTimeout(() => sfx(notes.map((n) => n / 2), step, 'triangle', 0.06, 0.25), 40);
      narrate('announce.' + r.item.rarity, rar.name + '!', () => overlay.isConnected);
      narrateRecorded('item.' + r.item.id, () => overlay.isConnected);   // silent until recorded: no robot voice
      burstParticles(fx, rar.color, 30 + rank * 20, rank === 3);
      flash(rar.color);
      if (rank === 3) {
        overlay.classList.add('quake');
        goldShower(fx);
        setTimeout(() => burstParticles(fx, rar.color, 50, true), 700);
      }
      const usable = r.item.kind === 'skin' || r.item.kind === 'pet';
      const next = Object.keys(CHESTS).find((k) => state.chests[k] > 0);
      box.append(
        h('div', { class: 'rarity-tag' }, rar.name),
        h('div', { class: 'reveal-stage' }, h('div', { class: 'rays on' }), h('div', { class: 'spin-in' }, itemView(r.item, 'big'))),
        h('div', { class: 'modal-title' }, r.item.name),
        h('div', { class: 'prompt' }, r.isNew ? '✨ NEW for your collection!' : `You already had this one: +${r.dupe} 🧱 instead`),
        h('div', { class: 'prompt big' }, h('b', null, `+${r.blocks + r.dupe} 🧱`)),
        h('div', { class: 'row' },
          usable ? h('button', { class: 'btn', onclick: () => { equip(r.item); beep('pop'); close(); } }, r.item.kind === 'pet' && state.pet === r.item.ref ? 'Put away' : 'Use it!') : '',
          next ? h('button', { class: 'btn' + (usable ? ' secondary' : ''), onclick: () => { overlay.remove(); openChest(next, after); } }, `Open next (${chestCount()})`) : '',
          h('button', { class: 'btn secondary', onclick: close }, 'OK')));
    }
  }

  // ---------- loot screen: chests + collection ----------
  let lootTab = 'skin';
  function showLoot() { showVault(null, showHome); }

  function claimChest(type, changes) {
    const chests = { ...state.chests, [type]: state.chests[type] + 1 };
    if (!commitLoot({ ...state, ...changes, chests })) return showQuests();
    showVault(type, showQuests);
  }

  function showVault(initial, exit) {
    clear();
    const view = h('iframe', { title: 'Sky Jungle Vault', class: 'fortress-view' });
    const waiting = h('div', { class: 'home', style: 'justify-content:center' },
      h('h2', null, 'Opening the Vault…'),
      h('button', { class: 'btn secondary', onclick: fallback }, 'Open simple loot'));
    let ready = false;
    const stop = interruptSpeech;
    function fallback() {
      if (!view.isConnected) return;
      stop();
      showSimpleLoot();
    }
    view.wordForgeVault = {
      giantCards: () => window.WordForgeExtras?.giantCards?.(),
      initial,
      read: () => ({
        chests: Object.keys(CHESTS).map(k => state.chests[k]), bank: state.bank,
        owned: { ...state.collection }, skin: state.skin, pet: state.pet, aura:state.aura, displayCard:state.displayCard,
        ...forgeProgress(), unlocks:Object.fromEntries(ALL_ITEMS.map(it=>[it.id,unlockInfo(it)]))
      }),
      open(type) {
        if (!ready || !view.isConnected) return null;
        const r = rollChest(type);
        return r && { id: r.item.id, dupe: r.dupe, amount: r.blocks + r.dupe };
      },
      claim: (id,price) => ready && view.isConnected && claimItem(id,price),
      equip: id => ready && view.isConnected && equip(ITEM_BY_ID[id]),
      async announce(id) {
        const item = ITEM_BY_ID[id];
        if (!view.isConnected || !item || !has(id)) return;
        stop();
        narrate('announce.' + item.rarity, RARITY[item.rarity].name + '!', () => view.isConnected);
        await narrateRecorded('item.' + item.id, () => view.isConnected);   // silent until recorded
      },
      stop,
      ready() { ready = true; waiting.remove(); view.style.visibility = 'visible'; },
      exit() { if (view.isConnected) { stop(); exit(); } },
      fallback
    };
    view.style.visibility = 'hidden';
    view.onload = () => { if (!ready) fallback(); };
    view.onerror = fallback;
    view.src = 'vault/live.html';
    app.append(waiting, view);
  }

  function showSimpleLoot() {
    clear();
    const chestRow = h('div', { class: 'chest-row' }, Object.keys(CHESTS).map((type) => {
      const n = state.chests[type] || 0;
      return h('button', {
        class: 'chest-btn' + (n ? ' ready' : ' empty'),
        onclick: () => { if (n) { beep('pop'); openChest(type, showSimpleLoot); } else { beep('bad'); notify(`${CHESTS[type].from} to get one!`); } }
      },
        h('div', { class: 'chest-pic', html: chestSVG(type) }),
        h('div', { class: 'chest-name' }, CHESTS[type].name),
        h('div', { class: 'chest-count' }, n ? `× ${n}` : CHESTS[type].from));
    }));

    const tabs = [['skin', 'Robot skins'], ['pet', 'Pets'], ['card', 'Boss cards'], ['aura','Auras']];
    const tabsEl = h('div', { class: 'tabs' }, tabs.map(([k, label]) => {
      const items = ALL_ITEMS.filter((i) => (k === 'card' ? ['card','shiny','mythic'].includes(i.kind) : i.kind === k));
      return h('button', { class: 'tab' + (lootTab === k ? ' on' : ''), onclick: () => { lootTab = k; beep('pop'); showSimpleLoot(); } },
        `${label} ${items.filter((i) => has(i.id)).length}/${items.length}`);
    }));
    const items = ALL_ITEMS.filter((i) => (lootTab === 'card' ? ['card','shiny','mythic'].includes(i.kind) : i.kind === lootTab));
    const grid = h('div', { class: 'collect-grid' }, items.map((it) => {
      const got = has(it.id);
      const using = ['skin','pet','aura'].includes(it.kind) ? state[it.kind]===it.ref : state.displayCard===it.id;
      const info=unlockInfo(it);
      const how = info && (info.ready ? 'Claim!' : info.hint + (info.cost ? ' · '+info.cost+' ★' : ''));
      return h('button', {
        class: `collect rar-${it.rarity}` + (got ? '' : ' missing') + (using ? ' using' : ''),
        style: `--rar:${RARITY[it.rarity].color}`,
        onclick: () => {
          if (!got) {
            if (!info.ready && (!info.cost || info.cost>forgeProgress().stars)) return notify(how);
            if (info.cost && !confirm('Use '+info.cost+' ★ for '+it.name+'?')) return;
            if (claimItem(it.id,info.cost||0)) announce('announce.'+it.rarity);
          } else equip(it);
          beep('pop'); showSimpleLoot();
        }
      },
        got ? itemView(it) : h('div', { class: 'item-view mystery' }, '?'),
        h('div', { class: 'collect-name' }, it.name),
        h('div', { class: 'collect-sub' }, using ? '✓ Using' : got ? RARITY[it.rarity].name : how));
    }));

    app.appendChild(h('div', { class: 'home loot-screen' },
      h('div', { class: 'home-top' }, h('button', { class: 'icon-btn', onclick: showHome }, '⬅️'), bankPill()),
      h('h1', { class: 'title' }, 'Loot'),
      botSVG('hero-bot'),
      chestRow,
      h('h2', { class: 'section-title' }, `Collection ${ownedCount()} / ${ALL_ITEMS.length} · ★ ${forgeProgress().stars}`),
      tabsEl, grid));
  }

  // ---------- quests screen ----------
  function showQuests() {
    ensureQuests();
    clear();
    const d = state.daily, s = state.streak, streak = streakNow();
    const playedToday = s.last === dayKey();
    const next = STREAK_MILESTONES.find((m) => m > streak);
    const now = new Date();
    const hoursLeft = 24 - now.getHours();
    const daysLeft = 7 - ((now.getDay() + 6) % 7);

    const row = (q, reward, claim) => h('div', { class: 'quest-card' + (q.claimed ? ' claimed' : q.prog >= q.goal ? ' ready' : '') },
      h('div', { class: 'q-main' },
        h('div', { class: 'q-text' }, q.text),
        h('div', { class: 'q-bar' }, h('div', { class: 'q-fill', style: `width:${Math.round((100 * q.prog) / q.goal)}%` })),
        h('div', { class: 'q-sub' }, `${q.prog} / ${q.goal}`)),
      q.claimed ? h('div', { class: 'q-done' }, '✓')
        : q.prog >= q.goal ? h('button', { class: 'btn claim-btn', onclick: claim }, 'Claim ' + reward)
        : h('div', { class: 'q-reward' }, reward));

    const giftCard = d.gift
      ? h('div', { class: 'quest-card claimed' }, h('div', { class: 'q-main' }, h('div', { class: 'q-text' }, '🎁 Daily gift'), h('div', { class: 'q-sub' }, 'Come back tomorrow for another one!')), h('div', { class: 'q-done' }, '✓'))
      : h('div', { class: 'quest-card ready gift' },
        h('div', { class: 'q-main' }, h('div', { class: 'q-text' }, '🎁 Daily gift'), h('div', { class: 'q-sub' }, 'A free chest every day!')),
        h('button', { class: 'btn claim-btn', onclick: () => { claimChest('wood', { daily: { ...d, gift: true } }); } }, 'Open!'));

    const allDone = d.quests.every((q) => q.prog >= q.goal);
    const bonus = row({ text: 'Finish all 3 daily quests', prog: d.quests.filter((q) => q.prog >= q.goal).length, goal: 3, claimed: d.bonus },
      '🥈 chest', () => { claimChest('silver', { daily: { ...d, bonus: true } }); });
    if (!allDone && !d.bonus) bonus.classList.remove('ready');

    app.appendChild(h('div', { class: 'home quest-screen' },
      h('div', { class: 'home-top' }, h('button', { class: 'icon-btn', onclick: showHome }, '⬅️'), bankPill()),
      h('h1', { class: 'title' }, 'Quests'),
      h('div', { class: 'streak-card' + (playedToday ? ' lit' : '') },
        h('div', { class: 'streak-fire' }, '🔥'),
        h('div', null,
          h('div', { class: 'streak-num' }, `${streak} day${streak === 1 ? '' : 's'} in a row`),
          h('div', { class: 'q-sub' }, (playedToday ? 'You played today! ' : 'Play today to keep your streak! ') +
            (next ? `${next} days = 🥇 Gold Chest` : '') + (s.best > 1 ? ` · Best: ${s.best}` : '')),
          state.shields ? h('div', { class: 'q-sub' }, `🛡️ ${state.shields} streak shield${state.shields === 1 ? '' : 's'}: covers a missed day automatically`) : '')),
      h('div', { class: 'quest-list' },
        giftCard,
        extras().questCards?.() || '',
        h('h2', { class: 'section-title' }, 'Daily quests ', h('span', { class: 'q-sub' }, `new in ${hoursLeft}h`)),
        d.quests.map((q) => row(q, '+5 🧱', () => { q.claimed = true; earn(5); beep('coin'); save(); showQuests(); })),
        bonus,
        h('h2', { class: 'section-title' }, 'Weekly quests ', h('span', { class: 'q-sub' }, `new in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`)),
        state.weekly.quests.map((q) => row(q, '🥇 chest', () => { claimChest('gold', {
          weekly: { ...state.weekly, quests: state.weekly.quests.map(task => task === q ? { ...task, claimed: true } : task) }
        }); })))));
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
    const level = DATA.levels[index], place = window.LevelPlace?.get(state, level);
    if (!place) return startLevel(index);
    if (place.done >= place.tasks.length) return finishLevel(index, place.earned, place.mistakes); // left on the last beat
    clear();
    chapterPlay?.theme(app, index, 'event');
    const total = place.tasks.length;
    app.appendChild(h('div', { class: 'stage place-screen' },
      botSVG('hero-bot small-bot'),
      h('h1', { class: 'title' }, 'Welcome back!'),
      h('div', { class: 'prompt big' }, `${level.title}: ${place.done} of ${total} done`),
      h('div', { class: 'place-bar', 'aria-hidden': 'true' }, h('i', { style: `width:${place.done / total * 100}%` })),
      place.mistakes || place.slip ? '' : h('div', { class: 'prompt' }, '⭐ Perfect so far!'),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => startLevel(index, place) }, '▶ Keep going'),
        h('button', { class: 'btn secondary', onclick: () => { window.LevelPlace.clear(state, level); save(); startLevel(index); } }, '↺ Start over'),
        h('button', { class: 'btn secondary', onclick: showHome }, '🏠 Home'))));
  }
  function planLevel(index) {
    const level = DATA.levels[index];

    // Variety between runs: words, chain, creatures and sentences from his last run
    // of this level go to the back of the queue; up to 3 words he has needed help
    // with come back when they are due (review.js), otherwise one review word comes
    // from any earlier level; and the task order is mixed (chain steps stay together). More words live in variety.js.
    const memo = state.recent || (state.recent = {});
    const last = memo[level.id] || {};
    const freshFirst = (list, seenList, key = (x) => x) => {
      const seen = new Set(seenList || []);
      return shuffle(list.filter((x) => !seen.has(key(x)))).concat(shuffle(list.filter((x) => seen.has(key(x)))));
    };
    const chains = (level.chains || (level.chain ? [level.chain] : [])).filter((c) => c.length >= 2);
    const chain = chains.length ? freshFirst(chains, [last.chain], (c) => c.join())[0] : null;
    const nBuild = chain ? 3 : 5, nRead = 3;
    window.WordReview?.seed(state, dayKey());
    window.Everyday?.start(state, dayKey());
    const back = window.WordReview?.due(state, dayKey(), 3) || [];
    const backWords = new Set(back.map((b) => wordOf(b.word)));
    // A short story takes the place of one building word, one reading word and one creature (levelstory.js)
    const story = state.settings.levelStories !== false && window.LevelStory?.get(level) ? 1 : 0;
    // adapt.js: longer words first when he is reading strongly, easier ones when he needs practice.
    const seenWords = new Set(last.words || []), harder = (list) => window.Adapt?.order(state, level, shuffle(list)) || shuffle(list);
    const pool = harder(level.forge.filter((w) => !seenWords.has(w))).concat(harder(level.forge.filter((w) => seenWords.has(w)))).filter((w) => !backWords.has(wordOf(w)));
    const helped = (w) => state.hints[wordOf(w)] || 0;
    // Words coming back take the review slot first, then one reading and one building slot.
    const buildWords = pool.slice(0, Math.max(2, nBuild - (back.length > 2 ? 1 : 0) - story));
    const readWords = pool.slice(nBuild, nBuild + nRead - (back.length > 1 ? 1 : 0) - story);
    const earlier = DATA.levels.slice(0, index).filter((l) => !l.locked);
    if (back.length) { /* the due words are added below */ }
    else if (window.Adapt?.levelTier(state, level) === 0) buildWords.push(pool[nBuild + nRead] || pool[0]); // more of this pattern
    else if (earlier.length) {
      // closer levels are more likely; words he needed help with are preferred half the time
      const lv = earlier[earlier.length - 1 - Math.floor(Math.random() ** 2 * earlier.length)];
      const hard = lv.forge.filter((w) => helped(w) && !window.WordReview?.learned(state, wordOf(w)));
      buildWords.push(hard.length && Math.random() < 0.5 ? pick(hard, 1)[0] : pick(lv.forge, 1)[0]);
    } else buildWords.push(pool[nBuild + nRead] || pool[0]);
    const known = story && window.LevelStory.again(state, level); // read twice already: one read, at the end
    const creatures = freshFirst(level.creatures, last.creatures).slice(0, 2 - (known ? 0 : story));
    const signals = freshFirst(level.signals, last.signals, (s) => s.text).slice(0, 2);
    memo[level.id] = { words: buildWords.concat(readWords), chain: chain ? chain.join() : null, creatures, signals: signals.map((s) => s.text), passage: last.passage };
    save();

    const first = { type: 'forge', word: buildWords[0], level };
    const rest = shuffle([].concat(
      buildWords.slice(1).map((w) => ({ type: 'forge', word: w, level })),
      readWords.map((w) => ({ type: 'read', word: w, level })),
      back.map((b) => ({ type: b.type, word: b.word, plain: b.plain, level, back: true })),
      creatures.map((w, i) => ({ type: 'creature', word: w, level, seed: Math.floor(Math.random() * 100) + i })),
      signals.map((s) => ({ type: 'signal', signal: s, level }))));
    if (chain) {
      const steps = chain.slice(1).map((w, i) => ({ type: 'chain', from: chain[i], word: w, level }));
      rest.splice(1 + Math.floor(Math.random() * (rest.length - 1)), 0, ...steps);
    }
    const tasks = [first].concat(rest);
    // The last of this level's own building words can become a short passage (adapt.js).
    const swap = tasks.filter((t) => t.type === 'forge' && t !== first && !t.back && level.forge.includes(t.word)).pop();
    if (swap) swap.canSwap = true;
    // Eight more steps in every level (everyday.js): three everyday words (build, build, then
    // spell one from memory) and five foods, spread through the level.
    if (window.Everyday && state.settings.everyday !== false) {
      const E = window.Everyday, used = new Set(tasks.filter((t) => t.word).map((t) => wordOf(t.word)));
      const step = (type) => (w) => ({ type, word: E.rawFor(state, w), level, everyday: true });
      const words = E.plan(state, dayKey(), used, level.id), food = E.foods(state, dayKey(), used);
      const spell = words.memory.length ? words.memory.map(step('memory')) : words.extra ? [{ ...step('forge')(words.extra), spell: words.build }] : [];
      const lists = [words.build.map(step('forge')).concat(spell), food.read.map(step('read')), [...food.build.map(step('forge')), ...food.memory.map(step('memory'))]];
      // Take turns, reads first: read, build, build, and so on. The spelling steps come last in their lists.
      const items = [];
      for (let i = 0; i < 4; i++) for (const list of [lists[1], lists[0], lists[2]]) if (list[i]) items.push(list[i]);
      const size = tasks.length;
      items.map((t, i) => [t, Math.round(size * (i + 1) / (items.length + 0.5))]).reverse().forEach(([t, i]) => {
        while (tasks[i]?.type === 'chain' && tasks[i - 1]?.type === 'chain') i++; // chains stay together
        tasks.splice(i, 0, t);
      });
    }
    if (story) window.LevelStory.place(tasks, level, known);
    if (state.settings.adaptive !== false) window.SoundSort?.place(tasks, state, DATA.levels, index);
    return tasks;
  }
  // place: where he left off (place.js), or nothing for a new run
  function startLevel(index, place) {
    const level = DATA.levels[index], memo = state.recent || (state.recent = {});
    const lastPassage = memo[level.id]?.passage;
    const tasks = place ? place.tasks : planLevel(index);
    const total = tasks.length;
    let done = place?.done || 0, earnedRun = place?.earned || 0, actionDone = !!place?.action;
    let mistakes = place?.mistakes || 0; // steps not right first time (medals.js)
    let slip = !!place?.slip; // he left in the middle of a step that had already gone wrong
    const keepPlace = (n, extra) => window.LevelPlace?.keep(state, level, tasks, { done: n, earned: earnedRun, mistakes, action: actionDone, ...extra });

    clear();
    const home = h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => {
      if (done && done < total && stage.dataset.step === String(done) && (taskHinted || taskRetried || taskWrong)) { keepPlace(done, { slip: true }); save(); }
      showHome();
    } }, '🏠');
    const bridge = h('div', { class: 'bridge' });
    for (let i = 0; i < total; i++) bridge.appendChild(h('div', { class: 'slot' + (i < done ? ' filled' : ''), style: i < done && !chapterPlay ? 'background:' + (level.boss?.color || '#ff9b3d') : '' }));
    chapterPlay?.theme(app, index, 'level');
    const bot = chapterPlay?.runner
      ? chapterPlay.runner(h, SKIN_BY_ID[state.skin] || SKIN_BY_ID.classic, PET_BY_ID[state.pet], ITEM_BY_ID['aura:' + state.aura])
      : botSVG('bot equipped');
    if (chapterPlay) {
      bridge.appendChild(h('span', { class: 'destination', 'aria-label': level.boss.name,
        html: window.ForgeAdventure?.picture(index) || bossSVG(level.boss.color) }));
    }
    bridge.appendChild(bot);
    const bank = bankPill();
    const stage = h('div', { class: 'stage' });
    app.appendChild(h('div', { class: 'topbar' }, home, bridge, bank));
    app.appendChild(stage);

    chapterPlay?.bar(app);
    const placeBot = () => {
      if (chapterPlay?.progress) chapterPlay.progress(bridge, done, total);
      else bot.style.left = ((done + 0.5) / total * 100) + '%';
    };
    placeBot();

    const advance = (extra) => {
      const gain = REWARD.perTask + (taskHinted ? 0 : REWARD.noHintBonus) + (extra > 0 ? extra : 0);
      earnedRun += gain;
      keepPlace(done + 1); // saved together with the blocks
      earn(gain);
      popGain(bank, gain);
      const slot = bridge.children[done];
      slot.classList.add('filled');
      if (!chapterPlay) slot.style.background = level.boss ? level.boss.color : '#ff9b3d';
      done++;
      placeBot();
      if (done >= total) setTimeout(() => { if (stage.isConnected) finishLevel(index, earnedRun, mistakes); }, 700);
      else if (!actionDone && done === Math.floor(total / 2) && extras().actionBreak && state.settings.actionBreaks !== false) {
        // A one-minute action game halfway through (action.js), then back to reading.
        setTimeout(() => {
          if (!stage.isConnected) return;
          actionDone = true; keepPlace(done); save();
          stage.dataset.kind = 'action';
          stage.innerHTML = '';
          extras().actionBreak({ stage, level, index,
            gain: (n) => { earnedRun += n; keepPlace(done); earn(n); popGain(bank, n); },
            resume: () => { if (stage.isConnected) runTask(tasks[done]); } });
        }, 650);
      }
      else setTimeout(() => { if (stage.isConnected) runTask(tasks[done]); }, 650);
    };

    const runTask = (t) => {
      const passage = t.canSwap && window.Adapt?.levelTier(state, level) === 2 && window.Adapt.passage(level, lastPassage);
      if (passage) { t = { type: 'passage', passage, level }; (memo[level.id] ||= {}).passage = passage.q; save(); }
      // No older word is ready to spell from memory: use one he just built without help.
      const built = t.spell?.find((w) => state.everyday?.[w]?.b && state.everyday[w].last === dayKey() && !state.everyday[w].m);
      if (built) t = { type: 'memory', word: window.Everyday.rawFor(state, built), level, everyday: true };
      taskHinted = false; taskRetried = slip; slip = false;
      taskWrong = 0; taskTried = []; taskHints = 0;
      stage.dataset.step = done;
      const began = Date.now();
      stage.dataset.kind = t.type;
      stage.innerHTML = '';
      let used = false; // a task can only count once, even if a button is tapped twice
      const once = (extra) => {
        if (used || !stage.isConnected) return;
        used = true;
        if (!taskHinted && !taskRetried && taskWrong < 2 && t.word && t.type !== 'creature') {
          window.WordReview?.[taskWrong ? 'hold' : 'pass'](state, wordOf(t.word), dayKey());
        }
        const tried = t.word || t.signal?.options[0];
        const clean = !taskHinted && !taskRetried && !taskWrong;
        if (!clean) mistakes++;
        window.Track?.step(state, dayKey(), t.type, clean, Date.now() - began);
        if (['forge', 'memory', 'chain'].includes(t.type) && (taskWrong || taskHints)) window.Track?.miss(state, t.type, wordOf(t.word), taskTried, taskHints);
        if (t.everyday || t.type === 'memory') window.Everyday.done(state, wordOf(t.word), t.type, clean, dayKey());
        else if (tried && !t.plain && !(t.back && window.Everyday?.has(state, tried.replace(/[-|]/g, '')))) window.Adapt?.record(state, tried, level, clean, !['read', 'creature'].includes(t.type));
        track([{ forge: 'build', memory: 'build', chain: 'build', read: 'read', passage: 'read', creature: 'creature', signal: 'signal', story: 'read', sort: 'read' }[t.type]].concat(taskHinted ? [] : ['clean']));
        advance(typeof extra === 'number' ? extra : 0);
      };
      once.keep = () => keepPlace(done, taskHinted || taskRetried ? { slip: true } : {}); // what this step has done so far
      ({ forge: taskForge, chain: taskChain, read: taskRead, creature: taskCreature, signal: taskSignal, passage: taskPassage, memory: taskMemory, story: taskStory, sort: taskSort })[t.type](stage, t, once);
      chapterPlay?.styleTask(stage);
    };
    runTask(tasks[done]);
  }

  function popGain(bankEl, n) {
    const num = bankEl.querySelector('.bank-n');
    if (num) num.textContent = String(state.bank);
    bankEl.appendChild(h('span', { class: 'gain' }, '+' + n));
    bankEl.classList.remove('bump'); void bankEl.offsetWidth; bankEl.classList.add('bump');
    beep('coin');
    setTimeout(() => { const g = bankEl.querySelector('.gain'); if (g) g.remove(); }, 900);
  }

  function medalRow(medal) {
    if (!medal) return '';
    if (medal.n == null) return h('div', { class: 'medal-note' }, medal.note);
    return h('div', { class: 'medal-row' + (medal.n ? '' : ' perfect') }, h('span', { class: 'medal-pop', html: window.Medals.svg(medal.n) }),
      h('div', null, h('b', null, medal.title), medal.note ? h('small', null, medal.note) : ''));
  }
  function finishLevel(index, earnedRun, mistakes) {
    const level = DATA.levels[index];
    state.completed[level.id] = (state.completed[level.id] || 0) + 1;
    window.LevelPlace?.clear(state, level);
    const medal = window.Medals?.finish(state, level.id, mistakes);
    save();
    track('level');
    extras().pathStep?.('level');
    clear(true);
    chapterPlay?.theme(app, index, 'event');
    beep('win');
    if (medal?.n === 0) narrate('announce.perfect', 'Perfect level! Zero mistakes!');
    if (state.battles[level.id]) return showCamp(index, earnedRun, null, medal);
    const boss = level.boss || { name: 'Boss', color: '#ff5d6c' };
    if (medal?.n !== 0) narrate('announce.level_complete', 'Level done!');
    narrate(['boss.' + level.id, 'announce.boss_incoming'], boss.name + ' is here!');
    app.appendChild(h('div', { class: 'stage' },
      h('div', { class: 'prompt big' }, 'Level done! ', h('b', null, `+${earnedRun} 🧱`)),
      medalRow(medal),
      h('div', { class: 'boss-pic warn-in', html: window.ForgeAdventure?.picture(index) || bossSVG(boss.color) }),
      h('h1', { class: 'title' }, `${boss.name} is here!`),
      h('div', { class: 'prompt' }, `Build words fast to beat it. You have ${BOSS.strikes} strikes!`),
      h('div', { class: 'row' },
        h('button', { class: 'btn boss-go', onclick: () => bossFight(index) }, '⚔️ Fight!'),
        h('button', { class: 'btn ghost', onclick: showHome }, 'Not now'))
    ));
  }

  // ------------------------------------------------------------------
  // A break keeps the current attempt. Only a retreat advances assistance.
  // ------------------------------------------------------------------
  let bossTimer = null;
  function stopBossTimer() { if (bossTimer) { clearInterval(bossTimer); bossTimer = null; } }

  const SHIELD = '🛡️ Shield', LIGHTNING = '⚡ Lightning', CRYSTAL = '⏳ Time Crystal';
  // One more kind of help after each loss, never several at once. Damage is always kept.
  //   1 loss: nothing else   2: healing at half speed   3: Power Up   4: no timer, no mistake limit
  const HALF_HEAL = 2, POWER_UP = 3, NO_LIMITS = 4;
  // Keep every practice reward useful once mistakes and time are unlimited.
  function availablePowers(rounds) {
    return rounds >= NO_LIMITS ? [LIGHTNING, LIGHTNING, LIGHTNING] : [SHIELD, LIGHTNING, CRYSTAL];
  }
  const bossMax = (index) => Math.min(BOSS.hpMax || 999, BOSS.hp + index * (BOSS.hpPerLevel || 0));
  // lost: what the fight just lost achieved (place.js), or nothing
  function showCamp(index, gain = 0, lost = null, medal = null) {
    clear(true);
    chapterPlay?.theme(app, index, 'event');
    const level = DATA.levels[index];
    const battle = state.battles[level.id];
    const { rounds, hp, trained } = battle;
    const shown = lost && window.SoClose?.result(level.boss.name, battle, lost, BOSS.damage);
    const headline = shown ? shown.title : 'Ready when you are!';
    // After a loss, say what gets easier next time
    const help = rounds >= NO_LIMITS ? 'Take your time. Tap Hint for help.' : !lost ? 'Every word you build counts.'
      : rounds === POWER_UP ? 'You can Power Up now!' : rounds === HALF_HEAL ? level.boss.name + ' heals slower now.' : level.boss.name + ' stays hurt for the rematch.';
    // Recorded lines only; the words stay on screen, so no robot voice is needed.
    if (shown?.line) narrateRecorded(shown.line);
    else narrateRecorded(['camp.' + level.id + (lost ? '_break' : '_ready'), lost ? 'camp.break' : 'camp.ready']);
    narrateRecorded(rounds >= NO_LIMITS ? 'camp.hint' : 'camp.counts');
    app.appendChild(h('div', { class: 'stage' },
      medalRow(medal) || botSVG('hero-bot small-bot'),
      h('h1', { class: 'title' }, headline),
      h('div', { class: 'prompt big' }, shown ? shown.note : level.boss.name, gain ? '   +' + gain + ' 🧱' : ''),
      window.SoClose?.meter(h, hp, bossMax(index), lost?.from) || h('div', { class: 'prompt' }, '❤️ ' + hp),
      h('div', { class: 'prompt' }, help),
      lost && window.SoClose?.words(h, say, battle.tricky) || '',
      trained ? h('div', { class: 'prompt' }, availablePowers(rounds).slice(0, trained).join('  ·  ')) : '',
      rounds >= POWER_UP && trained < availablePowers(rounds).length ? h('button', { class: 'btn', onclick: () => bossFight(index, true) }, '⚡ Power Up') : '',
      h('div', { class: 'row' },
        h('button', { class: 'btn' + (lost && rounds !== POWER_UP ? '' : ' secondary'), onclick: () => bossFight(index) }, lost ? '⚔️ Rematch!' : rounds ? '⚔️ Fight Again' : '⚔️ Continue'),
        h('button', { class: 'btn secondary', onclick: showHome }, '🏠 Take a Break'))));
  }

  function bossFight(index, training = false) {
    const level = DATA.levels[index];
    const boss = level.boss || { name: 'Boss', color: '#ff5d6c' };
    // Words: mostly this level, some from the levels just before it, a few older ones (bosswords.js).
    let words = window.BossWords
      ? window.BossWords.queue(DATA.levels, index, (w) => state.hints[w] && !window.WordReview?.learned(state, w))
      : shuffle(Array.from(new Set(DATA.levels.slice(0, index + 1).filter((l, i) => !l.locked || i === index).flatMap((l) => l.forge))));
    const pace = window.BossWords?.pace(words) || 1; // long words get more time, and the boss heals as much overall
    let wi = 0;

    clear();
    chapterPlay?.theme(app, index, 'boss');
    const maxHp = bossMax(index);
    const battle = state.battles[level.id] || { hp: maxHp, rounds: 0, trained: 0, tricky: [] };
    const assisted = battle.rounds > 0 || battle.hp < maxHp;
    const untimed = training || battle.rounds >= NO_LIMITS;
    const unlimited = untimed;
    const rewards = availablePowers(battle.rounds);
    const earned = rewards.slice(0, battle.trained);
    const duration = Math.round(BOSS.seconds * pace) + (earned.includes(CRYSTAL) ? 20 : 0);
    const healRate = BOSS.healPerSecond / pace / (battle.rounds >= HALF_HEAL ? 2 : 1); // untimed fights never heal
    let hp = battle.hp;
    let timeLeft = duration;
    let shield = earned.includes(SHIELD);
    let lightning = earned.filter(p => p === LIGHTNING).length - (battle.spent || 0);
    let current = null;
    function remember(raw) {
      battle.tricky = [raw, ...battle.tricky.filter(w => w !== raw)].slice(0, 3);
    }
    if (training) {
      words = [...new Set([...battle.tricky, ...shuffle(level.forge), ...words])];
      wi = battle.trained;
    }
    let strikes = 0, built = 0;
    const started = Math.min(maxHp, battle.hp);
    const strikeEl = h('div', { class: 'strikes' });
    let over = false;

    const hpFill = h('div', { class: 'hp-fill' });
    const hpText = h('div', { class: training ? 'prompt' : 'hp-text' });
    const timeFill = h('div', { class: 'time-fill' });
    const timeText = h('div', { class: 'time-text' });
    const pic = h('div', { class: 'boss-pic', html: window.ForgeAdventure?.picture(index) || bossSVG(boss.color) });
    const fx = h('div', { class: 'boss-fx' });
    const area = h('div', { class: 'boss-area' });

    app.appendChild(h('div', { class: 'boss-screen' },
      h('div', { class: 'boss-head' },
        h('button', { class: 'icon-btn', onclick: () => { if (!over) { over = true; showHome(); } } }, '🏠'),
        h('div', { class: 'boss-name' }, training ? 'Power Up' : boss.name),
        training ? hpText : h('div', { class: 'hp-bar' }, hpFill, hpText)),
      training ? botSVG('hero-bot small-bot') : h('div', { class: 'boss-stage' }, h('div', { class: 'boss-wrap' }, pic, fx)),
      h('div', { class: 'boss-mid' }, untimed ? h('div', { class: 'prompt' }, 'Take your time') : h('div', { class: 'time-bar' }, timeFill, timeText), strikeEl),
      area
    ));

    chapterPlay?.bar(app);
    const draw = () => {
      hpFill.style.width = Math.max(0, hp / maxHp * 100) + '%';
      strikeEl.innerHTML = '';
      strikeEl.textContent = training ? rewards[battle.trained] || 'Ready!' :
        (shield && !unlimited ? '🛡️ ' : '') + (lightning ? '⚡ ' : '') + (unlimited ? '∞ tries' : '⭐'.repeat(BOSS.strikes - strikes));
      hpText.textContent = training ? battle.trained + ' / 3' : '❤️ ' + Math.ceil(hp);
      timeFill.style.width = Math.max(0, timeLeft / duration * 100) + '%';
      timeText.textContent = `⏱️ ${Math.ceil(timeLeft)}`;
      timeFill.classList.toggle('low', timeLeft <= 10);
    };

    // countdown 3-2-1
    (async () => {
      draw();
      if (untimed) return nextWord();
      for (const n of ['3', '2', '1', 'GO!']) {
        if (over) return;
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
        if (healRate && hp < maxHp) {
          const before = Math.ceil(hp);
          hp = Math.min(maxHp, hp + healRate * dt);
          if (Math.ceil(hp) > before) floatText('+1', 'heal');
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
      current = raw;
      const target = chunksOf(raw);
      const word = wordOf(raw);
      const lv = levelForWord(target, level).level;
      const extras = pick(fairBlocks(raw, lv.extraTiles || [], level).filter((x) => !target.includes(x)), 2);
      const tiles = shuffle(target.concat(extras));
      const used = tiles.map(() => false);
      let filled = 0;

      area.innerHTML = '';
      const syl = sylStarts(raw);
      const slots = h('div', { class: 'slots boss-slots' }, target.map((c, i) => h('div', { class: 'slot-box' + (syl.has(i) ? ' syl' : ''), 'data-letters': c.length })));
      const pool = h('div', { class: 'pool' });
      tiles.forEach((c, i) => {
        const b = h('button', { class: 'tile' }, c);
        b.onclick = () => {
          if (over || used[i] || filled === target.length) return;
          if (c === target[filled]) {
            used[i] = true; b.classList.add('used');
            const s = slots.children[filled];
            s.textContent = c; s.classList.add('full');
            filled++;
            beep('pop');
            if (filled === target.length) hit();
          } else {
            if (!training) remember(raw);
            if (unlimited) return hint();
            if (shield) { shield = false; floatText('🛡️', 'heal'); }
            else strikes++;
            draw();
            if (strikes >= BOSS.strikes) end(false, 'strikes');
            else say(word);
          }
        };
        pool.appendChild(b);
      });
      function hint() {
        const i = tiles.findIndex((c, j) => !used[j] && c === target[filled]);
        if (i >= 0) pool.children[i].classList.add('glow');
        say(word);
      }
      area.append(
        h('div', { class: 'row' }, h('button', { class: 'speak-btn', onclick: () => say(word) }, '🔊'), h('div', { class: 'prompt' }, spellingClue(raw, level) || 'Build it!'),
          untimed ? h('button', { class: 'btn secondary small', onclick: hint }, '💡 Hint') : ''),
        slots, pool
      );
      chapterPlay?.styleTask(area);
      say(word);
    }

    async function hit() {
      current = null;
      [...area.querySelectorAll('.slot-box')].forEach((s) => s.classList.add('right'));
      if (training) {
        const power = rewards[battle.trained++];
        save();
        draw();
        beep('coin');
        area.replaceChildren(h('div', { class: 'prompt big' }, power + ' earned!'));
        await wait(1100);
        if (over) return;
        return battle.trained === rewards.length ? showCamp(index) : nextWord();
      }
      built++;
      const damage = Math.min(hp, BOSS.damage * (lightning ? 2 : 1));
      if (lightning) {
        battle.spent = (battle.spent || 0) + 1;
        lightning--;
      }
      hp -= damage;
      if (hp > 0) {
        // Save the lowest health reached so a break never costs progress.
        battle.hp = Math.min(battle.hp, Math.ceil(hp));
        state.battles[level.id] = battle;
        save();
      }
      pic.classList.remove('ouch'); void pic.offsetWidth; pic.classList.add('ouch');
      floatText('-' + Math.ceil(damage), 'dmg');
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

      if (!won) {
        if (current) remember(current);
        battle.rounds++;
        battle.spent = 0;
        battle.trained = 0;
        window.Track?.fight(state, { id: level.id, won: false, why, wrong: strikes, try: battle.rounds, built, hp: Math.ceil(hp), max: maxHp, secs: Math.round(duration - Math.max(0, timeLeft)) });
        const lost = { from: started, built, best: battle.best || 0 };
        battle.best = Math.max(lost.best, built);
        state.battles[level.id] = battle;
        earn(REWARD.bossTry);
        track('bossFight');
        showCamp(index, REWARD.bossTry, lost);
        return;
      }

      delete state.battles[level.id];
      const secs = Math.round(duration - Math.max(0, timeLeft));
      window.Track?.fight(state, { id: level.id, won: true, wrong: strikes, try: (battle.rounds || 0) + 1, built, hp: 0, max: maxHp, secs });
      const best = !assisted && (!state.bossBest[level.id] || secs < state.bossBest[level.id]);
      if (best) state.bossBest[level.id] = secs;
      state.bossWins[level.id] = (state.bossWins[level.id] || 0) + 1;
      state.chests.wood++;
      const loot = ['📦 +1 Wood Chest'];
      window.ForgeAdventure?.won(index, state, DATA.levels, loot);
      if (battle.rounds && !state.comebacks[level.id]) {
        state.comebacks[level.id] = true;
        state.chests.silver++;
        loot.push('🏆 Comeback King! +1 Silver Chest');
      }
      const card = 'card:' + level.id;
      if (!state.collection[card]) {
        state.collection[card] = 1;
        loot.push('🃏 New card: ' + boss.name + '!');
      }
      earn(REWARD.bossWin);
      track(['bossFight', 'bossWin']);
      extras().pathStep?.('level');
      pic.classList.add('defeated');
      beep('win');
      narrate('announce.boss_defeated', 'You beat ' + boss.name + '!');
      if (loot.some(l => l.includes('Comeback'))) announce('announce.comeback');
      setTimeout(() => {
        clear(true);
        chapterPlay?.theme(app, index, 'event');
        app.appendChild(h('div', { class: 'stage' },
          h('div', { class: 'reward-icon' }, '👑'),
          h('h1', { class: 'title' }, 'You beat ' + boss.name + '!'),
          h('div', { class: 'prompt big' }, assisted ? 'You kept going!' :
            'Time: ' + secs + ' seconds' + (best ? ' — new best! 🏁' : ' (best: ' + state.bossBest[level.id] + 's)')),
          h('div', { class: 'prompt big' }, h('b', null, '+' + REWARD.bossWin + ' 🧱')),
          h('div', { class: 'prompt big loot-line' }, loot.join('  ·  ')),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: showLoot }, '🎁 Open chest'),
            h('button', { class: 'btn secondary', onclick: () => bossFight(index) }, '⚔️ Fight again'),
            h('button', { class: 'btn secondary', onclick: showHouse }, '🏠 My House'),
            h('button', { class: 'btn secondary', onclick: () => showAdventure({victory:index}) }, 'Adventure'),
            h('button', { class: 'btn secondary', onclick: showHome }, 'Done'))
        ));
      }, 1300);
    }
  }

  // ---------- Task: hear a word, build it from blocks ----------
  // Mirror Mile includes pairs that sound identical. Keep the meaning visible
  // for word building, including later reviews and timed boss rounds.
  const mirrorLevel = DATA.levels.findIndex(l => l.id === 'homo');
  const meanings = new Map(Object.entries({
    there:'Go over ___.', their:'It is ___ dog.', two:'I have ___ cats.', too:'Me ___!',
    here:'Come ___.', hear:'I ___ a bell.', where:'___ is my hat?', wear:'I ___ a hat.',
    see:'I ___ a star.', sea:'Sail the ___.', bee:'A ___ buzzes.', know:'I ___ the way.',
    right:'Turn ___.', write:'___ a note.', meet:'___ my friend.', meat:'Dogs eat ___.',
    flower:'Pick a ___.', flour:'Bake with ___.'
  }));
  function spellingClue(raw, level) {
    if (mirrorLevel < 0 || DATA.levels.indexOf(level) < mirrorLevel) return '';
    return meanings.get(wordOf(raw));
  }
  // "night" would be a fair answer to the sound of "knight", so that block stays out.
  const fairBlocks = (raw, tiles, level) => window.Adapt && !spellingClue(raw, level) ? window.Adapt.fair(raw, tiles) : tiles;
  // Wrong blocks to mix in. A word coming back always gets the usual ones.
  function spareBlocks(raw, usual, level, back) {
    const list = shuffle(usual.filter((x) => !chunksOf(raw).includes(x)));
    if (!window.Adapt || spellingClue(raw, level)) return list.slice(0, 3);
    return window.Adapt.spares(raw, list, back ? 1 : window.Adapt.wordTier(state, raw, level));
  }
  function taskForge(stage, t, advance) {
    const target = chunksOf(t.word);
    const lv = levelForWord(target, t.level).level;
    const own = (t.back || t.everyday) && window.Everyday?.has(state, wordOf(t.word)); // its own wrong blocks
    buildTask(stage, {
      prompt: spellingClue(t.word, t.level) || own && window.Everyday.clue(wordOf(t.word)) || 'Build the word',
      word: wordOf(t.word), target, start: target.map(() => null), syl: sylStarts(t.word),
      tiles: shuffle(target.concat(own ? window.Everyday.spares(state, wordOf(t.word)) : spareBlocks(t.word, lv.extraTiles || t.level.extraTiles, t.level, t.back))),
      advance
    });
  }

  // ---------- Task: change one block to make the next word ----------
  function taskChain(stage, t, advance) {
    const from = chunksOf(t.from), target = chunksOf(t.word);
    const changed = target.filter((c, i) => c !== from[i]);
    buildTask(stage, {
      prompt: spellingClue(t.word, t.level) || 'Change one block',
      fromWord: wordOf(t.from),
      word: wordOf(t.word), target, start: from.slice(), syl: sylStarts(t.word),
      tiles: shuffle(changed.concat(pick(fairBlocks(t.word, t.level.extraTiles, t.level).filter((x) => !changed.includes(x)), 3))),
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
    const fromNote = o.chain ? h('div', { class: 'prompt' }, 'Start with ', h('b', null, o.fromWord)) : null;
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
          'data-letters': o.target[i].length,
          onclick: () => { if (locked || !c) return; emptySlot(i); beep('pop'); render(); }
        }, c || ''));
      });
      poolRow.innerHTML = '';
      const glowIdx = hintStep >= 2 ? nextNeeded() : -1;
      o.tiles.forEach((c, i) => {
        poolRow.appendChild(h('button', { class: 'tile' + (tileState[i] ? ' used' : '') + (glowIdx === i ? ' glow' : ''), onclick: () => placeTile(i) }, c));
      });
      chapterPlay?.fit(slotRow, poolRow);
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
        // A second wrong build means the word needed help, hint or not (review.js)
        taskTried.push(slots.join('-'));
        if (++taskWrong === 2) { comeBack(o.word); save(); }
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
    const epoch = voiceEpoch;
    setTimeout(() => {
      if (epoch === voiceEpoch) afterNarration(() => speakBtn.isConnected && !locked, () => say(o.word));
    }, 300);
  }

  // ---------- Task: look, hide, then spell it from memory (everyday.js) ----------
  // Which letters of a match b in order (longest common run of letters).
  function matched(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0)), hit = new Set();
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return hit;
  }
  function taskMemory(stage, t, advance) {
    const word = wordOf(t.word), E = window.Everyday;
    let typed = '', locked = false;
    const speaker = () => h('button', { class: 'speak-btn', 'aria-label': 'Hear the word', onclick: () => say(word) }, '🔊');
    const letters = (text, good, cls) => h('div', { class: 'spell-line ' + cls }, [...text].map((c, i) => h('span', { class: good.has(i) ? '' : 'off' }, c)));
    const show = (...kids) => { stage.replaceChildren(...kids); chapterPlay?.styleTask(stage); };

    function look() {
      const syl = sylStarts(t.word);
      show(h('div', { class: 'prompt' }, 'Look at it. Say it.', speaker()),
        h('div', { class: 'big-word split' }, chunksOf(t.word).map((c, i) => h('span', { class: 'chunk' + (syl.has(i) ? ' syl' : '') }, c))),
        h('div', { class: 'prompt spell-tip' }, E.tip(word)),
        h('button', { class: 'btn', onclick: () => { beep('pop'); spell(); } }, '🙈 Hide it and spell'));
    }
    function spell(copy) {
      typed = ''; locked = false;
      const line = h('div', { class: 'spell-line', 'aria-live': 'polite' });
      const draw = () => { line.replaceChildren(...(typed ? [...typed].map((c) => h('span', null, c)) : []), h('i')); done.disabled = typed.length < 2; };
      const press = (c) => { if (locked || typed.length >= word.length + 4) return; typed += c; beep('pop'); draw(); };
      const done = h('button', { class: 'btn', onclick: check }, 'Check ✓');
      const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm' + (word.includes("'") ? "'" : '')];
      const keys = h('div', { class: 'spell-keys' }, rows.map((r, n) => h('div', null, [...r].map((c) => h('button', { class: 'key', onclick: () => press(c) }, c)),
        n === 2 ? h('button', { class: 'key wide', 'aria-label': 'Delete', onclick: () => { if (!locked && typed) { typed = typed.slice(0, -1); beep('pop'); draw(); } } }, '⌫') : '')));
      show(h('div', { class: 'prompt' }, copy ? 'Copy it this time' : E.clue(word) || 'Now spell it', speaker()),
        copy ? letters(word, new Set([...word].keys()), 'right') : '', line, keys,
        h('div', { class: 'row' }, copy ? '' : h('button', { class: 'btn secondary small', onclick: () => { if (!locked) { addHint(word); look(); say(word); } } }, '👀 Look again'), done));
      draw();
    }
    async function check() {
      if (locked) return;
      locked = true;
      if (typed === word) {
        stage.querySelector('.spell-line:not(.right)').classList.add('right');
        beep('good');
        await say(word);
        if (stage.isConnected) advance();
        return;
      }
      beep('bad');
      logAttempt({ word, heard: typed, result: 'spelled' });
      E.slip(state, word, typed);
      // The same rule as building: a second wrong try means the word needed help.
      const again = ++taskWrong >= 2;
      if (taskWrong === 2) comeBack(word);
      save();
      show(h('div', { class: 'prompt' }, taskWrong > 1 ? 'Nearly!' : 'So close! Look at the difference.', speaker()),
        letters(typed, matched(typed, word), 'yours'), letters(word, matched(word, typed), 'real'),
        h('div', { class: 'prompt spell-tip' }, E.tip(word)),
        h('button', { class: 'btn', onclick: () => { beep('pop'); spell(again); } }, again ? 'Copy it' : 'Try again'));
    }
    look();
    const epoch = voiceEpoch;
    setTimeout(() => { if (epoch === voiceEpoch) afterNarration(() => stage.isConnected && !!stage.querySelector('.big-word'), () => say(word)); }, 300);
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
    const hw = hintWord(t.word, t.level, t.plain, t.everyday);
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
        taskRetried = true;
        comeBack(word);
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
    const hw = hintWord(t.word, t.level, t.plain, t.everyday);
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
    const hw = hintWord(t.word, t.level, t.plain, t.everyday);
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
      if (!fb.isConnected) return;
      fb.textContent = 'It sounds like…';
      await say(word);
      fb.textContent = 'Did they match?';
      controls.append(
        h('button', { class: 'btn', onclick: () => { logAttempt({ word, heard: '', result: 'self-match:' + o.kind, hints: hw.step }); beep('good'); advance(); } }, '✓ Matched'),
        h('button', { class: 'btn secondary', onclick: () => { taskRetried = true; comeBack(word); logAttempt({ word, heard: '', result: 'self-retry:' + o.kind, hints: hw.step }); fb.textContent = ''; step1(); } }, '↻ Try again'),
        myClip ? h('button', { class: 'btn ghost', onclick: () => playBlob(myClip) }, 'Hear me again') : ''
      );
    }
    stage.append(o.visual || '', h('div', { class: 'prompt' }, o.prompt), hw.el, controls, fb);
    step1();
  }

  // ---------- Task: read a creature's made-up name ----------
  function taskCreature(stage, t, advance) {
    const o = { prompt: 'Say the creature’s name', kind: 'creature', visual: chapterPlay?.critter(h, t.seed) || creatureSVG(t.seed) };
    if (state.settings.mode === 'together') return taskGrownUpCheck(stage, t, advance, o);
    taskSayAndCheck(stage, t, advance, o);
  }

  // ---------- Task: pick the word that fits the sentence ----------
  function taskSignal(stage, t, advance) {
    const s = t.signal;
    const answer = s.options[0];
    const text = s.text.replace('___', answer);
    const tokens = s.text.split(/\s+/);
    const gap = tokens.findIndex(w => w.includes('___'));
    let locked = false, held = false;
    const spans = tokens.map((w, i) => i === gap
      ? h('span', { class: 'blank' }, w.replace('___', '\u00a0'))
      : h('span', { class: 'w', onclick: () => {
          if (locked) return;
          addHint(norm(w));
          say(norm(w) || w);
        } }, w));
    const sentence = h('div', { class: 'sentence' }, spans);
    const fb = h('div', { class: 'feedback' });
    const opts = h('div', { class: 'options' }, shuffle(s.options).map((opt) => {
      const b = h('button', { class: 'option' }, opt);
      b.onclick = async () => {
        if (locked || held || b.classList.contains('dim')) return;
        if (opt === answer) {
          locked = true;
          b.classList.add('right');
          spans[gap].textContent = tokens[gap].replace('___', opt);
          interruptSpeech();
          beep('good');
          fb.className = 'feedback good'; fb.textContent = 'Signal fixed!';
          // Match the complete sentence so a later wording change cannot
          // accidentally play an old answer. Keep punctuation with its word.
          const [file, cues] = window.SENTENCES?.[text] || [];
          const session = wordHighlighter(spans, () => cues);
          signalPlayback = session;
          const played = file && await playDecoded(file, async () => {
            const response = await fetch(file);
            if (!response.ok) throw new Error('Missing sentence');
            return response.arrayBuffer();
          }, session);
          if (!played && !session.cancelled) await speakTTS(text);
          if (session.cancelled || !sentence.isConnected) return;
          session.stop();
          lastPrompt = performance.now();
          signalPlayback = null;
          advance();
        } else {
          taskHinted = true;
          beep('bad');
          b.classList.add('shake', 'dim');
          comeBack(answer);
          logAttempt({ word: answer, chose: opt, result: 'sentence-wrong-pick' });
          // Stop the guessing: put his word in, read the sentence back, then let him choose again.
          held = true;
          opts.classList.add('held');
          const same = extras().soundsSame?.(opt, answer);
          spans[gap].textContent = tokens[gap].replace('___', opt);
          spans[gap].classList.add('trying');
          fb.className = 'feedback warn';
          fb.textContent = same ? 'They sound the same! Look at the spelling.' : 'Listen. Does it make sense?';
          const clip = !same && window.wordAudio?.get('try: ' + s.text.replace('___', opt));
          interruptSpeech();
          await Promise.all([wait(clip ? 1200 : 2600), clip && playDecoded('word.try', clip)]);
          lastPrompt = performance.now();
          if (locked || !sentence.isConnected) return;
          spans[gap].textContent = tokens[gap].replace('___', '\u00a0');
          spans[gap].classList.remove('trying');
          fb.textContent = same ? 'Which spelling fits?' : 'Read it again. Which word fits?';
          opts.classList.remove('held');
          held = false;
        }
      };
      return b;
    }));
    stage.append(
      h('div', { class: 'prompt' }, 'Pick the word that fits'),
      sentence, opts,
      h('div', { class: 'prompt', style: 'font-size:16px' }, 'Tap any word to hear it.'),
      fb
    );
  }

  // ---------- Task: the level's short story, read twice (levelstory.js) ----------
  function taskStory(stage, t, advance) {
    window.LevelStory.run(stage, t, advance, { back: comeBack, keep: advance.keep, slip: () => { taskHinted = true; }, quiet: interruptSpeech, style: (n) => chapterPlay?.styleTask(n) });
  }

  // ---------- Task: shun or zhun (soundsort.js) ----------
  function taskSort(stage, t, advance) {
    window.SoundSort.run(stage, t, advance, { back: comeBack, miss: (word, said) => window.Track?.miss(state, 'sort', word, [said]), slip: () => { taskHinted = true; }, style: (n) => chapterPlay?.styleTask(n) });
  }

  // ---------- Task: read a short passage, then one question (passages.js, adapt.js) ----------
  function taskPassage(stage, t, advance) {
    const { t: text, q, a } = t.passage;
    let locked = false;
    const tappable = (s) => s.split(/\s+/).map((w) => h('span', { class: 'w', onclick: () => { if (!locked) { addHint(norm(w)); say(norm(w) || w); } } }, w));
    const prompt = h('div', { class: 'prompt' }, 'Read this out loud');
    const story = h('div', { class: 'sentence short-passage' }, tappable(text));
    const fb = h('div', { class: 'feedback' });
    const foot = h('div', { class: 'passage-foot' }, h('button', { class: 'btn', onclick: ask }, 'I read it ✓'));
    function ask() {
      prompt.textContent = 'What did you find out?';
      beep('pop');
      foot.replaceChildren(h('div', { class: 'sentence passage-q' }, tappable(q)),
        h('div', { class: 'options' }, shuffle(a).map((opt) => {
          const b = h('button', { class: 'option' }, opt);
          b.onclick = async () => {
            if (locked || b.classList.contains('dim')) return;
            if (opt === a[0]) {
              locked = true;
              b.classList.add('right'); beep('good');
              fb.className = 'feedback good'; fb.textContent = 'You got it!';
              await wait(700);
              advance();
            } else {
              taskHinted = true;
              beep('bad'); b.classList.add('shake', 'dim');
              fb.className = 'feedback warn'; fb.textContent = 'Look back and find it.';
            }
          };
          return b;
        })));
      chapterPlay?.styleTask(stage);
    }
    stage.append(prompt, story, foot, h('div', { class: 'prompt tap-note' }, 'Tap any word to hear it.'), fb);
  }

  // ------------------------------------------------------------------
  // My House: spend blocks
  // ------------------------------------------------------------------
  let houseTab = 'build';
  function owns(id) { return state.owned.includes(id); }
  // Keep the original save authoritative. The renderer gets a copy of house
  // fields only and can request a single purchase, never set the balance.
  function houseSnapshot() {
    const prefs = state.fortress || {};
    return {
      vault: { skin:state.skin, palette:SKIN_BY_ID[state.skin]?.p, pet:PET_BY_ID[state.pet],
        aura:ITEM_BY_ID['aura:'+state.aura], card:has(state.displayCard)?ITEM_BY_ID[state.displayCard]:null },
      owned: state.owned.slice(), balance: state.bank, equipped: { ...state.equipped },
      featured: { ...prefs.featured }, night: !!prefs.night,
      residents: { ...prefs.residents },
      vaultPets: PETS.map(p => ({ ...p, copies: state.collection['pet:' + p.id] || 0 })),
      perfect: DATA.levels.filter(l => state.medals?.[l.id] === 0).length,
      wins: Array.isArray(prefs.wins) ? prefs.wins.slice() : [],
      pet: [0, 1, 2, 3].includes(prefs.dragon) ? prefs.dragon : 0
    };
  }

  function changeHouse(action, id, preferences) {
    const it = action !== 'preferences' && Object.hasOwn(HOUSE.byId, id) ? HOUSE.byId[id] : null;
    const next = { ...state, owned: state.owned.slice(), equipped: { ...state.equipped } };
    if (action === 'buy') {
      if (!it || it.hidden || owns(id) || (it.needs && !owns(it.needs)) ||
          !Number.isSafeInteger(state.bank) || state.bank < it.cost) return false;
      next.bank -= it.cost;
      next.owned.push(id);
      const starter = HOUSE.starters[id];
      if (starter) {
        if (!owns(starter)) next.owned.push(starter);
        next.equipped[id] = starter;
      }
    } else if (action === 'equip') {
      if (!it || !owns(id) || !['walls', 'roof', 'door'].includes(it.cat)) return false;
    } else if (action !== 'preferences') return false;
    if (it && ['walls', 'roof', 'door'].includes(it.cat)) next.equipped[it.cat] = id;
    if (preferences) {
      const featured = {};
      for (const [cat, item] of Object.entries(preferences.featured)) {
        if (next.owned.includes(item) && HOUSE.byId[item]?.cat === cat) featured[cat] = item;
      }
      const residents = {};
      for (const [site, pet] of Object.entries(preferences.residents || {})) {
        if (next.owned.includes('moat') && (/^dock[123]$/.test(site) ||
            (HOUSE.byId[site]?.cat === 'cove' && next.owned.includes(site))) &&
            ((HOUSE.byId[pet]?.cat === 'pets' && next.owned.includes(pet)) ||
             (typeof pet === 'string' && pet.startsWith('pet:') && Object.hasOwn(PET_BY_ID, pet.slice(4)) && has(pet))) &&
            !Object.values(residents).includes(pet)) residents[site] = pet;
      }
      next.fortress = { ...state.fortress, featured, residents, night: !!preferences.night,
        dragon: preferences.pet, wins: preferences.wins.slice() };
    }
    try {
      const current = localStorage.getItem(STORE_KEY);
      if (current !== lastSaved) {
        // Another tab may have earned or spent blocks while the house was open.
        state = load();
        lastSaved = current;
        return false;
      }
      persist(next);
    } catch (e) { return false; }
    state = next;
    return true;
  }

  function showHouse() {
    clear();
    const view = h('iframe', { title: 'My House', class: 'fortress-view' });
    const waiting = h('div', { class: 'home', style: 'justify-content:center' },
      h('h2', null, 'Opening your house…'),
      h('button', { class: 'btn secondary', onclick: fallback }, 'Open simple house'));
    let ready = false;
    function fallback() {
      if (!view.isConnected) return;
      showSimpleHouse();
    }
    view.wordForgeHouse = {
      read: houseSnapshot,
      change: (action, id, prefs) => view.isConnected && changeHouse(action, id, prefs),
      ready() { ready = true; waiting.remove(); view.style.visibility = 'visible'; },
      exit() { if (view.isConnected) showHome(); },
      fallback
    };
    view.style.visibility = 'hidden';
    view.onload = () => { if (!ready) fallback(); };
    view.onerror = fallback;
    view.src = 'fortress/house.html';
    app.append(waiting, view);
  }

  function showSimpleHouse() {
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
          if (own && isLook) {
            if (changeHouse('equip', it.id)) beep('pop');
            else toast('Could not save. Please try again.');
            refresh(); return;
          }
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
            h('button', { class: 'btn', onclick: () => {
              overlay.remove();
              if (changeHouse('buy', it.id)) { beep('win'); scene.classList.remove('bought'); void scene.offsetWidth; scene.classList.add('bought'); }
              else toast('Could not save. Please try again.');
              refresh();
            } }, 'Buy!'),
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
      h('p', null, `Perfect levels: ${window.Medals?.perfect(state, DATA.levels.map((l) => l.id)) || 0} of ${DATA.levels.length}. Badges are for 2, 1 or no mistakes. A wrong try, a hint or “Try again” counts once per step; bosses don’t count.`),
      h('p', null, `Blocks: ${state.bank} to spend · ${state.earned} earned in total · ${state.owned.length} house items`),
      h('p', null, `Streak: ${streakNow()} ${streakNow() === 1 ? 'day' : 'days'} (best ${state.streak.best || 0}) · Chests opened: ${state.opened || 0} · Collection: ${ownedCount()} / ${ALL_ITEMS.length}`),
      h('table', null,
        h('tr', null, h('th', null, 'Level'), h('th', null, 'Pattern'), h('th', null, 'Finished'), h('th', null, 'Badge'), h('th', null, 'Boss wins'), h('th', null, 'Best time')),
        DATA.levels.map((lv) => h('tr', null, h('td', null, lv.title), h('td', null, patternLabel(lv)), h('td', null, (state.completed[lv.id] || 0) + '×'),
          h('td', null, window.Medals?.name(window.Medals.best(state, lv.id)) || '—'),
          h('td', null, String(state.bossWins[lv.id] || 0)), h('td', null, state.bossBest[lv.id] ? state.bossBest[lv.id] + 's' : '—')))));

    const readRows = (DATA.stories || []).filter((s) => state.reads[s.id]?.runs.length);
    const miniRows = DATA.levels.filter((l) => state.minis?.[l.id]?.runs.length && window.LevelStory?.get(l))
      .map((l) => ({ id: l.id, title: window.LevelStory.get(l).title, text: window.LevelStory.get(l).t, book: state.minis }));
    // One chip per read. The ✕ takes out a read that was not his: one tap asks, the second removes it.
    const readLine = (s) => {
      const rec = (s.book || state.reads)[s.id], length = s.text.trim().split(/\s+/).length;
      if (!rec.runs.length) return h('tr', null, h('td', null, s.title), h('td', { colspan: 3 }, 'No reads left.'));
      const row = h('tr', null, h('td', null, s.title), h('td', null, String(window.StoryScore?.first(rec) ?? '—')), h('td', null, String(rec.best)),
        h('td', { class: 'read-chips' }, rec.runs.slice(0, 6).reverse().map((r) => {
          const x = h('button', { class: 'chip-x', 'aria-label': `Not his read: remove ${r.wpm} on ${fmt(r.t)}` }, '✕');
          x.onclick = () => {
            if (!x.dataset.ask) { x.dataset.ask = 1; x.textContent = 'Not his? Tap to remove'; return; }
            if (window.StoryScore?.remove(rec, r.t, length)) { save(); row.replaceWith(readLine(s)); }
          };
          return h('span', { class: 'chip', title: fmt(r.t) }, String(r.wpm), window.StoryScore ? x : '');
        })));
      return row;
    };
    const reads = h('div', { class: 'card' }, h('h3', null, 'Stories (words correct per minute)'),
      readRows.length ? h('table', null,
        h('tr', null, h('th', null, 'Story'), h('th', null, 'First read'), h('th', null, 'Best'), h('th', null, 'Last 6 reads')),
        readRows.map(readLine)) : h('p', null, 'None yet.'),
      readRows.length ? h('p', null, 'The first read shows how he handles new text. Later reads show what practice does. Tap ✕ if a read was not his; he keeps his stars.') : '',
      miniRows.length ? [h('h4', null, 'Short stories inside levels'), h('table', null,
        h('tr', null, h('th', null, 'Story'), h('th', null, 'First read'), h('th', null, 'Best'), h('th', null, 'Last 6 reads')), miniRows.map(readLine))] : '');

    const hintRows = Object.entries(state.hints).sort((a, b) => b[1] - a[1]).slice(0, 20);
    const hints = h('div', { class: 'card' }, h('h3', null, 'Words that needed hints'),
      hintRows.length ? h('div', { class: 'test-words' }, hintRows.map(([w, n]) => h('span', { class: 'chip' }, `${w} · ${n}`))) : h('p', null, 'None yet.'));
    const back = window.WordReview?.lists(state) || { practising: [], learned: [] };
    const dueLabel = (d) => d <= dayKey() ? 'next level' : d === window.WordReview.addDays(dayKey(), 1) ? 'tomorrow' : 'in ' + daysBetween(dayKey(), d) + ' days';
    const words = window.Everyday?.lists(state) || { total: 0, learned: [], practising: [], harder: { total: 0, learned: [], practising: [] }, foods: { total: 0, learned: [] }, added: [] };
    const right = h('input', { type: 'text', id: 'add-word', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'true', maxlength: 16, placeholder: 'because' });
    const his = h('input', { type: 'text', id: 'add-as', autocapitalize: 'none', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', maxlength: 20, placeholder: 'becuz' });
    const addNote = h('p', { role: 'status' });
    const addList = h('div', { class: 'test-words' });
    const drawAdded = () => {
      const review = state.review || {};
      addList.replaceChildren(...window.Everyday.lists(state).added.map(({ word, as }) => h('span', { class: 'chip' }, word + (as ? ` (${as})` : '') + (review[word]?.done ? ' ✓' : ` · ${review[word]?.step || 0}/${window.WordReview.visits} `),
        h('button', { class: 'chip-x', 'aria-label': 'Remove ' + word, onclick: () => { window.Everyday.remove(state, word); save(); drawAdded(); } }, '✕'))));
    };
    const tidy = (el) => el.value.trim().toLowerCase().replace(/[‘’]/g, "'");
    const everydayCard = window.Everyday ? h('div', { class: 'card', id: 'everyday' }, h('h3', null, 'Everyday words and spelling'),
      h('p', null, 'Every level has three common words that break the rules, like something and because, and five foods. Harder ones, like enough and occasion, turn up now and then, and more often as he learns the first set. He reads them, builds them from blocks, then spells them from memory.'),
      h('p', null, h('b', null, `Spelled from memory: ${words.learned.length} of ${words.total}`), words.learned.length ? ' · ' + words.learned.join(', ') : ''),
      words.practising.length ? h('p', null, h('b', null, 'Practising: '), words.practising.join(', ')) : '',
      h('p', null, h('b', null, `Harder words spelled from memory: ${words.harder.learned.length} of ${words.harder.total}`), words.harder.learned.length ? ' · ' + words.harder.learned.join(', ') : ''),
      words.harder.practising.length ? h('p', null, h('b', null, 'Practising: '), words.harder.practising.join(', ')) : '',
      h('p', null, h('b', null, `Foods spelled from memory: ${words.foods.learned.length} of ${words.foods.total}`), words.foods.learned.length ? ' · ' + words.foods.learned.join(', ') : ''),
      h('label', { class: 'toggle' }, h('span', null, 'A short story in each level (twice at first, then once)'),
        h('input', { type: 'checkbox', checked: state.settings.levelStories !== false ? 'checked' : false, onchange: (e) => { state.settings.levelStories = e.target.checked; save(); } })),
      h('label', { class: 'toggle' }, h('span', null, 'Everyday and food words in levels'),
        h('input', { type: 'checkbox', checked: state.settings.everyday !== false ? 'checked' : false, onchange: (e) => { state.settings.everyday = e.target.checked; save(); } })),
      h('h3', null, 'Add a word he misspelled'),
      h('p', null, 'It comes up in one of his next levels, then after 1, 3 and 7 days. His own spelling becomes the wrong blocks.'),
      h('div', { class: 'add-word' },
        h('label', null, 'Right spelling', right), h('label', null, 'How he spelled it (optional)', his),
        h('button', { class: 'btn small', onclick: () => {
          const word = tidy(right), as = tidy(his);
          if (!/^[a-z][a-z']{1,15}$/.test(word)) { addNote.textContent = 'Type one word, letters only.'; return; }
          window.Everyday.add(state, word, /^[a-z']{1,20}$/.test(as) && as !== word ? as : '', dayKey());
          save(); beep('coin'); right.value = his.value = '';
          addNote.textContent = `Added “${word}”.` + (!(window.WORD_PACKS || []).some((p) => p.words.some(([w]) => w === word)) ? ' Please check the spelling: there is no recording of this word, so the iPad voice will say it.' : '');
          drawAdded();
        } }, 'Add')),
      addNote, addList) : '';
    if (window.Everyday) drawAdded();
    const tiers = window.Adapt?.lists(state) || { practice: [], steady: [], stretch: [] };
    const tierRow = (name, note, list) => [h('p', null, h('b', null, `${name}: ${list.length}`), ' · ' + note),
      list.length ? h('div', { class: 'test-words' }, list.map((w) => h('span', { class: 'chip' }, w))) : ''];
    const adaptive = h('div', { class: 'card', id: 'adaptive' }, h('h3', null, 'Reading challenge'),
      h('p', null, 'Each spelling pattern quietly gets harder or easier from his first try at each word. Hints, wrong builds and Try again count as needing help. He sees none of this, and earns the same blocks either way.'),
      tierRow('Stretch', 'longer words, trickier blocks and a short passage', tiers.stretch),
      tierRow('Steady', 'the usual level', tiers.steady),
      tierRow('Extra practice', 'easier words and more of the same pattern', tiers.practice),
      h('label', { class: 'toggle' }, h('span', null, 'Adjust the challenge automatically'),
        h('input', { type: 'checkbox', checked: state.settings.adaptive !== false ? 'checked' : false, onchange: (e) => { state.settings.adaptive = e.target.checked; save(); } })));
    const coming = h('div', { class: 'card', id: 'words-back' }, h('h3', null, 'Words coming back'),
      h('p', null, 'Words he needed help with return the next day, 3 days later, then a week later, up to 3 in a level. Three times without help and a word is learned.'),
      back.practising.length ? h('div', { class: 'test-words' }, back.practising.slice(0, 30).map((e) => h('span', { class: 'chip' }, `${e.word} · ${e.step}/${window.WordReview.visits} · ${dueLabel(e.due)}`))) : h('p', null, 'Nothing waiting right now.'),
      back.practising.length > 30 ? h('p', null, `and ${back.practising.length - 30} more`) : '',
      h('p', null, h('b', null, `Learned: ${back.learned.length}`), back.learned.length ? ' · ' + back.learned.slice(0, 40).join(', ') : ''));

    const seen = window.Track?.view(state), share = (n, of) => Math.round(n / of * 100) + '%';
    const KIND = { forge: 'Building', memory: 'Spelling from memory', chain: 'Word chains', read: 'Reading words', creature: 'Creature names', signal: 'Sentences', passage: 'Short passages', story: 'Level stories', sort: 'Shun or zhun' };
    const going = h('div', { class: 'card', id: 'going' }, h('h3', null, 'How it’s going'),
      !seen || (!seen.kinds.length && !seen.firsts) ? h('p', null, 'Play a level and this fills in.') : [
        h('p', null, h('b', null, 'Bosses beaten on the first try: '), seen.firsts ? `${seen.firstWins} of the last ${seen.firsts}. About two in three is a good challenge.` : 'none fought yet.'),
        seen.lost ? h('p', null, `Of the last ${seen.lost} lost fights, ${seen.near} ended with the boss nearly beaten.` + (seen.slow + seen.strikes ? ` ${seen.slow} ran out of time and ${seen.strikes} used up the strikes.` : '')) : '',
        seen.kinds.length ? h('table', null, h('tr', null, h('th', null, 'Kind of step'), h('th', null, 'Steps'), h('th', null, 'Right first time'), h('th', null, 'Seconds each')),
          seen.kinds.map(([k, n, ok, sec]) => h('tr', null, h('td', null, KIND[k]), h('td', null, String(n)), h('td', null, share(ok, n)), h('td', null, String(Math.round(sec / n)))))) : '',
        seen.at.filter((a) => a[0]).length > 1 ? h('p', null, h('b', null, 'Right first time as the day goes on: '), seen.at.map((a, i) => a[0] >= 5 ? ['0–10', '10–20', '20–30', '30+'][i] + ' min ' + share(a[1], a[0]) : '').filter(Boolean).join(' · ')) : '',
        seen.built.length ? h('p', null, h('b', null, 'Words he needed help building: '), seen.built.map(([w, n, put]) => w + (put ? ' (tried ' + put + ')' : '') + (n > 1 ? ' ×' + n : '')).join(' · ')) : '',
        seen.sorted.length ? h('p', null, h('b', null, 'Shun or zhun mix-ups: '), seen.sorted.map(([w, n, said]) => `${w} (said ${said})` + (n > 1 ? ' ×' + n : '')).join(' · ')) : '',
        seen.picks.length ? h('p', null, h('b', null, 'Sentence mix-ups: '), seen.picks.map(([k, n]) => k + (n > 1 ? ' ×' + n : '')).join(' · ')) : '']);

    const resultLabel = (r) => {
      if (r.startsWith('parent-yes')) return h('span', { class: 'ok' }, 'grown-up ✓');
      if (r.startsWith('parent-retry')) return h('span', { class: 'meh' }, 'grown-up: try again');
      if (r === 'match') return h('span', { class: 'ok' }, 'iPad heard it ✓');
      if (r === 'no-match') return h('span', { class: 'meh' }, 'iPad: didn’t match');
      if (r === 'self-said') return h('span', { class: 'meh' }, 'tapped “I said it”');
      if (r.startsWith('self-match')) return h('span', { class: 'ok' }, 'self-check ✓');
      if (r.startsWith('self-retry')) return h('span', { class: 'meh' }, 'self-check: retry');
      if (r === 'spelled') return h('span', { class: 'meh' }, 'spelled from memory');
      if (r === 'sentence-wrong-pick') return h('span', { class: 'meh' }, 'sentence: wrong pick');
      if (r.startsWith('mic-error')) return h('span', { class: 'no' }, r.replace('mic-error:', 'mic problem: '));
      return r;
    };
    const log = h('div', { class: 'card' }, h('h3', null, 'Recent reading'),
      state.log.length ? h('table', null,
        h('tr', null, h('th', null, 'When'), h('th', null, 'Word'), h('th', null, 'Heard / picked / spelled'), h('th', null, 'Result')),
        state.log.slice(0, 40).map((e) => h('tr', null, h('td', null, fmt(e.t)), h('td', null, h('b', null, e.word)), h('td', null, e.chose || e.heard || '—'), h('td', null, resultLabel(e.result))))
      ) : h('p', null, 'Nothing yet.'));

    const modeSel = h('div', { class: 'row', style: 'justify-content:flex-start' },
      ['together', 'solo'].map((m) => h('button', { class: 'chip' + (state.settings.mode === m ? ' sel' : ''), onclick: () => { state.settings.mode = m; save(); showParent(); } },
        m === 'together' ? '👥 With a grown-up' : '🙋 Solo')));
    const nameField = h('label', { class: 'toggle' },
      h('span', null, 'Player name', h('div', { style: 'font-size:14px;color:var(--muted)' }, 'Shown on the home screen. Saved only on this iPad.')),
      h('input', { type: 'text', maxlength: '20', value: state.settings.playerName || '', placeholder: 'Player', class: 'voice-select',
        onchange: (e) => { state.settings.playerName = e.target.value.trim().slice(0, 20); save(); } }));
    const settings = h('div', { class: 'card' }, h('h3', null, 'Reading out loud'), nameField,
      h('p', null, 'With a grown-up: you listen and tap ✓. Solo: the player records themselves, hears it back, then hears the right reading. (Also switchable on the home screen.)'),
      modeSel,
      toggle('Solo: use speech-to-text instead (experimental)', 'speechCheck',
        speechSupported ? 'Uses Apple speech recognition. It often mishears children, so it is off by default.' : 'Not available in this browser.'),
      toggle('Unlock all levels', 'unlockAll', 'Includes any level marked locked in words.js.'));

    const bonus = h('div', { class: 'card' }, h('h3', null, 'Bonus blocks'),
      h('p', null, 'Reward real-world reading (a book, a sign, a recipe).'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        [5, 10, 25].map((n) => h('button', { class: 'btn secondary small', onclick: () => { earn(n); beep('coin'); showParent(); } }, `+${n} 🧱`))),
      h('p', null, 'Or give a chest (for real-world reading, chores, a good effort):'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        Object.keys(CHESTS).map((k) => h('button', { class: 'btn secondary small', onclick: () => { state.chests[k]++; save(); beep('coin'); showParent(); } }, `+1 ${CHESTS[k].name}`))),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        h('button', { class: 'btn secondary small', onclick: () => { state.nextLegend = !state.nextLegend; save(); beep('coin'); showParent(); } },
          state.nextLegend ? '✓ Next chest will be Legendary (tap to cancel)' : 'Make the next chest Legendary')));

    const data = h('div', { class: 'card' }, h('h3', null, 'Data'),
      h('p', null, 'Clearing website data erases local saves and undo copies. Keep a separate backup.'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        h('button', { class: 'btn secondary small', onclick: () => {
          const txt = JSON.stringify(state);
          if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => alert('Progress copied. Paste it into a note to keep a backup.'), () => prompt('Copy this backup:', txt));
          else prompt('Copy this backup:', txt);
        } }, 'Copy backup'),
        h('button', { class: 'btn secondary small', onclick: () => {
          const area = h('textarea', { 'aria-label': 'Paste a Word Forge backup', placeholder: 'Paste the full backup here', rows: 4, spellcheck: 'false', style: 'width:100%;font-size:16px' });
          const box = h('div', { class: 'restore-box' }, area,
            h('button', { class: 'btn small', onclick: () => restoreBackup(area.value.trim()) }, 'Review backup'),
            h('button', { class: 'btn secondary small', onclick: () => box.remove() }, 'Cancel'));
          data.querySelector('.restore-box')?.remove();
          data.appendChild(box); area.focus();
        } }, 'Restore backup'),
        h('button', { class: 'btn secondary small', onclick: () => {
          let raw;
          try { raw = localStorage.getItem(UNDO_KEY); } catch {}
          if (raw) restoreBackup(raw);
          else alert('There is no earlier restore to undo on this device.');
        } }, 'Undo restore'),
        h('button', { class: 'btn secondary small', onclick: () => {
          if (confirm('Erase all progress, blocks and the house on this iPad?')) { window.ForgeCloud?.pause(); const s = state.settings; state = defaultState(); state.settings = s; save(); showParent(); }
        } }, 'Reset everything')));

    app.appendChild(h('div', { class: 'parent' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', null, 'Parent screen'), h('button', { class: 'btn small', onclick: showHome }, 'Back to game')),
      window.wordAudio ? h('div', { class: 'card', id: 'word-download' },
        h('h3', null, 'Michael’s word recordings'),
        h('span', null, ''),
        h('progress', { max: wordAudio.total, value: 0, 'aria-label': 'Words saved offline', style: 'display:block;width:100%;margin:12px 0;accent-color:var(--good)' }),
        h('button', { class: 'btn secondary small', onclick: wordAudio.download }, 'Retry download')) : null,
      h('div', { class: 'card' }, h('h3', null, 'Voices & sounds'),
        h('p', null, 'Pick the reading voice, and record your own phonics sounds, announcer lines, boss intros and stories.'),
        h('button', { class: 'btn secondary small', onclick: showVoiceStudio }, '🎙 Voices & sounds')),
      window.ForgeCloud?.card(), data,
      progress, going, reads, everydayCard, adaptive, coming, hints, log, settings, extras().parentCards?.() || '', bonus, micTestCard()));
    window.wordAudio?.update();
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

  // ------------------------------------------------------------------
  // Bridge for game modes kept in their own files (extras.js). They read
  // the live save through WordForge.state and save through these helpers.
  // ------------------------------------------------------------------
  function extras() { return window.WordForgeExtras || {}; }
  window.WordForge = {
    get state() { return state; },
    save, commit: commitLoot, h, clear, say,
    // a recorded line, or nothing: never the iPad voice
    sayLine: (key) => hasAudio(key) ? runPrompt(() => playLine(key, null)) : Promise.resolve(),
    beep, sfx, notify, earn, track, bankPill,
    showHome, showQuests, showAdventure, showParent, showReads, playLevel,
    hush: interruptSpeech, pet: () => PET_BY_ID[state.pet],
    openChest: (type, exit) => showVault(type, exit || showHome),
    dayKey, weekKey, levels: DATA.levels, chests: CHESTS, items: () => ALL_ITEMS.map((i) => ({ id: i.id, name: i.name, rarity: i.rarity }))
  };

  window.ForgeCloud?.connect({ parseBackup, restoreBackup, preview, key: STORE_KEY });
  initLoot();
  loadClips();
  showHome();
})();
