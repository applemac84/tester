/*
  WORD DASH: build as many words as you can in 90 seconds.
  No losing: a wrong block just wiggles (and resets the combo). If he is
  stuck for a few seconds, the next block glows. Words come from levels he
  has finished, so it's fast practice of patterns he already knows.
  Kept in its own file; adds itself to the Adventure screen via extras.js.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const SECONDS = 90, HELP_AFTER = 6000;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const chunksOf = (w) => w.split(/[-|]/);
  const plain = (w) => w.replace(/[-|]/g, '');

  // Words from finished levels (or the first level), with that level's decoy blocks.
  function wordPool() {
    const done = WF.levels.filter((lv) => S().completed[lv.id]);
    const levels = done.length ? done : WF.levels.slice(0, 1);
    const pool = [];
    levels.forEach((lv) => lv.forge.forEach((w) => pool.push({ w, decoys: lv.extraTiles || [] })));
    return pool;
  }

  function playDash() {
    const pool = wordPool();
    let order = shuffle(pool), next = 0;
    let score = 0, words = 0, combo = 0, bestCombo = 0, timeLeft = SECONDS, timer = null, over = false;
    let word, target, filled, helpTimer, missed;

    const bar = h('div', { class: 'dash-time' }, h('div', { class: 'dash-time-fill' }));
    const scoreEl = h('div', { class: 'dash-score' }, '0');
    const comboEl = h('div', { class: 'dash-combo' });
    const slotsEl = h('div', { class: 'slots dash-slots' });
    const tilesEl = h('div', { class: 'tiles dash-tiles' });
    const fx = h('div', { class: 'dash-fx' });
    const hear = h('button', { class: 'speak-btn', 'aria-label': 'Hear the word', onclick: () => WF.say(plain(word.w)) }, '🔊');

    const stop = () => { clearInterval(timer); clearTimeout(helpTimer); timer = null; };
    const leave = () => { over = true; stop(); WF.showAdventure(); };

    function intro() {
      WF.clear();
      app.appendChild(h('div', { class: 'dash-screen dash-intro' },
        h('div', { class: 'dash-bolt' }, '⚡'),
        h('h1', { class: 'title' }, 'Word Dash'),
        h('div', { class: 'prompt big' }, `Build as many words as you can in ${SECONDS} seconds!`),
        h('div', { class: 'prompt' }, 'No losing. Build words in a row without a wrong block for a COMBO.'),
        h('div', { class: 'prompt' }, (S().dash && S().dash.best) ? `Your best: ${S().dash.best} points` : 'Set your first score!'),
        h('div', { class: 'row' },
          h('button', { class: 'btn dash-go', onclick: countdown }, 'GO!'),
          h('button', { class: 'btn secondary', onclick: () => WF.showAdventure() }, 'Back'))));
    }
    function countdown() {
      WF.clear();
      const n = h('div', { class: 'countdown' }, '3');
      app.appendChild(h('div', { class: 'dash-screen' }, n));
      let c = 3;
      WF.beep('pop');
      const t = setInterval(() => {
        c--;
        if (c > 0) { n.textContent = String(c); WF.beep('pop'); }
        else { clearInterval(t); start(); }
      }, 700);
    }
    function start() {
      WF.clear();
      app.appendChild(h('div', { class: 'dash-screen' },
        h('div', { class: 'dash-top' },
          h('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: leave }, '⬅️'),
          bar,
          h('div', { class: 'dash-scorebox' }, h('small', null, 'POINTS'), scoreEl)),
        comboEl,
        h('div', { class: 'row' }, hear, h('div', { class: 'prompt' }, 'Listen and build!')),
        slotsEl, tilesEl, fx));
      const started = Date.now();
      timer = setInterval(() => {
        timeLeft = Math.max(0, SECONDS - (Date.now() - started) / 1000);
        bar.firstChild.style.width = (100 * timeLeft / SECONDS) + '%';
        bar.classList.toggle('hurry', timeLeft <= 10);
        if (timeLeft <= 0) finish();
      }, 100);
      newWord();
    }
    function newWord() {
      if (next >= order.length) { order = shuffle(pool); next = 0; }
      word = order[next++];
      target = chunksOf(word.w);
      filled = 0;
      missed = false;
      const syl = new Set();
      let k = 0;
      word.w.split('|').forEach((part, i) => { if (i) syl.add(k); k += part.split('-').length; });
      slotsEl.innerHTML = '';
      target.forEach((_, i) => slotsEl.appendChild(h('div', { class: 'slot-box' + (syl.has(i) ? ' syl' : '') }, '')));
      const decoys = shuffle(word.decoys.filter((d) => !target.includes(d))).slice(0, 2);
      tilesEl.innerHTML = '';
      shuffle(target.concat(decoys)).forEach((c) => {
        const t = h('button', { class: 'tile', onclick: () => tap(t, c) }, c);
        tilesEl.appendChild(t);
      });
      WF.say(plain(word.w));
      armHelp();
    }
    function armHelp() {
      clearTimeout(helpTimer);
      helpTimer = setTimeout(() => {
        if (over) return;
        const need = target[filled];
        const t = [...tilesEl.children].find((x) => !x.classList.contains('used') && x.textContent === need);
        if (t) t.classList.add('glow');
        missed = true;   // a glow means no combo for this word, but no penalty
      }, HELP_AFTER);
    }
    function tap(tile, chunk) {
      if (over || tile.classList.contains('used')) return;
      if (chunk === target[filled]) {
        tile.classList.add('used');
        tilesEl.querySelectorAll('.glow').forEach((x) => x.classList.remove('glow'));
        const slot = slotsEl.children[filled];
        slot.textContent = chunk;
        slot.classList.add('full');
        filled++;
        WF.sfx([660 + filled * 60], 0.01, 'square', 0.05, 0.06);
        if (filled === target.length) return wordDone();
        armHelp();
      } else {
        missed = true;
        combo = 0;
        comboEl.textContent = '';
        tile.classList.remove('shake'); void tile.offsetWidth; tile.classList.add('shake');
        WF.beep('bad');
      }
    }
    function wordDone() {
      clearTimeout(helpTimer);
      words++;
      combo = missed ? 0 : combo + 1;
      bestCombo = Math.max(bestCombo, combo);
      const mult = combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
      score += mult;
      scoreEl.textContent = String(score);
      scoreEl.classList.remove('bump'); void scoreEl.offsetWidth; scoreEl.classList.add('bump');
      comboEl.textContent = combo >= 2 ? `🔥 COMBO ×${combo}` + (mult > 1 ? `  (${mult} points a word!)` : '') : '';
      comboEl.className = 'dash-combo' + (mult > 1 ? ' hot' : '');
      [...slotsEl.children].forEach((s) => s.classList.add('right'));
      const pop = h('div', { class: 'dash-pop' }, '+' + mult);
      fx.appendChild(pop);
      setTimeout(() => pop.remove(), 900);
      WF.sfx(combo >= 3 ? [784, 988, 1319] : [659, 880], 0.06, 'square', 0.06);
      WF.track(['build', 'clean'].slice(0, missed ? 1 : 2));
      setTimeout(() => { if (!over) newWord(); }, 450);
    }
    function finish() {
      if (over) return;
      over = true;
      stop();
      const prev = (S().dash && S().dash.best) || 0;
      const best = score > prev && prev > 0;
      const blocks = Math.min(20, words) + (best ? 5 : 0);
      WF.commit({ ...S(), bank: S().bank + blocks, earned: S().earned + blocks,
        dash: { best: Math.max(prev, score), bestWords: Math.max((S().dash && S().dash.bestWords) || 0, words), played: ((S().dash && S().dash.played) || 0) + 1 } });
      setTimeout(() => WF.track(score >= 15 ? ['dash', 'dash15'] : 'dash'), 0);   // after the results screen, so the quest voice isn't cut off
      WF.beep(best || !prev ? 'win' : 'good');
      WF.clear();
      app.appendChild(h('div', { class: 'dash-screen dash-results' },
        h('div', { class: 'dash-bolt' }, best ? '🏆' : '⚡'),
        h('h1', { class: 'title' }, `${score} points!`),
        h('div', { class: 'prompt big' }, `${words} word${words === 1 ? '' : 's'} built · best combo ×${bestCombo}`),
        h('div', { class: 'prompt big' }, best ? `🎉 NEW BEST! (old best: ${prev})` : prev ? `Your best: ${Math.max(prev, score)}` : 'First score set!'),
        h('div', { class: 'prompt big' }, h('b', null, `+${blocks} 🧱`)),
        h('div', { class: 'row' },
          h('button', { class: 'btn dash-go', onclick: () => playDash() }, '⚡ Again!'),
          h('button', { class: 'btn secondary', onclick: () => WF.showHome() }, 'Done'))));
    }
    intro();
  }

  // Add the Word Dash button next to Silly or Sensible on the Adventure screen.
  const base = X.adventureButtons;
  X.adventureButtons = () => {
    const row = base();
    const best = (S().dash && S().dash.best) || 0;
    row.prepend(h('button', { class: 'extras-btn dash-btn', onclick: () => { WF.beep('pop'); playDash(); } },
      h('span', { class: 'extras-icon' }, '⚡'),
      h('span', null, 'Word Dash', h('small', null, best ? `Best: ${best} points` : '90 seconds · New!'))));
    return row;
  };
  X.playDash = playDash;
})();
