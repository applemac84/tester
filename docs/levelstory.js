/*
  A SHORT STORY IN EVERY LEVEL (words in ministories.js). Part 1, early in the level: a
  timed first read, then one question. Part 2, the last step: read it again and try to beat
  his own time. Once he has read it twice, playing the level again brings only the last read,
  against his best time. Leaving after a read never means reading it again (t.read).
  Scores live in state.minis[levelId], in the same shape as state.reads, so
  the stars, "not his read" and first/practised speeds work the same way (storyscore.js).
  The words never move while he reads, and no clock runs on screen.
*/
window.LevelStory = (() => {
  const BLOCKS = [6, 6, 6], AGAIN = 2, BEST = 4;
  const get = (level) => window.MINI_STORIES?.[level.id];
  const count = (text) => text.trim().split(/\s+/).length;
  const norm = (w) => w.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');

  // In place of one building word, one reading word and one creature, so a level gets no longer.
  const again = (state, level) => (window.StoryScore?.count(state.minis?.[level.id]) || 0) >= 2;
  function place(tasks, level, known) {
    if (!get(level)) return;
    const step = (part) => ({ type: 'story', part, level, ...(known ? { again: true } : {}) });
    if (known) return tasks.push(step(2));
    let at = Math.round(tasks.length * 0.3);
    const inChain = () => tasks[at]?.type === 'chain' && tasks[at - 1]?.type === 'chain'; // chains stay together
    const from = at;
    while (inChain()) at--;
    if (at < 2) for (at = from; inChain();) at++;
    tasks.splice(at, 0, step(1));
    tasks.push(step(2));
  }

  function run(stage, t, done, o) {
    const WF = window.WordForge, h = WF.h, level = t.level, s = get(level), length = count(s.t), S = window.StoryScore;
    const minis = WF.state.minis || (WF.state.minis = {});
    const words = s.t.split(/\s+/), solo = WF.state.settings.mode !== 'together';
    // The time to beat: the read earlier in this level or, on a replay, his fastest careful one
    const runs = minis[level.id]?.runs || [];
    const last = t.again ? runs.filter((r) => r.miss * 20 <= length).sort((a, b) => a.sec - b.sec)[0] || runs[0] : runs[0];
    const show = (...kids) => { stage.replaceChildren(...kids); o.style(stage); };
    const btn = (text, onclick, cls = 'btn') => h('button', { class: cls, onclick }, text);
    const secs = (n) => n + (n === 1 ? ' second' : ' seconds');
    let extra = 0;

    function start(note) {
      let t0 = 0, busy = false;
      const spans = words.map((w) => h('span', { class: 'w', onclick: () => { if (!t0) WF.say(norm(w) || w); } }, w));
      const prompt = h('div', { class: 'prompt' }, s.title);
      const tip = h('div', { class: 'prompt tap-note' }, note || (t.part === 2 && last ? (t.again ? 'Your best: ' : 'Last time: ') + secs(last.sec) + '. Can you beat it?' : 'Stuck on a word? Tap it before you start.'));
      const go = btn('▶ Start reading', () => {
        if (busy) return;
        if (!t0) { t0 = Date.now(); o.quiet(); WF.beep('pop'); go.textContent = '✅ Done!'; tip.textContent = 'Read it out loud'; busy = true; setTimeout(() => { busy = false; }, 600); return; }
        mark(Math.max(1, Math.round((Date.now() - t0) / 1000)));
      });
      show(prompt, h('div', { class: 'sentence level-story' }, spans), go, tip);
    }

    function mark(sec) {
      const missed = new Set(), wpm = (miss) => Math.round((length - miss) / sec * 60);
      if (wpm(0) > 250) return start('Whoa, super fast! Read every word out loud this time.');
      const odd = S?.odd(minis[level.id], wpm(0));
      const spans = words.map((w, i) => h('span', { class: 'w', onclick: (e) => { missed.has(i) ? missed.delete(i) : missed.add(i); e.currentTarget.classList.toggle('miss'); } }, w));
      show(h('div', { class: 'prompt' }, solo ? 'Tap any word that tricked you' : 'Grown-up: tap any words he missed'),
        h('div', { class: 'sentence level-story' }, spans),
        h('div', { class: 'row' }, odd ? btn('🔁 Read it again', () => start(), 'btn secondary') : '', btn(odd ? '✅ He read it all' : 'Next', () => result(sec, missed, wpm(missed.size)))),
        h('div', { class: 'prompt tap-note' }, odd ? 'That was ' + wpm(0) + ' words a minute! Did he read every word?' : secs(sec) + '!'));
    }

    function result(sec, missed, wpm) {
      const rec = minis[level.id] || (minis[level.id] = { best: 0, runs: [] }), W = window.ReadWorlds;
      const n = (S ? S.count(rec) : rec.runs.length) + 1, had = rec.best, best = had > 0 && wpm > had && missed.size * 20 <= length;
      if (S) rec.first = S.first(rec) ?? (rec.runs.length ? undefined : wpm);
      W?.remember(rec, length, wpm, missed.size);
      if (!had || best) rec.best = wpm;
      rec.runs = [{ t: Date.now(), wpm, sec, miss: missed.size }, ...rec.runs].slice(0, 20);
      for (const i of missed) o.back(norm(words[i]));
      extra = (BLOCKS[n - 1] || AGAIN) + (best ? BEST : 0);
      t.read = { extra, sec, best, ...(last ? { was: last.sec } : {}) };
      o.keep?.(); // the read is done, even if he leaves now
      WF.save();
      if (t.part === 1) return ask();
      WF.beep(best || sec < last?.sec ? 'win' : 'good');
      scored(t.read);
    }

    function scored({ sec, was, best }) {
      const faster = was ? was - sec : 0, rec = minis[level.id], W = window.ReadWorlds;
      show(h('div', { class: 'prompt' }, best ? 'New best!' : faster > 0 ? (t.again ? 'You beat your best time!' : 'You beat your last time!') : 'Great reading!'),
        h('div', { class: 'story-times' }, was ? [h('span', null, String(was)), h('i', null, '→')] : '', h('b', null, String(sec)), h('small', null, 'seconds')),
        W && rec ? W.stars(h, W.progress(rec, length).stars) : '',
        h('div', { class: 'prompt tap-note' }, faster > 0 ? secs(faster) + (t.again ? ' faster than before.' : ' faster than last time.') : 'Reading it again makes every word easier.'),
        btn('Next', () => done(extra)));
    }

    function ask() {
      let locked = false;
      const fb = h('div', { class: 'feedback' });
      // The story is put away, so he answers from what he remembers. One tap brings it back.
      const text = h('div', { class: 'sentence level-story', hidden: 'hidden' }, words.map((w) => h('span', { class: 'w', onclick: () => WF.say(norm(w) || w) }, w)));
      const look = h('button', { class: 'btn secondary small look-back', onclick: () => {
        text.hidden = !text.hidden; look.classList.remove('glow'); look.textContent = text.hidden ? '👀 Look back' : '🙈 Hide the story';
        WF.beep('pop'); o.style(stage);
      } }, '👀 Look back');
      show(h('div', { class: 'prompt' }, 'What did you find out?'), text,
        h('div', { class: 'sentence passage-q' }, s.q.split(/\s+/).map((w) => h('span', { class: 'w', onclick: () => WF.say(norm(w) || w) }, w))),
        h('div', { class: 'options' }, s.a.map((a) => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map(([, a]) => {
          const b = h('button', { class: 'option' }, a);
          b.onclick = () => {
            if (locked || b.classList.contains('dim')) return;
            if (a === s.a[0]) { locked = true; b.classList.add('right'); WF.beep('good'); fb.className = 'feedback good'; fb.textContent = 'You got it!'; setTimeout(() => { if (stage.isConnected) done(extra); }, 700); return; }
            o.slip(); WF.beep('bad'); b.classList.add('shake', 'dim'); fb.className = 'feedback warn'; fb.textContent = text.hidden ? 'Look back and find it.' : 'Not that one. Find it in the story.';
            if (text.hidden) look.classList.add('glow');
          };
          return b;
        })), h('div', { class: 'row' }, look), fb);
    }
    if (!t.read) return start();
    extra = t.read.extra; // he left after reading: carry on from there
    if (t.part === 1) ask(); else scored(t.read);
  }
  return { get, place, run, count, again };
})();
