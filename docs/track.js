/*
  WHAT HAPPENED: small counts for the parent screen and the private backup.
  state.stats.days[day]   per kind of step: [steps, right first time, seconds];
                          at: the same [steps, right] by minutes already read that day
                          (0-10, 10-20, 20-30, 30+), to see whether he tires.
  state.stats.fights      each finished boss fight, newest first.
                          why: 'time' or 'strikes' for a lost one; wrong: strikes used.
  state.stats.misses      each word he needed help to build or sort, newest first:
                          { w word, k kind of step, put: each wrong try, as its blocks or
                          the ending he chose, hints }. Typed spellings are not kept here.
  Never holds anything he says or types, only the game's own words and numbers.
*/
(() => {
  const DAYS = 90, FIGHTS = 120, MISSES = 200, KINDS = ['forge', 'memory', 'chain', 'read', 'creature', 'signal', 'passage', 'story', 'sort'];
  const book = (s) => { const b = s.stats || (s.stats = {}); b.days ||= {}; b.fights ||= []; return b; };
  const slot = (mins) => Math.min(3, Math.floor(mins / 10));

  function step(s, day, kind, clean, ms) {
    const days = book(s).days, d = days[day] || (days[day] = { at: [[0, 0], [0, 0], [0, 0], [0, 0]] });
    const k = d[kind] || (d[kind] = [0, 0, 0]);
    k[0]++; k[1] += clean ? 1 : 0; k[2] += Math.round(Math.min(ms, 90000) / 1000); // a long stop is a break, not slow reading
    const a = d.at[slot((s.session?.day === day ? s.session.secs || 0 : 0) / 60)];
    a[0]++; a[1] += clean ? 1 : 0;
    for (const old of Object.keys(days).sort().slice(0, -DAYS)) delete days[old];
  }
  // { id, won, try, built, hp, max, secs, left }: hp and left (seconds) are what remained
  function fight(s, entry) {
    const b = book(s);
    b.fights = [{ t: Date.now(), ...entry }, ...b.fights].slice(0, FIGHTS);
  }
  function miss(s, k, w, put, hints) {
    const b = book(s);
    b.misses = [{ t: Date.now(), k, w, put: put.slice(0, 6), ...(hints ? { hints } : {}) }, ...(b.misses || [])].slice(0, MISSES);
  }
  // The latest 15 words, each once: [word, times, the last wrong try or '']
  function missed(list) {
    const out = new Map();
    for (const m of list) { const e = out.get(m.w) || [m.w, 0, '']; e[1]++; e[2] ||= m.put[0] || ''; out.set(m.w, e); }
    return [...out.values()].slice(0, 15);
  }
  function view(s) {
    const { days = {}, fights = [], misses = [] } = s.stats || {};
    const level = fights.filter((f) => !f.id.startsWith('giant.')), firsts = level.filter((f) => f.try === 1).slice(0, 20), lost = level.filter((f) => !f.won).slice(0, 20);
    const at = [0, 1, 2, 3].map((i) => Object.values(days).reduce((n, d) => [n[0] + d.at[i][0], n[1] + d.at[i][1]], [0, 0]));
    const kinds = KINDS.map((k) => [k, ...Object.values(days).reduce((n, d) => d[k] ? n.map((x, i) => x + d[k][i]) : n, [0, 0, 0])]).filter((k) => k[1]);
    return { firsts: firsts.length, firstWins: firsts.filter((f) => f.won).length, lost: lost.length, near: lost.filter((f) => f.hp <= f.max / 4).length,
      slow: lost.filter((f) => f.why === 'time').length, strikes: lost.filter((f) => f.why === 'strikes').length, built: missed(misses.filter((m) => m.k !== 'sort')), sorted: missed(misses.filter((m) => m.k === 'sort')), at, kinds,
      picks: Object.entries((s.log || []).filter((e) => e.chose).reduce((n, e) => { const k = e.chose + ' for ' + e.word; n[k] = (n[k] || 0) + 1; return n; }, {})).slice(0, 12) };
  }
  function valid(x) {
    const obj = (v) => v && typeof v === 'object' && !Array.isArray(v), num = (v) => Number.isFinite(v) && v >= 0, text = (v) => typeof v === 'string' && v.length <= 60, nums = (v, n) => Array.isArray(v) && v.length === n && v.every(num);
    return obj(x) && (x.days === undefined || obj(x.days)) && ['fights', 'misses'].every((k) => x[k] === undefined || Array.isArray(x[k]))
      && Object.values(x.days || {}).every((d) => obj(d) && Array.isArray(d.at) && d.at.length === 4 && d.at.every((a) => nums(a, 2)) && Object.entries(d).every(([k, v]) => k === 'at' || nums(v, 3)))
      && (x.fights || []).every((f) => obj(f) && typeof f.id === 'string' && Number.isFinite(f.t) && typeof f.won === 'boolean' && num(f.try) && [f.built, f.hp, f.max, f.secs, f.wrong].every((v) => v === undefined || num(v)) && [undefined, 'time', 'strikes'].includes(f.why))
      && (x.misses || []).every((m) => obj(m) && Number.isFinite(m.t) && text(m.w) && text(m.k) && Array.isArray(m.put) && m.put.length <= 6 && m.put.every(text) && (m.hints === undefined || num(m.hints)));
  }
  window.Track = { step, fight, miss, view, valid };
})();
