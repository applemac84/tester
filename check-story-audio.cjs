// Run with Node. Verify the exact set of studio tracks and one start time per word.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global.self = {};
require('./docs/words.js');
require('./docs/stories2.js');
// stories3.js (Chapter 4-6 Speed Reads) once index.html loads it, or with STAGED_STORIES=1
if (process.env.STAGED_STORIES || fs.readFileSync(path.join(__dirname, 'docs/index.html'), 'utf8').includes('src="stories3.js"')) {
  require('./docs/stories3.js');
  require('./docs/audio/manifest.js');
  require('./docs/audio/story-timings.js');
  require('./docs/audio/stories3-audio.js');
}
require('./docs/audio/manifest.js');
require('./docs/audio/story-timings.js');

const { GAME_DATA, AUDIO_FILES, STORY_TIMINGS } = window;
const ids = new Set();
let count = 0;
for (const { id, text } of GAME_DATA.stories) {
  assert(!ids.has(id), 'Duplicate story ID ' + id);
  ids.add(id);
  const file = 'audio/story/' + id + '.mp3';
  assert.deepEqual(AUDIO_FILES['story.' + id], [file], id);
  const cues = STORY_TIMINGS[file];
  assert.equal(cues?.length, text.trim().split(/\s+/).length, 'Word count for ' + id);
  const audio = fs.readFileSync(path.join(__dirname, 'docs', file));
  // MPEG-2 Layer III, 24 kHz at 112 kbps. One frame is 336 bytes and lasts 24 ms.
  assert.equal(audio.length % 336, 0, file);
  for (let i = 0; i < audio.length; i += 336) {
    assert.equal(audio.readUIntBE(i, 3), 0xfff3b4, file + ' at ' + i);
  }
  const duration = audio.length / 336 * 24;
  cues.forEach((ms, i) => {
    assert(Number.isInteger(ms) && ms > (cues[i - 1] ?? -1) && ms < duration, id + ' word ' + (i + 1));
  });
  count += cues.length;
}
assert.equal(Object.keys(STORY_TIMINGS).length, ids.size);
assert.equal(Object.keys(AUDIO_FILES).filter(k => k.startsWith('story.')).length, ids.size);
console.log(ids.size, 'Speed Reads and', count, 'word cues verified');
