const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
// Chapters 4-6 load from index.html once they are switched on. STAGED_CHAPTERS=4,5,6
// also loads drafts (and their staged audio) to check them before they go live.
const chapterScripts = (() => {
  const html = require('node:fs').readFileSync(__dirname + '/docs/index.html', 'utf8');
  const live = [...html.matchAll(/<script src="((?:audio\/)?chapter\d+(?:-audio)?\.js)"/g)].map(m => m[1]);
  const staged = (process.env.STAGED_CHAPTERS || '').split(',').filter(Boolean)
    .flatMap(n => ['chapter' + n + '.js', 'audio/chapter' + n + '-audio.js']);
  return [...new Set([...live, ...staged])];
})();
const loadChapters = (kind) => chapterScripts
  .filter(f => kind === 'audio' ? f.startsWith('audio/') : !f.startsWith('audio/'))
  .forEach(f => require('./docs/' + f));
global.window = global.self = {};
require('./docs/words.js');
loadChapters('levels');
require('./docs/audio/sentences.js');
loadChapters('audio');

const sentences = new Set();
const files = new Set();
let words = 0;
for (const level of window.GAME_DATA.levels) {
  for (const { text, options } of level.signals) {
    assert.equal(text.split('___').length, 2, text);
    const line = text.replace('___', options[0]);
    const [file, starts] = self.SENTENCES[line] || [];
    assert(file, 'Missing sentence: ' + line);
    assert.equal(starts.length, line.split(/\s+/).length, line);
    assert(starts.every((ms, i) => Number.isInteger(ms) && ms >= 0 && (!i || ms > starts[i - 1])), line);
    const bytes = fs.readFileSync(path.join(__dirname, 'docs', file));
    // 80 kbps CBR, 24 kHz, mono MP3. Ten bytes per millisecond.
    assert.equal(bytes.length % 240, 0, file);
    assert(starts.at(-1) < bytes.length / 10, file);
    sentences.add(line);
    files.add(file);
    words += starts.length;
  }
}
assert.deepEqual(sentences, new Set(Object.keys(self.SENTENCES)));
assert.equal(files.size, sentences.size);
console.log(files.size, 'sentence recordings and', words, 'word cues verified');
