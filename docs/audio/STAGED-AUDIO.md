# Audio for Chapters 4–6

Michael (Kokoro `am_michael`) recordings for Chapters 4–6 are in the repo.
**Chapter 4 (Crystal Depths) is switched on** in v42, together with Codex's
Chapter 4 launch. Chapters 5 and 6 are staged: nothing loads them yet. Each chapter's audio is registered by one
file, `audio/chapterN-audio.js`, which adds to the same three tables the live
game already uses:

| Table | What it adds |
|---|---|
| `WORD_PACKS` | word packs `audio/word/pack-chN-NN-v1.bin` (same 64 kbps format as the live packs) |
| `SENTENCES` | fill-in-the-blank sentences with word-start timings (`audio/sentence/<level>-<n>.mp3`) |
| `AUDIO_FILES` | boss intros (`boss.<levelId>`) and sound hints (`sound.<levelId>.<pattern>`) |

## Switching a chapter on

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
