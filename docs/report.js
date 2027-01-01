/*
  TEACHER REPORT: a one-page, printable summary of home practice, opened
  from the parent screen. It is built on the iPad from the local save and
  is never sent anywhere; print it or save it as a PDF from the share menu.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras, C = window.WordForgeCharts;
  if (!WF || !X || !C || !X.readingData) return;
  const { h } = WF;
  const app = document.getElementById('app');
  const S = () => WF.state;
  const { allRuns, dailyBest, shortDate } = X.readingData;
  const stories = () => (window.GAME_DATA.stories || []);
  const patternOf = (lv) => lv.label || [].concat(lv.pattern || []).map((p) => p.replace('_', '-')).join(', ') || 'mixed';
  const pct = (n) => Math.round(n * 100) + '%';

  function showReport() {
    WF.clear();
    const s = S();
    const name = (s.settings.playerName || '').trim();
    const runs = allRuns();
    const days = dailyBest(runs);
    const words = Object.fromEntries(stories().map((st) => [st.id, st.text.split(/\s+/).length]));
    const titles = Object.fromEntries(stories().map((st) => [st.id, st.title]));
    const acc = runs.filter((r) => words[r.story]).map((r) => 1 - (r.miss || 0) / words[r.story]);
    const avgAcc = acc.length ? acc.reduce((a, b) => a + b, 0) / acc.length : null;

    // New text and practised text are different skills
    const inLevels = window.WordForge.levels.filter((l) => window.LevelStory?.get(l)).map((l) => ({ id: l.id, title: window.LevelStory.get(l).title + ' (in a level)', mini: true }));
    const book = (st) => (st.mini ? s.minis : s.reads)?.[st.id];
    const perStory = stories().concat(inLevels).filter((st) => book(st)?.runs.length).map((st) => {
      const r = book(st), q = s.quiz?.[st.id];
      return { title: st.title, t: r.runs[r.runs.length - 1].t, first: window.StoryScore?.first(r), best: r.best, reads: window.StoryScore?.count(r) || r.runs.length, quiz: q ? q.right + ' of ' + q.of : '–' };
    }).sort((a, b) => b.t - a.t);
    const firsts = perStory.filter((r) => r.first != null).slice(0, 5);

    // practice minutes, last 14 days
    const log = s.sessionLog || {};
    const last14 = [];
    for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = WF.dayKey(d); last14.push({ label: shortDate(k), value: log[k] || 0 }); }
    const mins14 = last14.reduce((a, p) => a + p.value, 0);
    const daysPracticed14 = last14.filter((p) => p.value > 0).length;

    const levels = WF.levels;
    const finished = levels.filter((lv) => s.completed[lv.id]).length;

    // words that needed help: hints in games + words a grown-up marked "try again" or missed in Speed Reads
    const help = {};
    Object.entries(s.hints || {}).forEach(([w, n]) => { help[w] = (help[w] || 0) + n; });
    (s.log || []).forEach((e) => { if (/retry|no-match|wrong|spelled/.test(e.result || '') && e.word) help[e.word] = (help[e.word] || 0) + 1; });
    const helpList = Object.entries(help).sort((a, b) => b[1] - a[1]).slice(0, 24);

    const back = window.WordReview?.lists(s) || { practising: [], learned: [] };
    const every = window.Everyday?.lists(s) || { learned: [], total: 0, harder: { learned: [], total: 0 }, foods: { learned: [], total: 0 } };
    const tiers = window.Adapt?.lists(s) || { practice: [], stretch: [] };
    const words3 = (list) => h('div', { class: 'rp-words' }, list.map((w) => h('span', null, w)));
    const tile = (big, small) => h('div', { class: 'rp-tile' }, h('b', null, big), h('span', null, small));
    const section = (title, ...kids) => h('section', { class: 'rp-section' }, h('h2', null, title), ...kids);
    const table = (head, rows) => h('table', { class: 'rp-table' }, h('tr', null, head.map((x) => h('th', null, x))), rows.map((r) => h('tr', null, r.map((c) => h('td', null, String(c))))));

    const paper = h('div', { class: 'rp-paper' },
      h('div', { class: 'rp-actions no-print' },
        h('button', { class: 'btn', onclick: () => window.print() }, '🖨 Print / Save as PDF'),
        h('button', { class: 'btn secondary', onclick: () => WF.showParent() }, 'Back')),
      h('header', { class: 'rp-head' },
        h('h1', null, 'Home reading practice' + (name ? ': ' + name : '')),
        h('div', { class: 'rp-sub' }, 'Word Forge practice game · report made ' + new Date().toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }))),
      h('div', { class: 'rp-tiles' },
        tile(days.length ? String(Math.max(...runs.map((r) => r.wpm))) : '–', 'best words/min (timed stories)'),
        firsts.length ? tile(String(Math.round(firsts.reduce((n, r) => n + r.first, 0) / firsts.length)), `words/min on new stories (last ${firsts.length})`) : '',
        tile(avgAcc == null ? '–' : pct(avgAcc), 'average accuracy (timed stories)'),
        tile(`${mins14} min`, `active reading, last 14 days (${daysPracticed14} days)`),
        tile(`${finished} / ${levels.length}`, 'phonics levels finished')),

      section('Reading speed (timed stories)',
        days.length >= 2
          ? h('div', { class: 'rp-chart', html: C.lineChart(days.slice(-30), { theme: 'light', height: 200, label: 'Best words correct per minute each day' }) })
          : h('p', null, days.length ? 'One day of timed reading so far. The chart appears after a second day.' : 'No timed reading yet.'),
        h('p', { class: 'rp-note' }, 'Words correct per minute on short stories (about 40–150 words), read aloud at home. A parent starts and stops the timer and marks any misread words. Each story is read up to 3 times in a row (repeated reading). Stories vary in difficulty, so look at the trend rather than single scores. This is home practice, not a standardised measure.'),
        perStory.length ? [h('h3', null, 'New stories and practised stories'), table(['Story', 'First read', 'Best', 'Reads', 'Questions right'], perStory.slice(0, 12).map((r) => [r.title, r.first ?? '–', r.reads > 1 ? r.best : '–', r.reads, r.quiz]))] : '',
        runs.length ? table(['Date', 'Story', 'Words/min', 'Missed', 'Time'],
          runs.slice(-8).reverse().map((r) => [new Date(r.t).toLocaleDateString(), titles[r.story] || r.story, r.wpm, r.miss || 0, Math.floor(r.sec / 60) + ':' + String(r.sec % 60).padStart(2, '0')])) : ''),

      section('Practice time',
        h('div', { class: 'rp-chart', html: C.barChart(last14, { theme: 'light', label: 'Minutes of active reading per day, last 14 days' }) }),
        h('p', { class: 'rp-note' }, 'Minutes of active reading per day: time on reading screens with the child tapping in the last 20 seconds. Menus and idle time are not counted.')),

      section('Phonics levels',
        table(['Level', 'Pattern', 'Finished', 'Fewest mistakes', 'Boss wins'],
          levels.filter((lv) => s.completed[lv.id] || s.bossWins[lv.id]).map((lv) => [lv.title, patternOf(lv), (s.completed[lv.id] || 0) + '×', window.Medals?.best(s, lv.id) ?? (s.completed[lv.id] ? '3 or more, or not counted' : '–'), s.bossWins[lv.id] || 0])),
        h('p', { class: 'rp-note' }, 'Each level: building words from sounds, reading words aloud to a grown-up, made-up (nonsense) words, word chains, and sentences with a missing word. Bosses are timed word-building rounds.')),

      section('Words that needed help',
        helpList.length ? h('div', { class: 'rp-words' }, helpList.map(([w, n]) => h('span', null, w + (n > 1 ? ' ×' + n : '')))) : h('p', null, 'None recorded yet.'),
        h('p', { class: 'rp-note' }, 'Words where a hint was used, a grown-up asked for another try, or a word was misread in a timed story.'),
        back.practising.length || back.learned.length ? h('p', { class: 'rp-note' }, 'These words come back after 1, 3 and 7 days (spaced review). A word counts as learned after three visits without help.') : '',
        back.learned.length ? [h('h3', null, 'Learned through review: ' + back.learned.length), words3(back.learned.slice(0, 24))] : '',
        back.practising.length ? [h('h3', null, 'Still practising: ' + back.practising.length), words3(back.practising.slice(0, 24).map((e) => e.word))] : '',
        every.learned.length ? [h('h3', null, `Everyday words spelled from memory: ${every.learned.length} of ${every.total}`), words3(every.learned)] : '',
        every.harder.learned.length ? [h('h3', null, `Harder everyday words spelled from memory: ${every.harder.learned.length} of ${every.harder.total}`), words3(every.harder.learned)] : '',
        every.foods.learned.length ? [h('h3', null, `Foods spelled from memory: ${every.foods.learned.length} of ${every.foods.total}`), words3(every.foods.learned)] : '',
        tiers.stretch.length ? [h('h3', null, 'Spelling patterns read and built strongly: ' + tiers.stretch.length), words3(tiers.stretch)] : '',
        tiers.practice.length ? [h('h3', null, 'Spelling patterns getting extra practice: ' + tiers.practice.length), words3(tiers.practice)] : '',
        tiers.stretch.length || tiers.practice.length ? h('p', { class: 'rp-note' }, 'Judged from the first try at each word in the last several rounds of five. The game adjusts its words to match.') : ''),

      section('Other reading games',
        table(['Game', 'Rounds', 'Best'], [
          ['Story questions, right first time', Object.keys(s.quiz || {}).length + ' stories', Object.values(s.quiz || {}).reduce((n, q) => n + q.right, 0) + ' of ' + Object.values(s.quiz || {}).reduce((n, q) => n + q.of, 0)],
          ['Silly or Sensible (sentence meaning)', (s.silly && s.silly.played) || 0, s.silly ? s.silly.best + ' points' : '–'],
          ['Word Dash (90-second word building)', (s.dash && s.dash.played) || 0, s.dash ? s.dash.best + ' points, ' + (s.dash.bestWords || 0) + ' words' : '–']
        ]),
        h('p', { class: 'rp-note' }, `Longest daily streak: ${(s.streak && s.streak.best) || 0} days.`)));

    app.appendChild(h('div', { class: 'rp-wrap' }, paper));
    window.scrollTo(0, 0);
  }

  // Add a "Teacher report" card to the parent screen.
  const base = X.parentCards;
  X.parentCards = () => [h('div', { class: 'card' },
    h('h3', null, '📄 Teacher report'),
    h('p', null, 'A one-page summary of home practice: reading speed over time, accuracy, practice minutes, levels, and words that needed help. Made on this iPad and never sent anywhere. Print it, or save it as a PDF to email.'),
    h('button', { class: 'btn secondary small', onclick: showReport }, '📄 Open report'))].concat(base());
  X.showReport = showReport;
})();
