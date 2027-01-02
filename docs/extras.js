/*
  WORD FORGE extras: secret codes, Silly or Sensible, and the reading-session bonus.
  Kept apart from game.js so they can change without touching the main game.
  game.js exposes window.WordForge (the save and a few helpers) and calls the
  hooks in window.WordForgeExtras: questCards, parentCards.
  Every reward here is earned by reading.
*/
(() => {
  const WF = window.WordForge;
  if (!WF) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = (a) => a[Math.floor(Math.random() * a.length)];

  // ------------------------------------------------------------------
  // Secret codes: a grown-up makes a code and hides it somewhere to read
  // (a note, a book, a lunchbox). He types it in Quests for a reward.
  // Single use; capitals, spaces and punctuation don't matter; typos are
  // never punished, and a near miss gets a "so close" hint.
  // ------------------------------------------------------------------
  const REWARDS = {
    wood: { label: '📦 Wood Chest', chest: 'wood' },
    silver: { label: '🥈 Silver Chest', chest: 'silver' },
    gold: { label: '🥇 Gold Chest', chest: 'gold' },
    b10: { label: '🧱 10 blocks', blocks: 10 },
    b25: { label: '🧱 25 blocks', blocks: 25 },
    b50: { label: '🧱 50 blocks', blocks: 50 }
  };
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const codes = () => (Array.isArray(S().codes) ? S().codes : []);

  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return d[a.length][b.length];
  }
  // A code from words he has practised, so the code itself is reading.
  function makeCode() {
    const words = [];
    WF.levels.forEach((lv) => lv.forge.forEach((w) => {
      const plain = w.replace(/[-|]/g, '');
      if (/^[a-z]{3,6}$/.test(plain)) words.push(plain);
    }));
    let code;
    do { code = (rand(words) + ' ' + rand(words)).toUpperCase(); }
    while (codes().some((c) => norm(c.code) === norm(code)));
    return code;
  }
  function addCode(code, reward) {
    const n = norm(code);
    if (n.length < 3) { WF.notify('Make the code at least 3 letters.'); return false; }
    if (codes().some((c) => !c.used && norm(c.code) === n)) { WF.notify('That code already exists.'); return false; }
    const list = codes().concat([{ code: code.trim().toUpperCase(), reward, made: Date.now(), used: null }]);
    return WF.commit({ ...S(), codes: list });
  }
  function removeCode(i) {
    const list = codes().slice();
    list.splice(i, 1);
    return WF.commit({ ...S(), codes: list });
  }
  // Returns a friendly message; applies the reward if the code is good.
  function redeem(typed) {
    const n = norm(typed);
    if (!n) return { msg: 'Type the code first!' };
    const list = codes();
    const i = list.findIndex((c) => !c.used && norm(c.code) === n);
    if (i < 0) {
      if (list.some((c) => c.used && norm(c.code) === n)) return { msg: 'You already used that code! Ask for a new one.' };
      const close = list.some((c) => !c.used && editDistance(norm(c.code), n) <= (n.length > 7 ? 2 : 1));
      return { msg: close ? 'So close! One letter is different. Check each letter again 🔍' : 'Hmm, that code isn\'t working. Check the spelling with your grown-up!', close };
    }
    const r = REWARDS[list[i].reward] || REWARDS.wood;
    const next = { ...S(), codes: list.map((c, k) => (k === i ? { ...c, used: Date.now() } : c)) };
    if (r.chest) next.chests = { ...S().chests, [r.chest]: (S().chests[r.chest] || 0) + 1 };
    if (r.blocks) { next.bank = S().bank + r.blocks; next.earned = S().earned + r.blocks; }
    if (!WF.commit(next)) return { msg: 'Could not save. Try again!' };
    return { ok: true, reward: r, code: list[i].code };
  }

  function codeCard() {
    const input = h('input', {
      type: 'text', class: 'code-input', placeholder: 'TYPE A SECRET CODE', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '40',
      onkeydown: (e) => { if (e.key === 'Enter') submit(); }
    });
    const fb = h('div', { class: 'code-feedback' });
    const submit = () => {
      const res = redeem(input.value);
      if (!res.ok) {
        fb.textContent = res.msg;
        fb.className = 'code-feedback ' + (res.close ? 'close' : 'warn');
        WF.beep(res.close ? 'pop' : 'bad');
        return;
      }
      WF.beep('win');
      celebrateCode(res);
    };
    return h('div', { class: 'quest-card code-card' },
      h('div', { class: 'q-main' },
        h('div', { class: 'q-text' }, '🔑 Secret code'),
        h('div', { class: 'q-sub' }, 'Found a secret code? Type it here!'),
        h('div', { class: 'code-row' }, input, h('button', { class: 'btn claim-btn', onclick: submit }, 'Unlock')),
        fb));
  }
  function celebrateCode(res) {
    const r = res.reward;
    const overlay = h('div', { class: 'overlay' },
      h('div', { class: 'modal code-modal' },
        h('div', { class: 'code-burst' }, '🔓'),
        h('div', { class: 'modal-title' }, 'Code unlocked!'),
        h('div', { class: 'code-shown' }, res.code),
        h('div', { class: 'prompt big' }, r.label),
        h('div', { class: 'row' },
          r.chest
            ? h('button', { class: 'btn', onclick: () => { overlay.remove(); WF.openChest(r.chest, WF.showQuests); } }, 'Open it!')
            : h('button', { class: 'btn', onclick: () => { overlay.remove(); WF.showQuests(); } }, 'Awesome!'))));
    app.appendChild(overlay);
  }

  function codesParentCard() {
    const codeIn = h('input', { type: 'text', class: 'voice-select', placeholder: 'e.g. GOLD COIN', maxlength: '40' });
    const rewardSel = h('select', { class: 'voice-select' }, Object.entries(REWARDS).map(([k, r]) => h('option', { value: k }, r.label)));
    const list = h('div', { class: 'code-list' });
    const draw = () => {
      list.innerHTML = '';
      const all = codes();
      if (!all.length) list.appendChild(h('p', null, 'No codes yet.'));
      all.slice().reverse().forEach((c) => {
        const i = all.indexOf(c);
        list.appendChild(h('div', { class: 'code-item' + (c.used ? ' used' : '') },
          h('span', { class: 'code-big' }, c.code),
          h('span', null, (REWARDS[c.reward] || REWARDS.wood).label),
          h('span', { class: c.used ? 'ok' : 'meh' }, c.used ? '✓ used ' + new Date(c.used).toLocaleDateString() : 'waiting'),
          h('button', { class: 'btn ghost small', 'aria-label': 'Delete code', onclick: () => { if (removeCode(i)) draw(); } }, '✕')));
      });
    };
    draw();
    return h('div', { class: 'card' },
      h('h3', null, '🔑 Secret codes'),
      h('p', null, 'Write a code somewhere he has to read it: a note, a page in a book, a lunchbox, a sign on the fridge. He types it in Quests → Secret code. Each code works once. Capitals and spaces don\'t matter, and a near miss gets a friendly "so close" hint.'),
      h('div', { class: 'row', style: 'justify-content:flex-start' },
        codeIn, rewardSel,
        h('button', { class: 'btn secondary small', onclick: () => { codeIn.value = makeCode(); } }, '🎲 Make one'),
        h('button', { class: 'btn small', onclick: () => { if (addCode(codeIn.value, rewardSel.value)) { codeIn.value = ''; WF.beep('coin'); draw(); } } }, 'Add code')),
      list);
  }

  // ------------------------------------------------------------------
  // Silly or Sensible: read a sentence, decide if it makes sense.
  // Sometimes: tap the word that makes it silly. Nothing is read aloud
  // automatically (the reading is his); tapping a word says it.
  // ------------------------------------------------------------------
  const ROUND = 8;
  const sillyWords = (item) => (item.w == null ? null : [].concat(item.w).map(norm));
  function playSilly() {
    const bank = window.SILLY || [];
    // Sentences from his last few rounds wait until the others have had a turn.
    const seen = Array.isArray(S().silly?.seen) ? S().silly.seen : [];
    const choose4 = (s) => {
      const list = shuffle(bank.map((x, k) => k).filter((k) => !!bank[k].s === s));
      return list.filter((k) => !seen.includes(k)).concat(list.filter((k) => seen.includes(k))).slice(0, ROUND / 2);
    };
    const ids = choose4(true).concat(choose4(false));
    const round = shuffle(ids.map((k) => bank[k]));
    let i = 0, score = 0, bonus = 0, askedWord = 0;
    const scoreEl = h('div', { class: 'silly-score' });
    let shown = 0;
    const setScore = () => {
      scoreEl.textContent = '🎯 ' + (score + bonus);
      scoreEl.removeAttribute('data-impact');
      if (score + bonus > shown) requestAnimationFrame(() => window.WordForgeExtras.comicHit?.(scoreEl, 'Bam!'));
      shown = score + bonus;
    };

    function screen(...kids) {
      WF.clear();
      setScore();
      app.appendChild(h('div', { class: 'silly-screen' },
        h('div', { class: 'silly-top' },
          h('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: () => window.WordForgeExtras.showArcade() }, '⬅️'),
          h('div', { class: 'silly-progress' }, round.map((_, k) => h('span', { class: k < i ? 'done' : k === i ? 'now' : '' }))),
          scoreEl),
        ...kids));
    }
    function sentenceEl(item, onWord) {
      return h('div', { class: 'silly-sentence' }, item.t.split(/\s+/).map((w) => h('span', {
        class: 'w', onclick: (e) => onWord ? onWord(w, e.currentTarget) : WF.say(norm(w) || w)
      }, w)));
    }
    function ask() {
      if (i >= ROUND) return finish();
      const item = round[i];
      const sent = sentenceEl(item);
      const choose = (saidSilly) => {
        const right = saidSilly === item.s;
        if (right && item.s && sillyWords(item) && askedWord < 2 && Math.random() < 0.6) { askedWord++; score++; return pickWord(item); }
        if (right) score++;
        feedback(item, right, saidSilly);
      };
      screen(
        h('div', { class: 'silly-prompt' }, 'Read it. Is it silly, or does it make sense?'),
        sent,
        h('div', { class: 'silly-hint' }, 'Tap a word to hear it.'),
        h('div', { class: 'silly-buttons' },
          h('button', { class: 'silly-btn silly', onclick: () => choose(true) }, h('span', null, '🤪'), 'Silly!'),
          h('button', { class: 'silly-btn sense', onclick: () => choose(false) }, h('span', null, '👍'), 'Makes sense')));
    }
    function pickWord(item) {
      const want = sillyWords(item);
      let tries = 0;
      WF.sfx([523, 784], 0.08, 'square', 0.07);
      const fb = h('div', { class: 'silly-feedback' });
      const sent = sentenceEl(item, (w, el) => {
        if (want.includes(norm(w))) {
          el.classList.add('silly-word');
          bonus++;
          setScore();
          boing();
          fb.className = 'silly-feedback good';
          fb.textContent = `Ha! "${w.replace(/[^A-Za-z']/g, '')}" is the silly part! +1 bonus`;
          setTimeout(next, 1600);
        } else {
          tries++;
          el.classList.add('nope');
          WF.beep('bad');
          if (tries >= 2) {
            sent.querySelectorAll('.w').forEach((x) => { if (want.includes(norm(x.textContent))) x.classList.add('silly-word'); });
            fb.className = 'silly-feedback';
            fb.textContent = 'Here\'s the silly word!';
            setTimeout(next, 2000);
          } else {
            fb.className = 'silly-feedback warn';
            fb.textContent = 'Not that one. Read it again!';
          }
        }
      });
      screen(h('div', { class: 'silly-prompt' }, 'Yes, it\'s silly! 😂 Which word makes it silly? Tap it!'), sent, fb);
    }
    function feedback(item, right, saidSilly) {
      if (right) item.s ? boing() : WF.beep('good');
      else WF.beep('bad');
      const sent = sentenceEl(item);
      if (item.s && sillyWords(item)) sent.querySelectorAll('.w').forEach((x) => { if (sillyWords(item).includes(norm(x.textContent))) x.classList.add('silly-word'); });
      const text = right
        ? (item.s ? rand(['Ha! Totally silly! 😂', 'That\'s so silly! 🤪', 'Silly! Good reading!']) : rand(['Yep, that makes sense! 👍', 'Right! That one\'s real.', 'Correct! 👍']))
        : (item.s ? 'Look again. That one is silly! 😂' : 'Actually, that one makes sense! It\'s a tricky one.');
      screen(
        h('div', { class: 'silly-feedback big ' + (right ? 'good' : 'warn') }, text),
        sent,
        h('div', { class: 'silly-buttons' }, h('button', { class: 'btn', onclick: next }, i + 1 < ROUND ? 'Next ➜' : 'See my score')));
    }
    function next() { i++; ask(); }
    function boing() { WF.sfx([196, 392, 294, 587], 0.07, 'triangle', 0.09, 0.16); }
    function finish() {
      const total = score + bonus;
      const blocks = window.WordForgeExtras.arcadePay(Math.min(14, total + (score === ROUND ? 3 : 0)));
      const prev = (S().silly && S().silly.best) || 0;
      const best = total > prev;
      WF.commit({ ...S(), bank: S().bank + blocks, earned: S().earned + blocks,
        silly: { best: Math.max(prev, total), played: ((S().silly && S().silly.played) || 0) + 1, seen: ids.concat(seen).slice(0, 64) } });
      setTimeout(() => { WF.track('silly'); window.WordForgeExtras.pathStep('game'); }, 0);   // after the results screen, so the quest voice isn't cut off
      WF.beep(best ? 'win' : 'good');
      screen(
        h('div', { class: 'silly-results' },
          h('div', { class: 'silly-big' }, score === ROUND ? '🏆' : '🤪'),
          h('h1', { class: 'title' }, `${score} / ${ROUND} right`),
          bonus ? h('div', { class: 'prompt big' }, `+${bonus} silly-word bonus`) : '',
          h('div', { class: 'prompt big' }, best ? '🎉 New best score!' : `Best: ${prev}`),
          h('div', { class: 'prompt big' }, window.WordForgeExtras.payLine(blocks)),
          h('div', { class: 'row' },
            h('button', { class: 'btn', onclick: playSilly }, '🔁 Play again'),
            h('button', { class: 'btn secondary', onclick: () => window.WordForgeExtras.showArcade() }, 'Done'))));
    }
    ask();
  }

  // ------------------------------------------------------------------
  // Reading-session bonus: counts only active reading time (a reading
  // screen on show, with a tap in the last 20 seconds). After the target,
  // a Silver Chest waits for the next natural break; once a day; carrying
  // on is never penalised.
  // ------------------------------------------------------------------
  const READING = '.slots, .spell-line, .big-word, .sentence, .boss-screen, .passage, .silly-screen, .act-game, .quiz-screen, .cx-page, .cx-ask';
  const BREAKS = '.sky-home, .reward-icon, .boss-go, .big-score, .silly-results, .dash-results, .quest-screen, .arcade, .cx-end';
  let lastInput = 0, pending = false, unsaved = 0;
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
  const target = () => { const m = S().settings.sessionMinutes; return (m == null ? 15 : m) * 60; };
  function session() {
    const today = WF.dayKey();
    if (!S().session || S().session.day !== today) S().session = { day: today, secs: 0, awarded: false };
    return S().session;
  }
  setInterval(() => {
    // Counting continues when the bonus is off or already earned (the report uses it).
    const s = session();
    if (document.visibilityState === 'visible' && Date.now() - lastInput < 20000 && app.querySelector(READING)) {
      s.secs++;
      if (++unsaved >= 15) {
        unsaved = 0;
        // Minutes of active reading per day, for the teacher report (last 120 days).
        const log = { ...(S().sessionLog || {}), [s.day]: Math.round(s.secs / 60) };
        S().sessionLog = Object.fromEntries(Object.entries(log).sort().slice(-120));
        WF.save();
      }
      if (!s.awarded && s.secs >= target()) pending = true;
    }
    if (pending && target() && !s.awarded && !document.querySelector('.overlay') && app.querySelector(BREAKS)) {
      pending = false;
      awardSession();
    }
  }, 1000);
  function awardSession() {
    const mins = Math.max(1, Math.round(session().secs / 60));
    const ok = WF.commit({ ...S(), session: { ...session(), awarded: true }, chests: { ...S().chests, silver: (S().chests.silver || 0) + 1 } });
    if (!ok) return;
    WF.beep('win');
    const overlay = h('div', { class: 'overlay' },
      h('div', { class: 'modal code-modal' },
        h('div', { class: 'code-burst' }, '🎉'),
        h('div', { class: 'modal-title' }, 'Great reading session!'),
        h('div', { class: 'prompt' }, `You read for ${mins} minute${mins === 1 ? '' : 's'} today. That's a Silver Chest!`),
        h('div', { class: 'prompt' }, 'Take a break, or keep going. It\'s up to you!'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', onclick: () => { overlay.remove(); WF.openChest('silver', WF.showHome); } }, '🥈 Open it'),
          h('button', { class: 'btn secondary', onclick: () => overlay.remove() }, 'Keep playing'))));
    app.appendChild(overlay);
  }
  function sessionParentCard() {
    const s = session();
    const sel = h('select', {
      class: 'voice-select',
      onchange: (e) => { S().settings.sessionMinutes = Number(e.target.value); WF.save(); }
    }, [10, 15, 20, 30, 0].map((m) => h('option', { value: String(m), selected: (S().settings.sessionMinutes ?? 15) === m ? 'selected' : false }, m ? m + ' minutes' : 'Off')));
    return h('div', { class: 'card' },
      h('h3', null, '⏱ Reading-session bonus'),
      h('p', null, 'After this much active reading in a day (only time on reading screens while he is tapping), a Silver Chest waits for the next natural break, with a "take a break or keep going" message. Once a day. Carrying on is never penalised.'),
      h('div', { class: 'row', style: 'justify-content:flex-start' }, sel),
      h('p', null, `Today: ${Math.floor(s.secs / 60)} min of active reading` + (s.awarded ? ' · bonus earned ✓' : '')));
  }

  window.WordForgeExtras = {
    questCards: () => codeCard(),
    parentCards: () => [codesParentCard(), sessionParentCard()],
    playSilly
  };
})();
