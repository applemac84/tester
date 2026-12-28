/*
  ARCADE: every mini-game in one place. Word Dash, Silly or Sensible, Word Run,
  Glitch Grid and Sky Crossing, each with its best score.
  He can play as much as he likes; the first five rounds a day earn blocks.

  TODAY'S PATH: what the PLAY button does first each day.
    1. a level   2. a story   3. an Arcade game he picks   -> one Silver Chest
  Doing them in another order counts too. After that PLAY goes to his next level.
  Kept in its own file; game.js, dash.js, extras.js and action.js call the hooks.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const PAID_ROUNDS = 5;

  // ---------- blocks for Arcade rounds: the first five a day ----------
  function rounds() {
    const today = WF.dayKey();
    if (!S().arcade || S().arcade.day !== today) S().arcade = { day: today, rounds: 0 };
    return S().arcade;
  }
  // How many of these blocks this round really pays. Counts the round.
  function arcadePay(blocks) {
    const a = rounds();
    a.rounds++;
    WF.save();
    return a.rounds <= PAID_ROUNDS ? blocks : 0;
  }
  const payLine = (n) => (n ? h('b', null, `+${n} 🧱`) : 'Just for fun! Arcade blocks are back tomorrow.');

  // ---------- today's path ----------
  const STEPS = [
    { id: 'level', icon: '🗺️', name: 'Level' },
    { id: 'story', icon: '📖', name: 'Story' },
    { id: 'game', icon: '🕹️', name: 'Arcade' }
  ];
  function path() {
    const today = WF.dayKey();
    if (!S().path || S().path.day !== today) S().path = { day: today };
    return S().path;
  }
  const nextStep = () => STEPS.find((s) => !path()[s.id])?.id || null;
  function pathStep(id) {
    const p = path();
    if (p[id]) return;
    p[id] = true;
    const next = STEPS.find((s) => !p[s.id]);
    if (!next && !p.chest) {
      p.chest = true;
      S().chests.silver = (S().chests.silver || 0) + 1;
    }
    WF.save();
    const msg = next ? `✅ ${STEPS.find((s) => s.id === id).name} done! Next: ${next.icon} ${next.name}` : '🎉 Today\'s path is done! A Silver Chest is in your Loot.';
    // The home screen already shows the path, so the message is only for other screens
    setTimeout(() => { if (!next || !app.querySelector('.sky-home')) WF.notify(msg); }, 1500);
  }
  // The strip above PLAY
  function pathStrip() {
    const p = path(), now = nextStep();
    const all = !now;
    return h('div', { class: 'sky-path sky-panel' + (all ? ' all' : ''), role: 'img', 'aria-label': 'Today: ' + STEPS.map((s) => s.name + (p[s.id] ? ' done' : '')).join(', ') + (all ? ', chest earned' : ', then a chest') },
      STEPS.map((s) => h('span', { class: 'sky-step' + (p[s.id] ? ' done' : s.id === now ? ' now' : '') }, h('i', null, p[s.id] ? '✓' : s.icon), s.name)),
      h('span', { class: 'sky-step prize' + (all ? ' done' : '') }, h('i', null, all ? '✓' : '🎁')));
  }

  // Comic effects never intercept a tap or change the score.
  function comicHit(el, word) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.removeAttribute('data-impact');
    void el.offsetWidth;
    el.dataset.impact = word;
  }
  function launch(button, play) {
    WF.beep('pop');
    play();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const wipe = h('div', {class:'comic-turn', 'aria-hidden':'true'});
    wipe.appendChild(button.cloneNode(true));
    wipe.firstChild.disabled = true;
    wipe.addEventListener('animationend', () => wipe.remove(), {once:true});
    document.body.appendChild(wipe);
    setTimeout(() => wipe.remove(), 600);
  }
  // ---------- the Arcade screen ----------
  function showArcade() {
    WF.clear();
    app.dataset.screen = 'arcade';
    const a = S().action || {};
    const best = (n, unit) => (n ? `Best: ${n}${unit || ''}` : 'New!');
    const action = (t) => () => X.playAction(t, showArcade);
    const games = [
      ['dash', 'Word Dash', 'Build words before time runs out', best(S().dash?.best), () => X.playDash()],
      ['silly', 'Silly or Sensible', 'Does the sentence make sense?', best(S().silly?.best), () => X.playSilly()],
      ['run', 'Word Run', 'Grab the word you hear', best(a.run?.best), action('run')],
      ['grid', 'Glitch Grid', 'Chomp the right words', best(a.grid?.best), action('grid')],
      ['cross', 'Sky Crossing', 'Hop across on the right words', best(a.cross?.best), action('cross')]
    ];
    const left = Math.max(0, PAID_ROUNDS - rounds().rounds);
    app.appendChild(h('main', { class: 'arcade' },
      h('header', { class: 'arcade-top' },
        h('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: () => WF.showHome() }, h('span', {class:'comic-house'})),
        h('h1', null, 'Arcade'), WF.bankPill()),
      h('div', { class: 'arcade-note' }, left ? `${left} reward round${left === 1 ? '' : 's'} left today` : 'Play for fun! More blocks tomorrow',
        h('span', {class:'comic-prizes', 'aria-hidden':'true'}, Array.from({length:left}, () => h('i')))),
      h('div', { class: 'arcade-games' }, games.map(([id, name, what, score, play]) =>
        h('button', { class: 'arcade-game ' + id, 'aria-label': name + '. ' + what + '. ' + score, onclick: e => launch(e.currentTarget, play) },
          h('span', { class: 'arcade-art', 'aria-hidden': 'true' }),
          h('span', { class: 'arcade-text' }, h('b', null, name), h('small', null, what)),
          h('span', { class: 'arcade-best' }, score.split(':')[0], h('strong', null, score.split(':')[1])))))));
  }

  Object.assign(X, { comicHit, showArcade, arcadePay, payLine, pathStep, pathStrip, nextStep });
  // game.js draws the home screen before this file loads: draw it again with the Arcade and the path
  if (app.querySelector('.sky-home')) WF.showHome();
})();
