// Giant boss voices (giant.js)
(() => {
  const g = typeof self !== 'undefined' ? self : window;
  Object.assign(g.AUDIO_FILES ||= {}, {
    "giant.sky": ["audio/giant/sky.mp3"],
    "giant.space": ["audio/giant/space.mp3"],
    "giant.rail": ["audio/giant/rail.mp3"],
    "giant.depths": ["audio/giant/depths.mp3"],
    "giant.neon": ["audio/giant/neon.mp3"],
    "giant.wilds": ["audio/giant/wilds.mp3"],
    "giant.phase1": ["audio/giant/phase1.mp3"],
    "giant.phase2": ["audio/giant/phase2.mp3"],
    "giant.phase3": ["audio/giant/phase3.mp3"],
    "giant.repair": ["audio/giant/repair.mp3"],
    "giant.win": ["audio/giant/win.mp3"],
  });
})();
