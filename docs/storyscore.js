/*
  STORY SCORES: what a timed read pays, which speeds need a grown-up to confirm, and
  taking out a read that was not his. Used by playRead and the parent screen (game.js)
  and the teacher report. Stars live in reading/worlds.js.
  record.first: words a minute the first time he read the story (new text, not practised).
  record.kept:  stars he keeps after a read is removed.
*/
(() => {
  const PAY = [10, 15, 20], AGAIN = 4, BEST = 6;
  const count = (rec) => Math.max(rec?.readCount || 0, rec?.runs?.length || 0);
  const whole = (rec) => count(rec) <= (rec?.runs?.length || 0); // no read has rolled off the list

  // The first three reads of a story pay most; the third also earns a Silver Chest.
  const pay = (n) => ({ blocks: PAY[n - 1] || AGAIN, silver: n === 3 });
  const first = (rec) => rec?.first ?? (rec?.runs?.length && whole(rec) ? rec.runs[rec.runs.length - 1].wpm : null);
  // Faster than he has ever read by half again, and fast for anyone his age
  const odd = (rec, wpm) => wpm >= 160 && (!rec?.best || wpm > rec.best * 1.5);

  function remove(rec, t, length) {
    const i = rec.runs.findIndex((r) => r.t === t);
    if (i < 0) return false;
    const W = window.ReadWorlds, all = whole(rec), was = W?.progress(rec, length), n = count(rec);
    const [gone] = rec.runs.splice(i, 1);
    if (was) rec.kept = was.stars;
    rec.readCount = n - 1;
    if (all) {
      rec.first = rec.runs.length ? rec.runs[rec.runs.length - 1].wpm : undefined;
      rec.accurateBest = W ? W.progress({ runs: rec.runs }, length).improved : false;
    }
    if (gone.wpm >= rec.best) {
      rec.best = 0; // the same rule as a live score: the first counts, then only with 95% right
      for (const r of rec.runs.slice().reverse()) if (!rec.best || (r.wpm > rec.best && r.miss * 20 <= length)) rec.best = r.wpm;
    }
    return true;
  }
  window.StoryScore = { pay, first, odd, remove, count, best: BEST };
})();
