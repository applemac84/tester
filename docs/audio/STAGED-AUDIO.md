# Audio for Chapters 4–6

Michael (Kokoro `am_michael`) recordings for Chapters 4–6. All three are
switched on: Chapter 4 in v42, Chapters 5 and 6 in v43. Each chapter's audio is registered by one
file, `audio/chapterN-audio.js`, which adds to the same three tables the live
game already uses:

| Table | What it adds |
|---|---|
| `WORD_PACKS` | word packs `audio/word/pack-chN-NN-v1.bin` (same 64 kbps format as the live packs) |
| `SENTENCES` | fill-in-the-blank sentences with word-start timings (`audio/sentence/<level>-<n>.mp3`) |
| `AUDIO_FILES` | boss intros (`boss.<levelId>`) and sound hints (`sound.<levelId>.<pattern>`) |

## Adding a future chapter (7 and up) the same way

Do this in the same update that adds the chapter's map, theme and boss art.
Chapters go live in order (4, then 5, then 6): a word shared by two chapters
is only recorded in the earlier chapter's pack.

1. `index.html`
   - add `<script src="chapterN.js"></script>` after `words.js` (before `variety.js`);
   - add `<script src="audio/chapterN-audio.js"></script>` right after `audio/word-index.js`
     (it must load before `word-audio.js`).
2. `sw.js`
   - add `'audio/chapterN-audio.js'` to the `importScripts(...)` line, so its
     boss intros, sound hints and sentences are cached for offline play;
   - add `chapterN.js` and `audio/chapterN-audio.js` to the cached file list;
   - bump `VERSION`.
3. Run `node check-word-audio.cjs` and `node check-sentence-audio.cjs`. Both
   read the chapter scripts from `index.html`, so they now cover the new chapter.

To check drafts before they go live: `STAGED_CHAPTERS=4,5,6 node check-word-audio.cjs`
(and the same for `check-sentence-audio.cjs`).

## Notes

- Word lists match the drafts as they are now. If a chapter's words or
  sentences change, re-record the changed ones; the checkers list anything missing.
- Sound hints read the letters out by name ("o u says ow") and the sound
  itself by its phonemes, so Michael doesn't guess at spellings like "ou".
  A parent recording of `sound.<pattern>` on the Voices & sounds screen still wins.
- Boss intros use a different Kokoro voice per boss, without sound effects.
  Codex may want to redo them in the same style as the live boss intros.
- Sentence timings come from the recording's pauses plus each word's spoken
  length. Against Codex's real timings for 12 live sentences, the median error
  was about 90 ms.

## Speed Reads for Chapters 4–6 (staged)

`stories3.js` has eight new stories (100–106 words, using the Chapter 4–6
skills), and `audio/stories3-audio.js` has Michael's narration with a start
time for every word. They are not loaded yet, because `reading/worlds.js` shows
exactly three worlds of eight stories. To switch them on:

1. `reading/worlds.js`: add a fourth world, with the ids in this order:
   `skysail, unlucky, picture, dolphin, stormtrack, mixup, raptor, machine`,
   plus its artwork (background, covers, cup and prize).
2. `index.html`: add `<script src="stories3.js"></script>` after `stories2.js`,
   and `<script src="audio/stories3-audio.js"></script>` after `audio/story-timings.js`.
3. `sw.js`: add both files to the cached list and `'audio/stories3-audio.js'` to
   the `importScripts(...)` line (so the narration is cached offline); bump `VERSION`.
4. `node check-story-audio.cjs` then covers all 32 stories
   (`STAGED_STORIES=1` checks them before they go live).

Each story unlocks with the level after the skills it uses (`minLevel`), from
Rewind Rapids (level 26) to Titan Peak (level 47).

## Word-part hints and Silly or Sensible words (live in v46)

`audio/word-extras.js` adds 7 packs: the 63 Silly or Sensible words that had no
recording, and hint step 2 for 493 long words ("end... less"). Each part is
cut from the way Michael says the whole word, so "py" in puppy says "pee", not
"pie". `check-word-audio.cjs` expects both sets.
