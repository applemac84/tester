// Run with Node. No dependencies or network access required.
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
global.window = {};
require('./docs/words.js');
loadChapters('levels');
require('./docs/variety.js');
require('./docs/audio/word-index.js');
require('./docs/audio/word-extras.js');
require('./docs/silly.js');
for (const f of ['stories2', 'stories3', 'facts', 'blocks', 'sillystories', 'passages', 'everyday', 'review']) require('./docs/' + f + '.js');
loadChapters('audio');

const expected = new Set();
for (const level of window.GAME_DATA.levels) {
  for (const word of [...level.forge, ...(level.chain || []), ...(level.chains || []).flat(), ...level.creatures]) {
    expected.add(word.replace(/[-|]/g, '').toLowerCase());
  }
  // Hint step 2 for long words says the parts: "end... less" (word-extras.js)
  for (const word of [...level.forge, ...(level.chain || []), ...(level.chains || []).flat(), ...level.creatures]) {
    if (word.includes('|')) expected.add(word.split('|').map(p => p.replace(/-/g, '')).join('... ').toLowerCase());
  }
  for (const signal of level.signals) {
    for (const word of signal.options) expected.add(word.toLowerCase());
    for (const word of signal.text.toLowerCase().match(/[a-z']+/g)) expected.add(word);
  }
}

// Silly or Sensible: any word can be tapped to hear it
for (const { t } of window.SILLY) for (const word of t.toLowerCase().match(/[a-z']+/g)) expected.add(word);

// Short passages: any word in the passage or its question can be tapped
for (const { t, q } of Object.values(window.PASSAGES).flat()) for (const word of (t + ' ' + q).toLowerCase().match(/[a-z']+/g)) expected.add(word);

// Everyday words, and words a grown-up is likely to add (everyday.js)
for (const word of [...window.Everyday.bank.map(w => w.replace(/[-|]/g, '')), ...window.Everyday.voice]) expected.add(word);

// Story words can come back for review (review.js), so each needs a recording
for (const word of window.WordReview.storyWords(window.GAME_DATA)) expected.add(word);

const found = new Set();
for (const pack of window.WORD_PACKS) {
  const bytes = fs.readFileSync(path.join(__dirname, 'docs', pack.file));
  assert.equal(bytes.length, pack.bytes, pack.file);
  let offset = 0;
  for (const [word, size] of pack.words) {
    assert(!found.has(word), 'Duplicate word: ' + word);
    found.add(word);
    // MPEG-2 Layer III at 24 kHz and 64 kbps uses 192-byte frames.
    assert(size > 0 && size % 192 === 0, word);
    for (let i = offset; i < offset + size; i += 192) {
      assert.equal(bytes.readUIntBE(i, 3), 0xfff384, word + ' at ' + i);
    }
    offset += size;
  }
  assert.equal(offset, pack.bytes, pack.file);
}
const missing = [...expected].filter(word => !found.has(word));
assert.equal(missing.length, 0, 'Missing Michael recordings: ' + missing.join(', '));
assert.deepEqual(found, expected);
console.log(found.size, 'words verified in', window.WORD_PACKS.length, 'packs');
