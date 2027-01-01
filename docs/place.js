/*
  HIS PLACE IN A LEVEL, and the screen after a boss wins.
  LevelPlace: after every finished step the level's list of tasks and the step he is on
  are kept in state.places[levelId], so leaving (or the iPad closing the game) never
  costs finished work. Mistakes are kept too, so leaving cannot turn a level Perfect.
  Cleared when the level is finished or started over. At most 6 levels, for 14 days.
  SoClose: what a lost boss fight achieved, and the words worth another look.
*/
(() => {
  const MAX = 6, DAYS = 14;
  const fresh = (p) => p && Array.isArray(p.tasks) && p.done > 0 && p.done <= p.tasks.length && Date.now() - p.t < DAYS * 86400000;

  // Tasks without the level object; sentences by their text
  const pack = (tasks) => tasks.map(({ level, signal, ...t }) => signal ? { ...t, signal: signal.text } : t);
  function unpack(level, tasks) {
    const out = tasks.map((t) => {
      if (t.type !== 'signal') return { ...t, level };
      const signal = level.signals.find((s) => s.text === t.signal);
      return signal && { ...t, signal, level };
    });
    return out.every(Boolean) ? out : null; // the level changed in an update: start it again
  }
  function keep(state, level, tasks, run) {
    const all = { ...(state.places || {}) };
    delete all[level.id];
    for (const [id] of Object.entries(all).sort((a, b) => a[1].t - b[1].t).slice(0, Math.max(0, Object.keys(all).length - MAX + 1))) delete all[id];
    state.places = { ...all, [level.id]: { ...run, t: Date.now(), tasks: pack(tasks) } };
  }
  function get(state, level) {
    const p = state.places?.[level.id];
    const tasks = fresh(p) && unpack(level, p.tasks);
    return tasks ? { ...p, tasks } : null;
  }
  function clear(state, level) { if (state.places) delete state.places[level.id]; }
  // The level he left most recently, as an index (or -1)
  function latest(state, levels) {
    const found = Object.entries(state.places || {}).filter(([, p]) => fresh(p)).sort((a, b) => b[1].t - a[1].t)
      .map(([id]) => levels.findIndex((l) => l.id === id)).find((i) => i >= 0 && get(state, levels[i]));
    return found ?? -1;
  }
  window.LevelPlace = { keep, get, clear, latest };

  // try: { from, built, best } = health at the start, words built, most words built in an earlier try
  function result(boss, battle, t, damage) {
    const left = Math.max(1, Math.ceil(battle.hp / damage)), gained = Math.ceil(t.from - battle.hp);
    const words = (n) => n + (n === 1 ? ' word' : ' words');
    if (left <= 3) return { line: 'camp.close', title: 'So close!', note: 'About ' + left + (left === 1 ? ' more word' : ' more words') + ' to beat ' + boss + '!' };
    if (t.best && t.built > t.best) return { line: 'camp.best', title: 'Your best try yet!', note: 'You built ' + words(t.built) + '. Your best before was ' + t.best + '.' };
    if (gained > 0) return { title: 'You hurt ' + boss + '!', note: 'You built ' + words(t.built) + ' and took off ' + gained + ' ❤️.' };
    return { title: 'Good try!', note: (t.built ? 'You built ' + words(t.built) + '. ' : '') + boss + ' is still hurt from before.' };
  }
  function meter(h, hp, max, from) {
    const pct = (n) => Math.max(0, Math.min(100, n / max * 100)) + '%';
    return h('div', { class: 'camp-meter', role: 'img', 'aria-label': 'Boss health ' + Math.ceil(hp) + ' of ' + max },
      h('div', { class: 'camp-gain', style: 'width:' + pct(from ?? hp) }), h('div', { class: 'camp-left', style: 'width:' + pct(hp) }),
      h('span', null, '❤️ ' + Math.ceil(hp) + ' left'));
  }
  // Up to three words that got away: tap one to see its blocks and hear it
  function words(h, say, tricky) {
    if (!tricky.length) return '';
    return h('div', { class: 'camp-words' }, h('span', null, 'Tricky words. Tap to hear:'), tricky.slice(0, 3).map((raw) => {
      const word = raw.replace(/[-|]/g, '');
      const b = h('button', { class: 'camp-word', 'aria-label': 'Hear ' + word, onclick: () => { b.textContent = raw.split(/[-|]/).join(' · '); say(word); } }, word);
      return b;
    }));
  }
  window.SoClose = { result, meter, words };
})();
