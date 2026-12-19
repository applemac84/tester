const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global.self = {};
require('./docs/words.js');
require('./docs/audio/sentences.js');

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
