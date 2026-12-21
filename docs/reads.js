/*
  SPEED READS PLUS: ghost racer, reading-speed charts, and a small SVG chart
  helper (window.WordForgeCharts) that the teacher report also uses.
  The ghost is a bar above the story, never a highlight inside the text,
  so the words stay still while he reads.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const S = () => WF.state;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const dayOf = (t) => WF.dayKey(new Date(t));
  const shortDate = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString([], { month: 'short', day: 'numeric' }); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ---------- charts (one series: no legend; value labels on the last point) ----------
  const THEMES = {
    dark: { line: '#ffd23f', grid: 'rgba(255,255,255,0.12)', text: '#b8c2e0', label: '#f4f6ff', surface: '#1b2440', bar: '#4f8ff7' },
    light: { line: '#2257b0', grid: '#e3e7ef', text: '#5b6478', label: '#1b2440', surface: '#ffffff', bar: '#2257b0' }
  };
  function scale(values) {
    const max = Math.max(...values), min = Math.min(...values);
    const lo = Math.max(0, Math.floor((min * 0.8) / 10) * 10);
    const hi = Math.max(lo + 10, Math.ceil((max * 1.1) / 10) * 10);
    return { lo, hi };
  }
  function lineChart(points, opt = {}) {
    const t = THEMES[opt.theme || 'dark'];
    const W = opt.width || 640, H = opt.height || 220, L = 40, R = 46, T = 16, B = 28;
    const vals = points.map((p) => p.value);
    const { lo, hi } = opt.zero ? { lo: 0, hi: Math.ceil(Math.max(...vals, 10) * 1.15 / 10) * 10 } : scale(vals);
    const x = (i) => L + (points.length === 1 ? (W - L - R) / 2 : (i * (W - L - R)) / (points.length - 1));
    const y = (v) => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const ticks = [lo, (lo + hi) / 2, hi].map((v) => Math.round(v));
    let svg = `<svg class="wf-chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.label || 'chart')}">`;
    ticks.forEach((v) => {
      svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${t.grid}" stroke-width="1"/>`;
      svg += `<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="${t.text}">${v}</text>`;
    });
    const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
    if (points.length > 1) svg += `<path d="${d}" fill="none" stroke="${t.line}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    points.forEach((p, i) => {
      svg += `<g class="pt"><circle cx="${x(i)}" cy="${y(p.value)}" r="12" fill="transparent"/>` +
        `<circle cx="${x(i)}" cy="${y(p.value)}" r="4.5" fill="${t.line}" stroke="${t.surface}" stroke-width="2"/>` +
        `<title>${esc(p.title || (p.label + ': ' + p.value))}</title></g>`;
    });
    const last = points.length - 1;
    svg += `<text x="${x(last) + 9}" y="${y(points[last].value) + 5}" font-size="14" font-weight="700" fill="${t.label}">${points[last].value}</text>`;
    svg += `<text x="${x(0)}" y="${H - 8}" text-anchor="${points.length > 1 ? 'start' : 'middle'}" font-size="12" fill="${t.text}">${esc(points[0].label)}</text>`;
    if (points.length > 1) svg += `<text x="${x(last)}" y="${H - 8}" text-anchor="end" font-size="12" fill="${t.text}">${esc(points[last].label)}</text>`;
    return svg + '</svg>';
  }
  function barChart(points, opt = {}) {
    const t = THEMES[opt.theme || 'light'];
    const W = opt.width || 640, H = opt.height || 180, L = 34, R = 8, T = 14, B = 26;
    const hi = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.value), 1) * 1.15 / 5) * 5);
    const bw = (W - L - R) / points.length;
    const y = (v) => T + (H - T - B) * (1 - v / hi);
    let svg = `<svg class="wf-chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(opt.label || 'chart')}">`;
    [0, hi / 2, hi].forEach((v) => {
      svg += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${t.grid}" stroke-width="1"/>`;
      svg += `<text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="${t.text}">${Math.round(v)}</text>`;
    });
    points.forEach((p, i) => {
      const bx = L + i * bw + 2, bh = y(0) - y(p.value);
      if (p.value > 0) svg += `<path d="M${bx},${y(0)} v${-Math.max(0, bh - 4)} q0,-4 4,-4 h${bw - 12} q4,0 4,4 v${Math.max(0, bh - 4)} z" fill="${t.bar}"><title>${esc(p.label + ': ' + p.value + ' min')}</title></path>`;
      if (i === 0 || i === points.length - 1 || points.length <= 7) svg += `<text x="${bx + (bw - 4) / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${t.text}">${esc(p.label)}</text>`;
    });
    return svg + '</svg>';
  }
  window.WordForgeCharts = { lineChart, barChart };

  // ---------- data ----------
  // Every timed read, oldest first: { t, wpm, sec, miss, story }
  function allRuns() {
    const out = [];
    Object.entries(S().reads || {}).forEach(([id, r]) => (r.runs || []).forEach((run) => out.push({ ...run, story: id })));
    return out.sort((a, b) => a.t - b.t);
  }
  // Best words-per-minute on each day he did a Speed Read
  function dailyBest(runs) {
    const byDay = {};
    runs.forEach((r) => { const d = dayOf(r.t); byDay[d] = Math.max(byDay[d] || 0, r.wpm); });
    return Object.keys(byDay).sort().map((d) => ({ day: d, label: shortDate(d), value: byDay[d], title: `${shortDate(d)}: best ${byDay[d]} words a minute` }));
  }
  X.readingData = { allRuns, dailyBest, shortDate };

  // ---------- Speed Reads list: progress header ----------
  X.readsHeader = () => {
    const runs = allRuns();
    if (!runs.length) return h('div', { class: 'reads-panel' }, h('div', { class: 'reads-note' }, '📈 Do a Speed Read and your reading speed will show up here!'));
    const days = dailyBest(runs);
    const best = Math.max(...runs.map((r) => r.wpm));
    const total = Object.values(S().reads).reduce((n, rec) => n + Math.max(rec.readCount || 0, (rec.runs || []).length), 0);
    const first = days[0].value, latest = days[days.length - 1].value;
    const tiles = h('div', { class: 'reads-tiles' },
      h('div', { class: 'reads-tile' }, h('b', null, String(best)), h('span', null, 'best words/min')),
      h('div', { class: 'reads-tile' }, h('b', null, String(latest)), h('span', null, 'latest day')),
      h('div', { class: 'reads-tile' }, h('b', null, String(total)), h('span', null, 'reads done')));
    const chart = days.length >= 2
      ? h('div', { class: 'reads-chart', html: lineChart(days.slice(-20), { label: 'Best words per minute each day' }) })
      : h('div', { class: 'reads-note' }, 'Read on another day to start your speed chart!');
    const brag = days.length >= 2 && latest > first ? h('div', { class: 'reads-brag' }, `🚀 You went from ${first} to ${latest} words a minute!`) : '';
    return h('div', { class: 'reads-panel' }, h('div', { class: 'reads-title' }, '📈 My reading speed (best each day)'), tiles, chart, brag);
  };

  // ---------- one story's reads, on the result screen ----------
  X.storyChart = (story) => {
    const runs = ((S().reads[story.id] || {}).runs || []).slice().reverse();
    if (runs.length < 2) return '';
    const pts = runs.slice(-8).map((r, i, a) => ({ label: i === a.length - 1 ? 'now' : 'read ' + (runs.length - a.length + i + 1), value: r.wpm, title: `${new Date(r.t).toLocaleDateString()}: ${r.wpm} words/min` }));
    return h('div', { class: 'reads-panel small' }, h('div', { class: 'reads-title' }, 'This story: your reads'),
      h('div', { class: 'reads-chart', html: lineChart(pts, { height: 170, label: 'Words per minute on each read of this story' }) }));
  };

  // ---------- ghost racer ----------
  X.readStart = (story, passage) => {
    const last = ((S().reads[story.id] || {}).runs || [])[0];
    if (!last || !last.sec) {
      return { stop() {}, verdict: () => h('p', { class: 'lead ghost-verdict' }, '👻 Next time, you\'ll race your ghost from this read!') };
    }
    const fill = h('div', { class: 'ghost-fill' }, h('span', { class: 'ghost-icon' }, '👻'));
    const label = h('div', { class: 'ghost-label' }, `Race your ghost! Last time: ${fmt(last.sec)}`);
    const bar = h('div', { class: 'ghost-bar' }, h('div', { class: 'ghost-track' }, fill), label);
    passage.before(bar);
    const t0 = Date.now();
    let done = false;
    const tick = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / 1000 / last.sec);
      fill.style.width = (p * 100) + '%';
      if (p >= 1 && !done) { done = true; label.textContent = '👻 The ghost finished. Keep going, you can still finish strong!'; bar.classList.add('ghost-done'); }
    }, 200);
    return {
      stop() { clearInterval(tick); },
      verdict(seconds) {
        const diff = Math.round(last.sec - seconds);
        const text = diff >= 1 ? `🏁 You beat your ghost by ${diff} second${diff === 1 ? '' : 's'}!`
          : diff > -2 ? '👻 Neck and neck with your ghost!'
          : '👻 The ghost won this time. Read it again to catch it!';
        return h('p', { class: 'lead ghost-verdict' + (diff >= 1 ? ' won' : '') }, text);
      }
    };
  };
})();
