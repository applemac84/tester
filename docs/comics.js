/*
  COMICS: superhero issues he reads to move the story on (scripts in comics/issue*.js).
  Panels appear one at a time when he taps. Words are plain live text: tap one to hear it.
  No timer and no losing. A wrong answer has a funny result to read, then he looks back
  at the page before he can pick again. Michael reads a page only when asked, after every
  panel is out. His place is saved after each page.
  state.comics[id]: { at, end, full, reads, secs, quick, ans: { q1: { wrong, pick } }, ends, taps }
    ans = the first time through only. quick = pages turned faster than anyone could read.
  Until the art is finished it is opened from the parent screen; settings.comics puts the
  button in Stories for the player.
*/
(() => {
  const WF = window.WordForge, X = window.WordForgeExtras || (window.WordForgeExtras = {}), ISSUES = window.COMICS || [];
  if (!WF || !ISSUES.length) return;
  const { h } = WF, app = document.getElementById('app');
  const PAY = { first: 15, right: 2, ending: 10, again: 4 };
  const books = () => WF.state.comics || (WF.state.comics = {});
  const record = (c) => books()[c.id] || (books()[c.id] = { at: 0, reads: 0, secs: 0, quick: 0, ans: {}, ends: [], taps: {} });
  const plain = (w) => w.toLowerCase().replace(/’/g, "'").replace(/^[^a-z]+|[^a-z]+$/g, '');
  const count = (s) => s.trim().split(/\s+/).length;
  const btn = (text, onclick, cls = 'btn') => h('button', { class: cls, onclick }, text);
  const asks = (c) => c.pages.filter((p) => p.ask);
  const wordsIn = (page) => page.panels.reduce((n, p) => n + p.text.reduce((m, t) => m + count(t.cap || t.say || ''), 0), 0);
  // The whole issue as a list of steps; the ending is known once he has picked one.
  const steps = (c, end) => [...c.pages, { choice: true }, ...(end ? [{ id: 'end-' + end, panels: c.ends[end].panels }, c.last, { done: true }] : [])];
  let quiet = () => {};

  function text(c, s) {
    return s.split(/\s+/).map((w) => h('span', { class: 'w', onclick: () => {
      const k = plain(w), taps = record(c).taps ||= {};
      if (!k) return;
      quiet();
      if (taps[k] || Object.keys(taps).length < 60) taps[k] = (taps[k] || 0) + 1;
      WF.say(k);
    } }, w));
  }
  function sprite([what, x, y, size, turn]) {
    const at = `left:${x}%;top:${y}%;width:${size}%;` + (turn ? `--turn:${turn}deg` : '');
    if (what === 'villain') return h('i', { class: 'cx-villain', style: at });
    if (what.startsWith('rivet')) return h('i', { class: 'cx-rivet', style: at + `;background-position:${what[5] * 50}% 100%` });
    return h('i', { class: 'cx-prop', style: at + `;font-size:calc(${size / 100} * var(--side))` }, what);
  }
  function panel(c, p) {
    const pet = p.pet && WF.pet?.(), ready = c.ready.includes(p.id);
    const src = (x) => `background-image:url(comics/${c.no}/${p.id}${x}.webp)`;
    const sfx = p.text.find((t) => t.sfx);
    return h('section', { class: `cx-panel ${p.look} ${p.side}${p.wide ? ' wide' : ''}`, 'data-panel': p.id },
      h('div', { class: 'cx-art' + (ready ? '' : ' mock'), 'aria-hidden': 'true', style: ready ? src('') : '' }, h('div', { class: 'cx-square' }, ready ? '' : p.mock.map(sprite), pet ? h('i', { class: 'cx-prop cx-pet', style: `left:${p.pet[0]}%;top:${p.pet[1]}%;width:${p.pet[2]}%;font-size:calc(${p.pet[2] * 0.008} * var(--side))` }, pet.icon) : '')),
      c.front.includes(p.id) ? h('div', { class: 'cx-front', 'aria-hidden': 'true', style: src('-front') }) : '',
      h('div', { class: 'cx-text' }, p.text.filter((t) => !t.sfx).map((t) => t.cap ? h('p', { class: 'cx-cap' }, text(c, t.cap))
        : h('div', { class: 'cx-say' }, h('b', null, t.who), h('p', null, text(c, t.say))))),
      sfx ? h('strong', { class: 'cx-sfx', 'aria-hidden': 'true' }, sfx.sfx) : '');
  }
  // Michael reads the page, one bubble at a time. Resolves early if he moves on.
  async function readPage(c, page, host) {
    let on = true;
    quiet(); quiet = () => { on = false; WF.hush?.(); host.querySelectorAll('.reading').forEach((e) => e.classList.remove('reading')); };
    for (const p of page.panels) {
      const boxes = host.querySelectorAll(`[data-panel="${p.id}"] .cx-cap,[data-panel="${p.id}"] .cx-say`);
      for (let i = 0; i < boxes.length; i++) {
        if (!on || !host.isConnected) return;
        boxes[i].classList.add('reading');
        await WF.sayLine(`comic.${c.no}.${p.id}.${i}`);
        boxes[i].classList.remove('reading');
      }
    }
  }
  function frame(c, name, body, foot, label) {
    quiet(); quiet = () => {};
    WF.clear();
    app.appendChild(h('div', { class: 'cx-screen ' + name, style: '--burst:' + c.burst },
      h('header', { class: 'cx-head' }, h('button', { class: 'cx-home', 'aria-label': 'Back to comics', onclick: () => { quiet(); shelf(); } }, '✕'),
        h('b', null, c.title), h('span', null, label || 'Issue #' + c.no)), body, h('footer', { class: 'cx-foot' }, foot)));
    return body;
  }

  function open(c, from) {
    const rec = record(c);
    if (from === 'start') Object.assign(rec, { at: 0, end: undefined, full: true });
    if (from === 'choice') Object.assign(rec, { at: c.pages.length, end: undefined, full: false });
    WF.save();
    step(c);
  }
  function step(c) {
    const rec = record(c), list = steps(c, rec.end), at = list[rec.at] || list[0];
    if (at.done) return finish(c);
    const next = () => { rec.at++; WF.save(); step(c); };
    if (at.choice) return choose(c);
    if (at.ask) return ask(c, at, next);
    const pages = list.filter((s) => s.panels), n = pages.indexOf(at) + 1;
    page(c, at, next, 'Page ' + n + ' of ' + (c.pages.filter((p) => p.panels).length + 2));
  }
  // again = looking back from a question: everything is out at once
  function page(c, at, next, label, again) {
    const rec = record(c), t0 = Date.now(), cards = at.panels.map((p) => panel(c, p));
    let shown = again ? cards.length : 1, ready = false;
    const go = btn('', () => {
      if (!ready) return;
      WF.beep('pop');
      if (shown < cards.length) { cards[shown++].classList.remove('hidden'); return draw(); }
      if (!again) {
        const secs = (Date.now() - t0) / 1000, words = wordsIn(at);
        rec.secs = Math.round(rec.secs + Math.min(secs, 120));
        if (words / secs * 60 > 300) rec.quick++;
      }
      next();
    });
    const hear = btn('🔊 Hear it', () => readPage(c, at, grid), 'btn secondary');
    const draw = () => {
      const all = shown === cards.length;
      go.textContent = again ? 'Back to the question' : all ? 'Turn the page ▶' : 'Next ▶';
      hear.hidden = !all;
      ready = false; setTimeout(() => { ready = true; }, 450); // a double tap never skips a panel
    };
    cards.forEach((card, i) => card.classList.toggle('hidden', i >= shown));
    const grid = frame(c, 'cx-page', h('div', { class: 'cx-grid' + (cards.length === 1 ? ' one' : '') }, cards), [hear, go], label);
    draw();
  }

  function ask(c, at, next, left) {
    const rec = record(c), first = !rec.reads, out = left || new Set(), right = at.a[0];
    const note = h('div', { class: 'cx-note', 'aria-live': 'polite' });
    const foot = h('div', { class: 'cx-foot-row' });
    const look = () => page(c, c.pages.find((p) => p.id === at.back), () => ask(c, at, next, out), 'Look back', true);
    const lookBtn = btn('👀 Look back', () => { WF.beep('pop'); look(); }, 'btn secondary');
    foot.append(lookBtn);
    let locked = false;
    const pick = (el, a) => {
      if (locked || out.has(a)) return;
      locked = true;
      const log = first ? (rec.ans[at.ask] ||= { wrong: 0, pick: [] }) : null;
      if (log?.done) el.classList.add('seen');
      if (a === right) {
        el.classList.add('right'); WF.beep('good');
        if (log) log.done = true;
        WF.save();
        note.replaceChildren(h('b', null, out.size ? 'You found it!' : 'Right!'));
        foot.replaceChildren(btn('Keep reading ▶', () => { WF.beep('pop'); next(); }));
        return;
      }
      out.add(a); el.classList.add('dim'); WF.beep('bad');
      if (log && !log.done) { log.wrong++; log.pick = log.pick.concat(a).slice(0, 4); }
      WF.save();
      // Read what happened, then go back to the page: no quick second guess
      note.replaceChildren(h('p', null, text(c, at.wrong[at.a.indexOf(a)])));
      lookBtn.className = 'btn'; lookBtn.textContent = '👀 Look back for the clue';
    };
    const options = at.map ? mapOf(c, at, out, pick)
      : h('div', { class: 'cx-options' }, shuffle(at.a).map((a) => { const b = h('button', { class: 'cx-option' + (out.has(a) ? ' dim' : '') }, a); b.onclick = () => pick(b, a); return b; }));
    frame(c, 'cx-ask' + (at.map ? ' has-map' : ''), h('div', { class: 'cx-board' }, h('h2', null, text(c, at.q)), options, note), foot, 'Your turn!');
  }
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  function mapOf(c, at, out, pick) {
    const ready = c.ready.includes(at.map);
    return h('div', { class: 'cx-map' + (ready ? '' : ' mock'), style: ready ? `background-image:url(comics/${c.no}/${at.map}.webp)` : '' },
      Object.entries(at.spots).map(([id, [icon, x, y]]) => {
        const b = h('button', { class: 'cx-spot' + (out.has(id) ? ' dim' : ''), 'aria-label': id, style: `left:${x}%;top:${y}%` }, ready ? '' : icon);
        b.onclick = () => pick(b, id);
        return b;
      }));
  }

  function choose(c) {
    const rec = record(c);
    let locked = false;
    frame(c, 'cx-ask', h('div', { class: 'cx-board' }, h('h2', null, text(c, c.choice.q)),
      h('div', { class: 'cx-options' }, Object.keys(c.ends).map((end) => h('button', { class: 'cx-option pick', onclick: () => {
        if (locked) return;
        locked = true; WF.beep('good');
        rec.end = end; rec.at = c.pages.length + 1; WF.save(); step(c);
      } }, c.choice[end], rec.ends.includes(end) ? h('small', null, '✓ You have seen this one') : '')))), [], 'No wrong answer');
  }

  function finish(c) {
    const rec = record(c), isNew = !rec.ends.includes(rec.end), firstRead = !rec.reads;
    const qs = asks(c), right = qs.filter((q) => rec.ans[q.ask]?.done && !rec.ans[q.ask].wrong).length;
    const gain = firstRead ? PAY.first + right * PAY.right : isNew ? PAY.ending : rec.full ? PAY.again : 0;
    const counts = firstRead || rec.full, end = c.ends[rec.end];
    if (isNew) rec.ends.push(rec.end);
    if (counts) rec.reads++;
    Object.assign(rec, { at: 0, end: undefined, full: undefined });
    if (gain) WF.earn(gain); else WF.save();
    const left = Object.keys(c.ends).length - rec.ends.length;
    frame(c, 'cx-end', h('div', { class: 'cx-board' }, cover(c),
      h('div', { class: 'cx-end-copy' }, h('h2', null, 'The End!'), h('p', null, 'You found: ' + end.name),
        h('p', { class: 'cx-ends' }, 'Endings: ' + rec.ends.length + ' of ' + Object.keys(c.ends).length),
        gain ? h('p', { class: 'cx-gain' }, '+' + gain + ' blocks') : '', h('p', { class: 'cx-next' }, c.next))),
    [left ? btn('See the other ending', () => open(c, 'choice')) : '', btn('Comics', shelf, 'btn secondary')], 'Issue #' + c.no);
    WF.beep('win');
    if (counts) setTimeout(() => { WF.track('speedRead'); X.pathStep?.('story'); }, 0);
  }

  function cover(c) {
    return h('div', { class: 'cx-cover' + (c.ready.includes('cover') ? '' : ' mock'), style: c.ready.includes('cover') ? `background-image:url(comics/${c.no}/cover.webp)` : '' },
      c.ready.includes('cover') ? '' : h('i', { class: 'cx-villain', style: 'left:50%;top:42%;width:112%' }), h('span', null, '#' + c.no), h('b', null, c.title));
  }
  let exit = null;
  function shelf(from) {
    if (typeof from === 'function') exit = from;
    quiet(); quiet = () => {};
    WF.clear();
    app.appendChild(h('div', { class: 'cx-screen cx-shelf' },
      h('header', { class: 'cx-head' }, h('button', { class: 'cx-home', 'aria-label': 'Back', onclick: () => (exit || WF.showReads)() }, '✕'), h('b', null, 'Hero Chronicles'), h('span', null, 'Comics')),
      h('div', { class: 'cx-board' }, ISSUES.map((c) => {
        const rec = books()[c.id], going = rec && rec.at > 0;
        return h('div', { class: 'cx-issue' }, cover(c), h('div', { class: 'cx-end-copy' },
          h('h2', null, c.title), h('p', null, 'Starring Rivet and ' + c.villain),
          rec?.reads ? h('p', { class: 'cx-ends' }, 'Endings: ' + rec.ends.length + ' of ' + Object.keys(c.ends).length) : '',
          h('div', { class: 'cx-row' }, going ? btn('Keep reading', () => open(c)) : btn(rec?.reads ? 'Read it again' : 'Read it', () => open(c, 'start')),
            going ? btn('Start over', () => open(c, 'start'), 'btn secondary') : rec?.reads ? btn('Pick an ending', () => open(c, 'choice'), 'btn secondary') : '')));
      })), h('footer', { class: 'cx-foot' })));
  }

  // ---- Ways in, parent card, backup check ----
  X.comicsButton = () => WF.state.settings.comics ? () => shelf(WF.showReads) : null;
  const before = X.parentCards;
  X.parentCards = () => [...(before?.() || []), h('div', { class: 'card', id: 'comics-card' }, h('h3', null, 'Comics'),
    h('p', null, 'Issue #1 has two endings. Open the preview here or turn on Show Comics in Stories. The preview saves progress and awards blocks too.'),
    h('div', { class: 'row', style: 'justify-content:flex-start' }, btn('Open the preview', () => shelf(WF.showParent), 'btn small')),
    h('label', { class: 'toggle' }, h('span', null, 'Show Comics in Stories'),
      h('input', { type: 'checkbox', checked: WF.state.settings.comics ? 'checked' : false, onchange: (e) => { WF.state.settings.comics = e.target.checked; WF.save(); } })),
    ISSUES.filter((c) => books()[c.id]?.reads || Object.keys(books()[c.id]?.ans || {}).length).map((c) => {
      const r = books()[c.id], qs = asks(c), done = qs.filter((q) => r.ans[q.ask]?.done), taps = Object.entries(r.taps || {}).sort((a, b) => b[1] - a[1]).slice(0, 12);
      return h('div', null, h('p', null, h('b', null, c.title + ': '), `read ${r.reads} ${r.reads === 1 ? 'time' : 'times'}, about ${Math.max(1, Math.round(r.secs / 60))} min of reading, ${r.ends.length} of ${Object.keys(c.ends).length} endings`),
        h('p', null, `Questions right first time: ${done.filter((q) => !r.ans[q.ask].wrong).length} of ${done.length}`),
        done.filter((q) => r.ans[q.ask].wrong).map((q) => h('p', null, q.q + ' First picked: ' + r.ans[q.ask].pick.join(', '))),
        r.quick ? h('p', null, `${r.quick} ${r.quick === 1 ? 'page was' : 'pages were'} turned too fast to have been read.`) : '',
        taps.length ? h('p', null, h('b', null, 'Words he tapped to hear: '), taps.map(([w, n]) => w + (n > 1 ? ' ×' + n : '')).join(' · ')) : '');
    }))];
  window.Comics = { issues: ISSUES, shelf, open, panel, steps };
})();
