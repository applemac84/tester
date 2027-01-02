/*
  SHUN OR ZHUN: -sion has two sounds (mission, vision). One short step: six words, one at a
  time. Read it, pick the ending you hear, then Michael says the word. It is always in the
  -sion level, and in later levels only while adapt.js says one of the two sounds needs practice.
  Every word comes from the -sion level, so each has a recording. "version" is left out:
  people say it both ways. The two example words on the buttons are left out too.
*/
window.SoundSort = (() => {
  const KINDS = [
    { name: 'shun', like: 'mission', words: ['e-x|t-e-n|sion', 's-e-s|sion', 't-e-n|sion', 'm-a-n|sion'] },
    { name: 'zhun', like: 'vision', words: ['t-e-l|e|v-i|sion', 'e-x|p-l-o|sion', 'd-i|v-i|sion', 'i-n|v-a|sion', 'c-o-n|f-u|sion', 'o-c|c-a|sion', 'd-e|c-i|sion', 'f-u|sion'] }];
  const plain = (raw) => raw.replace(/[-|]/g, '');
  const mix = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const home = (levels) => levels.findIndex((l) => l.id === 'sion');

  function place(tasks, state, levels, index) {
    const at = home(levels), A = window.Adapt, level = levels[index];
    if (at < 0 || index < at) return;
    const weak = A && KINDS.some((k) => A.tier(state, A.skillOf(k.words[0], levels[at])) === 0);
    if (index > at && !weak) return;
    const words = mix(KINDS.flatMap((k) => mix(k.words).slice(0, 3)));
    let i = Math.round(tasks.length * 0.65);
    while (tasks[i]?.type === 'chain' && tasks[i - 1]?.type === 'chain') i++;
    tasks.splice(i, 0, { type: 'sort', words, level });
  }

  function run(stage, t, done, o) {
    const WF = window.WordForge, h = WF.h, level = WF.levels[home(WF.levels)];
    let i = 0;
    const next = () => {
      const raw = t.words[i], word = plain(raw), right = KINDS.find((k) => k.words.includes(raw));
      let locked = false, clean = true;
      const fb = h('div', { class: 'feedback' });
      const options = h('div', { class: 'options' }, KINDS.map((k) => {
        const b = h('button', { class: 'option' }, k.name, h('small', null, 'like ' + k.like));
        b.onclick = async () => {
          if (locked || b.classList.contains('dim')) return;
          locked = true;
          const good = k === right;
          b.classList.add(...(good ? ['right'] : ['shake', 'dim']));
          WF.beep(good ? 'good' : 'bad');
          fb.className = 'feedback ' + (good ? 'good' : 'warn');
          fb.textContent = good ? 'Yes! ' + word + ', like ' + k.like + '.' : 'Listen to the end.';
          if (!good) { clean = false; o.slip(); o.back(word); o.miss?.(word, k.name); }
          await Promise.all([WF.say(word), new Promise((r) => setTimeout(r, 900))]);
          if (!b.isConnected) return;
          if (!good) { locked = false; fb.textContent = 'Say it slowly. Which one is it?'; return; }
          window.Adapt?.record(WF.state, raw, level, clean, true);
          WF.save();
          if (++i < t.words.length) next(); else done();
        };
        return b;
      }));
      stage.replaceChildren(h('div', { class: 'prompt' }, 'Read it out loud. How does it end?'),
        h('div', { class: 'big-word' }, word), options,
        h('div', { class: 'sort-dots', 'aria-hidden': 'true' }, t.words.map((_, n) => h('i', { class: n < i ? 'on' : '' }))), fb);
      o.style(stage);
    };
    next();
  }
  return { place, run, kinds: KINDS };
})();
