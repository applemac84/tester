# Word Forge

A small phonics game for iPad. A robot builds a bridge one block at a time; each block is earned by reading or building a word.

## Adventure

Tap Adventure to visit Sky Islands (1–8), Star Quest (9–15), Wild Rail Run (16–23), Crystal Depths (24–31), Neon Overdrive (32–39) or The Forgotten Wilds (40–47). Swipe sideways or use the arrows to explore. Choose a stop and tap Play. The Chapters menu shows progress, prizes, blocks and shortcuts to the Vault and house.

The maps use the original save, level IDs and boss battles. Finishing a reading level opens the next stop even if you want to fight the boss later. Resume returns to a saved fight with its existing health and powers. Each defeated boss earns one map crown. Collect every crown in a chapter for a trophy on its chapter card and a skin, pet and aura in the Vault. Earlier wins count automatically. The original level list is available automatically if the map cannot load.

## What's in a level (about 10 minutes)

The six settings are a sky bridge, a spaceship console, a forge workbench, an underwater reef, a neon racetrack and a dinosaur jungle. The controls stay in the same places across chapters. The chapter art works offline once the update finishes. The game uses the same saved progress and equipment when you enter through Play or Adventure.

Each run starts with building a word. The other activities come in a different order between runs, with the steps of a word chain kept together.

1. **Build the word** (4 with a chain, 6 without): hear a word and build it from letter blocks. After the first level, one word is review from an earlier level.
2. **Read it out loud** (3): *with a grown-up*, the grown-up listens and taps ✓ or Try again. *Solo*, the player records themselves, hears it back, then hears the right reading. (Speech-to-text checking is available as an experiment on the parent screen, off by default.)
3. **Word chain** (when available): change one block to turn one word into the next (cake → make → made → fade).
4. **Creature names** (2): made-up words, checked the same way as reading out loud.
5. **Fix the signal** (2): choose the word that makes a sentence make sense.
6. **Boss fight** starts with 60 seconds and 3 tries. The boss heals 1.2 HP per second. Rematches and resumed fights start at the lowest health reached. Healing halves after two losses. Tap Home to pause and use Resume on the home screen to return with a fresh clock.

## Boss comebacks

Each loss adds one kind of help, so the pressure never goes all at once (v70). Limits are the constants above `availablePowers` in `game.js`.

| Attempt | What is new |
|---|---|
| 1 | Full healing, 3 mistakes, the clock |
| 2 | Starts at the lowest health he reached |
| 3 | Healing at half speed |
| 4 | Power Up is offered |
| 5 and later | No clock (so no healing), no mistake limit, and a Hint button |

Power Up uses three untimed words, starting with tricky ones. Earn a shield (one free mistake), lightning (double damage on the first hit) and a time crystal (+20 seconds). After another retreat you can train again. Extra lightning replaces the shield and time crystal once the limits are gone.

The first comeback win against each boss earns a 🏆 and a Silver Chest alongside the usual rewards. Only uninterrupted first-attempt wins count toward best times.

Switch between *with a grown-up* and *solo* with the button at the top of the home screen.

## Levels

1–3 silent-e (a_e, i_e, o_e/u_e) · 4 ai/ay · 5 ee/ea · 6 oa/ow · 7 igh · 8 kn/wr (silent letters, incl. knight/night) · 9 two-part words (sunset, cupcake, rabbit) · 10 ar/or · 11 er/ir/ur · 12 oo/ew · 13 ou/ow (cloud, cow, howl) · 14 oi/oy · 15 two-part words with vowel teams and r-controlled vowels (rainbow, garden, popcorn) · 16 aw/au (paw, sauce) · 17 air/are/ear (chair, care, bear) · 18 soft c and g (city, gem) · 19 -le (table, candle, jungle) · 20 -ed (jumped, howled, wanted) · 21 -ing (jumping, running) · 22 -ly and -er (quickly, taller) · 23 three-part words (banana, umbrella, butterfly).

24 final y · 25 ue/ui · 26 un-/re- · 27 -ful/-less · 28 -tion · 29 -ture · 30 ph/gh · 31 four-part words.

Each level mixes in review words from earlier levels. In two-part words the second hint says each part separately ("sun… set").

## Blocks and the house

Every task earns 1 block, plus 1 more if no hint was used. Beating a boss earns 15; trying earns 3. Blocks are spent in **My House** on about 150 things (walls, roofs, doors, upstairs, a tower, rooms full of stuff, pets, rides, garden, sky). Everything costs about 14,000 blocks in total, so there is always something to save for. Tuning lives in `words.js` (`boss` and `rewards`) and the catalog is in `house.js`.

**My House** opens Block Fortress with your existing blocks and purchases. Tap Build to shop or display a favourite. Tap View in 3D to explore a collection. If the device cannot display the 3D house, the simpler house uses the same save. The standalone preview uses demo blocks and has separate progress.

The parent screen can also add bonus blocks, e.g. for reading a real book.

Every word has a hint ladder: tap once to split it into chunks with the pattern highlighted, twice to hear the pattern sound, three times to hear the whole word.

## Put it on the iPad

1. On GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**. Choose the branch and the `/docs` folder, then **Save**. After a minute or two the page shows the web address.
2. On the iPad, open that address in **Safari**, tap **Share → Add to Home Screen**.
3. Open it once from the Home Screen while online so it saves itself for offline use.
4. Optional: **Settings → Accessibility → Guided Access** keeps the game on screen during a session.

## Parent screen

Press and **hold the ⚙️ button for 2 seconds** on the home screen. It has:

- **Microphone test**: say words right and wrong on purpose to see how well speech-to-text catches mistakes on this iPad.
- Progress, words that needed hints, and a log of what the iPad heard.
- A switch to turn the speech check off (it falls back to record-and-compare) and one to unlock all levels.
- Automatic cloud backup is optional. Data also has Copy backup, Restore backup, Undo restore and Reset everything.

## Backing up and moving to a new iPad

1. Open the existing game icon on the iPad that has the progress. In the parent screen, choose **Automatic cloud backup → Set up or restore**.
2. Enter the approved parent email and a separate game password of at least ten characters. Choose **Create parent account** once. Open the Firebase verification email and tap **I verified my email** in the game. Existing users can sign in.
3. Tap **Turn on automatic backups**. Check the levels, blocks and purchases shown before confirming. Wait for **Last cloud backup** with a date and time. Use **Back up now** before retiring a device.
4. On a new device, sign in first and choose the dated snapshot under **View cloud copies**. Tap **Review and restore** and check the preview. Only turn on automatic backups there after restoring. Use one device at a time.

Local play works offline. The game groups changes for about eight seconds and retries while open after reconnecting. It retains the ten most recent snapshots plus daily recovery points for about a month. A competing device pauses uploads instead of overwriting a newer backup. Restoring or resetting also pauses uploads. Re-enable them after checking the save. If backups that were on stop for any reason except signing out, a yellow dot stays on the ⚙️ and the backup card says when and why, until they are turned on again. There is no automatic download over local progress.

For an independent copy, use **Data → Copy backup** and paste into a private note. **Restore backup** checks the pasted save, asks for confirmation and keeps one previous save for **Undo restore** on the same device. Clearing website data erases all local saves and undo copies.

## Changing the words

Edit `words.js`. Instructions are at the top of that file. After any edit, change `VERSION` at the top of `sw.js` (e.g. `v1` → `v2`) so the iPad picks up the new version.

## Recording your own pattern sounds (optional)

The iPad voice says whole words well but single sounds poorly. Record short clips (for example "a-e says /ā/") and save them in `audio/` with the names used in `words.js` (`a_e.m4a`, `i_e.m4a`, `o_e.m4a`, `igh.m4a`). Missing clips fall back to the iPad voice.

## Privacy

No account is needed to play. If a parent opts in, Firebase Authentication manages the parent sign-in and Cloud Firestore stores progress, rewards, reading results, game settings and secret codes. Only the verified parent email is allowed by the database rules. The automatic copy omits the player name, microphone tests, speech transcripts and device voice selection. Audio recordings stay local. Manual copies include the entire game save, so keep them private. Speech-to-text uses Apple's speech recognition, which may send audio to Apple and usually needs internet. Record-and-compare audio stays on the iPad and is not saved.

## Speed Reads (timed read-aloud)

Tap **⏱ Speed Reads** on the home screen. The 16 short stories and 8 longer stories unlock as you progress through the levels.

1. He reads the story aloud and taps **Done!** (the timer runs while he reads; **Hear it first** plays Michael’s AI narration with word highlighting. **Stop**, **Go!** and Back end playback. Parent recordings and device voice fallbacks play without highlighting).
2. A grown-up taps any words he missed.
3. The score is words correct per minute. He reads each story up to 3 times and tries to beat his best. Blocks: 4 per read, +6 for a new personal best.

Scores show in the parent screen. Edit the short stories in `words.js` and the longer ones in `stories2.js`. Keep their recordings and word timings in sync. Run `node check-story-audio.cjs` to check coverage and cue counts.

## Fill-in-the-blank sentences

The game picks two of the level’s sentences each time. Tap a word to hear it. After a correct answer, Michael reads the completed sentence and each word lights up in time with the recording. The next task starts after the audio ends. Home stops playback.

## Loot, quests and streaks

- **Chests:** Wood (beat a boss, or beat a Speed Read best), Silver (finish all 3 daily quests), Gold (weekly quests and streak milestones at 3, 7, 14, 21, 30… days). Tap the chest 3 times to open it. Each holds a random robot skin, pet or shiny boss card (Common, Rare, Epic or Legendary) plus some blocks. Repeats turn into extra blocks.
- **Collection:** 🎁 Loot on the home screen. Tap a skin or pet to use it; the pet follows Rivet around. Beating a boss for the first time adds its card.
- **Quests:** 📜 Quests has a free daily gift chest, 3 daily quests (+5 blocks each) and 3 weekly quests (a Gold Chest each). They change every day / every Monday.
- **Streak:** 🔥 counts days in a row he does at least one task.
- **Parent screen:** you can give a chest as a reward for reading away from the iPad.

## Voices and sounds

Michael reads 1,804 vocabulary words, including creature names and words tapped in sentences. Open the game online and leave it open until **Parent screen → Michael’s word recordings** says **Ready offline**. You can play during the download. If the download stalls, reconnect and tap **Retry download**. Saved groups are reused. The game caches 205 completed sentences and all 24 Speed Reads separately from the word packs. The iPad voice covers missing recordings without highlighting.

Parent screen → **🎙 Voices & sounds**:
- **Reading voice:** pick any English voice on the iPad and tap ▶ Test. Download a better one first in Settings → Accessibility → Read & Speak (Spoken Content) → Voices → English (choose one marked Premium or Enhanced). "Automatic" prefers Premium/Enhanced voices when the iPad lists them.
- **Record your own:** phonics sounds (played on the 2nd hint), announcer lines, boss intros and Speed Read stories. Recordings stay on the iPad (not in backups).

Every sound plays, in order: your recording → a studio file → the iPad voice. To add studio files (for example made on the ElevenLabs website), see `docs/audio/VOICE-PACK.md` for the exact lines and file names, put the files under `docs/audio/`, list them in `docs/audio/manifest.js`, and bump `VERSION` in `sw.js`. Studio files are saved on the iPad for offline play.

## Secret codes, Silly or Sensible, streak shields, session bonus

These live in `extras.js`, `extras.css` and `silly.js` (separate from `game.js`).

- **Secret codes:** parent screen → 🔑 Secret codes. Type a code (or 🎲 Make one from words he has practised), pick a reward (chest or blocks), and hide it somewhere he has to read it: a note, a book, a lunchbox. He types it in **Quests → Secret code**. Single use; capitals, spaces and punctuation don't matter; a near miss gets a "so close" hint, never a penalty.
- **Silly or Sensible:** Adventure → 🤪. Eight sentences per round, half silly, half sensible (including tricky-but-true ones). Sometimes he taps the word that makes it silly for a bonus. Sentences are not read aloud automatically; tapping a word says it. Edit sentences in `silly.js`.
- **Streak shields:** one is added each week he plays (up to 2). A shield covers a missed day automatically; a longer break just starts a new streak with a "welcome back".
- **Reading-session bonus:** parent screen → ⏱. After 15 minutes (adjustable, or off) of active reading in a day, a Silver Chest appears at the next natural break with "take a break or keep going". Only time on reading screens with recent taps counts. Once a day.

## Word Dash

Adventure → ⚡ Word Dash (`dash.js`, `dash.css`). 90 seconds to build as many words as possible from levels he has finished. No losing: a wrong block wiggles and resets the combo; if he's stuck for 6 seconds the next block glows. Combos: 3 clean words in a row = 2 points a word, 6 = 3 points. Up to 20 blocks a round (+5 for a new best). Each word counts toward "build" and "no hints" quests.

## Speed Reads

Sky Library, Ghost Grand Prix and Dragon Quest each have eight illustrated stories. Tap the star counter to see progress, charts, cups and badges. Finish all eight stories in a world to earn its cup and badge.

- Earn one star for a timed read and a second for three reads on any days. The third requires three reads and a new personal best with at least 95% of words correct. The first score sets the baseline.
- Adventure unlocks still work. Every two story stars can open another story early. Stars stay with the reader and are separate from Vault rewards.
- **Hear it first** highlights the words as Michael reads. During a timed read the words stay still. On repeat reads the ghost above the passage follows the previous time. The grown-up marks missed words before scoring. Scores over 250 correct words per minute are discarded.
- Existing scores count toward stars. Older saves retain up to 20 scores per story. From v38, each new valid read updates the count and records whether the reader has beaten a previous best with the required accuracy, even as older scores leave the chart.

Run `node gameplay/worlds-test.cjs` for star and unlock rules. With Playwright Core and Edge available, run `node gameplay/worlds-upgrade.cjs` for the v37 upgrade and tablet layouts, and `node gameplay/story-playback.cjs` for offline narration.

## Teacher report

Parent screen → 📄 Teacher report (`report.js`, `report.css`). Reading speed over time, accuracy, practice minutes per day (last 14 days), levels, words that needed help, and game scores. The report is built on the iPad. **Print / Save as PDF** gives about two pages.

## Word Dash quests

Daily: "Play a round of Word Dash", "Score 15+ points in one Word Dash". Weekly: "Play Word Dash 4–5 times".

## Variety between runs

- `variety.js` adds about 8 words, up to 2 word chains and 2–3 creature names per level. Levels now have 16–20 words.
- Each run of a level: words, chain, creatures and sentences used last time go to the back of the queue (kept in the save under `recent`); one word he has needed 2+ hints on comes back; the review word comes from any earlier level (nearer levels more likely); the task order is mixed, always starting with a word to build and keeping chain steps together.
- Michael covers all six chapters, including alternate chains and creature names. The iPad voice covers words without a recording.

## Chapter 4 · Crystal Depths

Finish Triple Tower to open Sky Sail. Take the submarine through the Sunken Sky Kingdom to Colossus Keep. Earn all eight crowns to collect the chapter trophy, Ocean skin, Moon Jelly pet and Tidal Wave aura. Existing copies are preserved. Each boss has a normal, Shiny and Mythic card.

## Chapter 5 · Neon Overdrive

Finish Colossus Keep to race from Thunder Track to Mirror Mile. Eight crowns earn the Circuit skin, Drone pet and Glow Bugs aura. Levels 32–39 cover short e spelled ea, silent b/l/t, ou pronounced u or oo, dis-/mis-, -ment/-ness, -sion, -able/-ible and sound-alike words. Short clues help distinguish spellings like hear and here in Mirror Mile and later reviews.

## Chapter 6 · The Forgotten Wilds

Finish Mirror Mile to drive from Raptor Ridge to Titan Peak. Eight crowns earn the Fossil skin, T-Rex pet and Lucky Leaves aura. Levels 40–47 cover open syllables, -or/-ar, stacked endings, pre-/sub-/over-, word roots (tele, graph, port, auto), -ous, ough/augh and five-part words.

## Michael audio for Chapters 4–6 and the sound hints

- Every level's spelling-pattern hint (hint step 2) now plays a Michael recording,
  `sound.<levelId>.<pattern>` in `audio/sound/`. Letters are read by name and the
  sound by its phonemes ("o u says ow, like in cloud"). A parent recording of
  `sound.<pattern>` on the Voices & sounds screen still wins.
- Chapters 4–6 load in order between `words.js` and `variety.js`. Each
  `audio/chapterN-audio.js` registers words, timed sentences, boss intros
  and sound hints. Keep the order since later chapters reuse earlier packs.
- `check-word-audio.cjs` and `check-sentence-audio.cjs` read the chapter scripts
  from `index.html` and cover all six chapters.

## Tests for the add-ons (`addons/integration.cjs`)

Secret codes, Silly or Sensible, streak shields, the reading-session bonus, Word
Dash, Speed Reads (ghost, still text, too-fast guard, charts), Word Dash quests,
the teacher report, Michael for word-part hints and Silly or Sensible words, and
the session timer finding the reading screens in every chapter. From `addons/`:
`node integration.cjs` (add `BROWSER_CHANNEL=chromium` where Edge is not
installed). Takes about five minutes. Run it, and the three `check-*-audio.cjs`
scripts, before pushing changes to game.js, the reading screens or Speed Reads.

## More Michael audio and Chapter 4-6 Speed Reads (v46)

- Hint step 2 on long words ("end... less") and tapping a word in Silly or
  Sensible now use Michael: `audio/word-extras.js`.
- Eight new Speed Reads for Chapters 4-6 (`stories3.js`, `audio/stories3-audio.js`):
  live since v51 as the fourth story world, Crystal Cove.

## Action breaks (`action.js`, `action.css`, v47)

Halfway through every level, a one-minute action game that is still reading.
The three take turns:

- **Word Run**: three lanes of word signs rush at Rivet. Michael says a word;
  tap a lane to grab it. Decoys look alike (same first letter, similar length).
- **Glitch Grid**: a 5×4 grid. Chomp every word that fits the rule ("with ai",
  or "every REAL word" on long-word levels, where made-up words are the traps),
  dodging two slow glitch-bots that zap Rivet back to the corner.
- **Sky Crossing**: three lanes of drifting platforms. In each lane hop onto the
  word you hear, the real word, or the word with the pattern.

A 4-second "Action break!" card comes before, and a 3-second "Back to reading"
card after. No losing: mistakes only slow the game down, and speed adapts to
him. Up to 15 blocks a round, +5 for a perfect one. The parent screen has an
on/off switch and buttons to try each game.

All three games share one background per chapter, two sprite sheets and
two SVG icons in `action/` (about 1 MB in total). The service worker caches
these for offline play. Words are live text on solid, high-contrast signs.
Run `node addons/action-art.cjs` from the repository root with Playwright
Core and Edge installed to check all 18 combinations in both orientations.

**For future changes** the rules live in `action.js` (word choice,
sound-alike guard, timing, adaptive speed, rewards). Art can wrap or restyle the
elements, but keep these class names, which the tests and the reading-time
counter use: `.act-game`, `.act-field`, `.act-prompt`, `.act-results`,
`.act-card-title`, `.act-sign`, `.act-cells`/`.act-cell`, `.act-chomp`,
`.act-plat`/`.act-plat.next`. `WordForgeExtras.actionSeconds` shortens rounds
for tests. Words move with their sign or platform but never change size or
spin while readable.

Action-game word choice (v50): wrong choices and made-up traps come only from
levels up to the current one (at least the first eight); real-word rounds draw
review words from every earlier level. Glitch Grid updates its tiles in place;
rebuilding them on each bot move lost about 1 tap in 18. `addons/integration.cjs`
takes section names (`node integration.cjs dash,reads`), so parts can run side by side.

## Story questions and the 95% rule (v51)

- `questions.js`: three untimed questions the first time he finishes each story:
  a fact, a "why", and "tap the sentence that proves it". The story stays on
  screen for looking back. 2 blocks per first-try answer, +4 for all three.
  Results are in the teacher report. Michael reads a question on request
  (`audio/questions-audio.js`).
- A new best (and its chest and bonus blocks) needs at least 95% of the words
  right, so rushing never beats reading. The first score only sets the start.
- Canadian spelling throughout: colour, flavour, grey, favourite, pyjamas, marvellous.

## True stories: Fact Finders (v52)

- `facts.js`: eight non-fiction Speed Reads (130-147 words, about grade 3-5), the
  fifth story world. Each opens with three or four "words to know" cards that
  Michael reads on a tap, then the usual timed read and three questions.
- Every fact is sourced in `FACTS.md`.
- Their text is 30px instead of 35px: the largest size that fits all eight on an
  11-inch iPad without scrolling (`gameplay/story-size.cjs` checks this).
- Audio: `audio/facts-audio.js`. Covers: `reading/books4.webp` (simple ones; Codex
  can replace the file). The background is the Forgotten Wilds scene.

## Arcade and today's path (`arcade.js`, `arcade.css`, v53)

- Bottom bar: Adventure, **Stories** (was Speed Reads), **Arcade**, My House. The
  Vault opens from Loot. The map no longer holds mini-game buttons.
- Arcade: Word Dash, Silly or Sensible, Word Run, Glitch Grid, Sky Crossing, with
  best scores. The first five rounds a day earn blocks; after that it's for fun.
  The mid-level action break doesn't count.
- Today's path: PLAY leads to a level, then a story, then an Arcade game. All three,
  in any order, earn one Silver Chest a day. After that PLAY goes to the next level.
- The Comic Book Arcade uses one offline sheet (`comic/panels.webp`) for all five games.
  Bangers is bundled under the SIL Open Font License (`comic/Bangers-LICENSE.txt`).

## Giant bosses (`giant.js`, `giant.css`, v54)

One per chapter (Mega Clank, Mega Storm King, Mega Tripod, Mega Colossus, Mega
Mirrorbot, Mega Hippo), awake once every boss in its chapter is beaten. 900 health
in three rounds: build words, tap the word you hear, fill the gap. No countdown:
the giant charges an attack that a right answer stops; five hearts; three in a row
powers up the next hit. It never heals, leaving saves its health, and each repair
makes it slower. First win: Gold Chest and 50 blocks. Later: a Wood Chest once a day.
Found on the map footer and, while one is waiting, on the home screen.
Art `giant/giants.webp` is enlarged from the chapter bosses. Voices: `audio/giant-audio.js`.

## Block Party (`blocks.js`, v54)

Sixth story world: four true stories about Minecraft (sources in `FACTS.md`) and four
funny ones about kids playing it. Fan-made, unofficial, and no Minecraft artwork.

## Silly Street (`sillystories.js`, v55)

Seventh story world: eight funny stories grown from Silly or Sensible sentences the
player laughed at (the goat in sunglasses, the dancing pet rock...). Short, easy
sentences and lots of talking, for speed and re-reading. Audio: `audio/silly-audio.js`.
Seven worlds: cup counts now show in the trophy window, not on the tabs.

## Words coming back (`review.js`, v58)

Spaced review. A word joins when he uses a hint on it, a grown-up taps **Try again**,
or it is marked missed after a story. It returns the next day, 3 days later, then a
week later. Each clean visit moves it on; help, or two wrong builds, starts it over;
one wrong build repeats that visit the next day; three clean visits and it is learned. `playLevel` mixes up to 3 due words into a level (they replace
other tasks, so a level keeps its length). First visit is a build, later ones reading.

- Saved in `state.review` as `{ word: { step, due, done? } }`, created on the first
  level played. It starts from words with 2 or more old hints, 3 a day.
- Story words with no blocks come back as reading only. Names, made-up words and
  words under 4 letters are left out. `check-word-audio.cjs` expects a recording for
  every word that can come back (packs x10-x15 in `audio/word-extras.js`), so new
  stories need their new words recorded.
- The parent screen (**Words coming back**) and the teacher report list both groups.
- Test: `node addons/integration.cjs review`.

Silly or Sensible has 104 sentences. `silly.seen` holds the last 64 shown, and those
wait until the others have had a turn.

## Adaptive difficulty (`adapt.js`, `passages.js`, v60)

Three quiet tiers for each spelling pattern, judged by sound as well as spelling: *ea* in
*team* and *ea* in *bread* are separate skills (see `SPLIT`).

- **Evidence** is the first try at a word in a level. A hint, a second try or a wrong build
  counts as needing help. Boss fights, stories and mini-games are not evidence.
- **Up:** three rounds of five in a row with at most one miss, at least 6 different words and
  at least 6 answers the game checked itself. If the last 40 tries overall are 95% right, one
  perfect round moves a pattern he is new to up to stretch. **Down:** one round with two or more misses.
- **Stretch:** longer words first, 4 look-alike spare blocks, and one building word becomes a
  short untimed passage with a question. **Extra practice:** easier words, 2 spare blocks, and
  the review slot stays on this pattern.
- **Never changes:** blocks earned, level length, boss rules, and words coming back.
- `SOUNDS_SAME` keeps out spare blocks that would spell a word with the same sound
  (*night* for *knight*), at every tier and in boss fights.
- Saved in `state.adapt`, checked by `parseBackup`, included in cloud backups. The parent
  screen card **Reading challenge** shows the tiers and has the off switch.
- After editing `passages.js`, run `node check-word-audio.cjs`.

## Everyday words (`everyday.js`, v65)

62 common words that break the spelling patterns (something, coming, because). Every level gains three tasks: two builds and one spelled from memory. When more than four words are waiting to be spelled, it is one build and two from memory.

- **Data:** `[blocks, wrong blocks, tip, clue]`. Wrong blocks are what the word sounds like. The clue sentence is for words with a sound-alike (some / sum).
- **Harder words** (v71): `TRICKY` (48 that children write often: said, which, their, thought, enough) and `RARE` (44 less common ones: occasion, necessary, definitely). One of a level's builds is a harder word in about 1 level in 4 at first, rising to 3 in 4 as the bank is built (`stretch`). One in four of those is from `RARE`. After the bank they are all harder words. The lists run from common to less common.
- **Matching levels:** `FITS` lists the words that suit what a level teaches (enough and laugh with gh, making with silent e, listen with silent letters). One of the level's builds is one of those until they have all been built, and the other build can be any word. Leave out words that break the level's rule (said in the ai level).
- **Choosing words:** hand picked. A word belongs here when children write it often and it cannot be spelled by sound. Compare with a frequency list now and then to find gaps.
- **From memory** (`taskMemory` in `game.js`): the word shows with its tip, hides, and is typed on letter keys. It is untimed. A wrong try shows both spellings with the differences marked; after a second one the player copies the word. **Look again** counts as a hint.
- **Progress:** `state.everyday[word] = { b, m, last, as? }`. A word is ready to spell the day after a clean build and again 3 days later. Two clean spellings and it counts as learned; a miss starts it over. With nothing ready, the memory task uses a word built without help earlier in the level.
- **Added words:** `state.custom[word] = { as }`, from the parent screen. They join the review schedule (`review.js`) as a build, then as spelling from memory. The way the player spelled it supplies the wrong blocks.
- **Foods** (`FOODS`, v66): 70 foods, five steps a level. Each food is read, then built, then spelled from memory like the everyday words. A level has two builds and three reads, or two reads and one from memory when a food is ready. `r` counts readings. Hints say the word slowly, not the level's pattern sound.
- Everyday words and foods already used elsewhere in a level are skipped.
- Everyday words are not evidence for adaptive difficulty. `state.settings.everyday = false` turns the extra tasks off.
- A level word that is also in these lists (thought, right, hospital) is spelled from memory on its later review visits.
- Every bank word, and the `VOICE` list of words a grown-up may well add, has a recording. Anything else uses the iPad voice.
- Test: `node addons/integration.cjs everyday`.

## Level badges (`medals.js`, v67)

Finishing a level with two mistakes, one or none earns a badge. The best one is kept in `state.medals[levelId]` (0-2, fewest mistakes).

- **A mistake** is a step that was not right first time: a wrong try, a hint or **Try again**. Each step counts once at most. The action break and boss fights do not count.
- **Where they show:** the end-of-level screen, the Adventure map (Perfect stands beside the crown; the others sit in the star strip), the chapter menu, the parent screen and the teacher report.
- Three to five mistakes with no badge yet shows how close it was. More than that shows nothing.
- Results before v67 were not recorded, so finished levels start without a badge.
- Test: `node addons/integration.cjs medals`.

## Boss words (`bosswords.js`, v68)

- **Level bosses:** about 60% of words from the level just finished, 25% from the levels just before it in the chapter (a chapter's first levels borrow from the one before) and 15% from older levels, words that needed help first. The first word is always from the level itself.
- **Time:** the 60 seconds were set for words of about four blocks. `pace` lengthens the clock for longer words, up to double, and slows the healing by the same amount.
- **Giant bosses** use only their chapter. The building round goes from short to long and ends on two of the longest words, which also give more time before the next attack.
- Test: `node addons/integration.cjs bosswords`.
- **Giant attack timers** were halved in v68: 13 seconds to build a word, 7 to tap a word, 16 for a sentence. Words over six blocks get proportionally longer. Each repair still adds 35%, and after the third the giant stops attacking.

## His place in a level (`place.js`, v75)

After every finished step, the level's task list, the step he is on, the blocks earned, the mistakes and whether the action break has run are kept in `state.places[levelId]`.

- Entering that level again shows **Welcome back** with Keep going, Start over and Home. PLAY on the home screen says **Keep going!** and goes there first.
- A hint or wrong try on the unfinished step still counts as a mistake after coming back, so leaving cannot make a level Perfect.
- At most 6 levels, for 14 days. Cleared when the level is finished. If an update changes one of its sentences, the level starts again.
- Checked in `parseBackup`, so it survives backup and restore.
- Test: `node addons/integration.cjs place`.

## After a lost boss fight (`SoClose` in `place.js`, v75)

The screen leads with what he achieved: three words or fewer left (**So close!**), more words built than in any earlier try, or health taken off. Gold on the health bar is this fight's damage. It also says what gets easier next, offers up to three tricky words to hear, and has a **Rematch!** button. The help ladder is unchanged. `battle.best` is the most words built in one try. Test: `node addons/integration.cjs close`.

## Giant special moves (`giantrules.js`, `giantrules.css`, v75)

| Giant | Move | What he reads |
|---|---|---|
| sky | Lightning tennis | the word he hears, from three that look alike |
| space | Three emperors | a sentence, and the word that fits |
| rail | Armour plates | four words, two with the same spelling pattern or three parts |
| depths | Healing crystals | builds short words; waiting heals the giant by 8 at most each turn |
| neon | Scrambled blocks | a word with two blocks swapped |
| wilds | Meteor lanes | a clue, and the word it describes |

- The move fills one round and every third turn of the other two. The first time in a fight it gets a card and one turn with no attack.
- Health, hearts, hits, power strikes, repairs, ids and saved fights are unchanged.
- A move only asks the question. It gets `c` from `giant.js`, puts words in `c.area` and pictures in `c.prop` (the picture side), and ends in `c.hit()` or `c.wrong()`. `--n` on a prop runs from 0 to 1 as the attack charges. **New art replaces the emoji in `.gr-ball`, `.gr-plate`, `.gr-gems` and `.gr-rocks`; keep those class names.**
- Voices: `giant.rule.<id>`, `camp.close`, `camp.best`.
- Test: `node addons/giant-rules.cjs [rules|sky|space|rail|depths|neon|wilds|tall]`.

## Story scores (`storyscore.js`, v76)

- **Stars** each count on their own, in any order: one timed read, a beaten best with at least 95% right, three reads.
- **Pay:** 10, 15 and 20 blocks for the first three reads of a story, then 4. The third also earns a Silver Chest. A new best still adds 6 blocks and a Wood Chest, and the questions pay as before.
- **Very fast reads:** 160 words a minute or more that is also half again as fast as his best (or a first read) asks a grown-up first. "Someone else read it" saves nothing. Over 250 is still refused.
- **Removing a read:** the parent screen has a ✕ on each of the last six reads. Removing one puts back the best and the ghost. `record.kept` keeps the stars he had.
- **First reads and practised reads** are shown apart on the parent screen and in the teacher report (`record.first`).
- Test: `node addons/integration.cjs scores`.

## Wrong sentence picks and counts (`track.js`, v77)

- **Wrong pick in a sentence:** his word goes into the sentence, the other choices lock, and Michael reads it back. Then he can choose again. The right word joins the review list. Sound-alikes (knight/night) get a spelling prompt with no audio, since they sound right.
- **Recordings:** 397 clips in `audio/tries-index.js` (keys `try: <sentence>`), 32 kbps packs. After editing a sentence or its choices, `node check-word-audio.cjs` lists what is missing.
- **Which wrong answer** is saved as `chose` in the log. `heard` (microphone text and typed spellings) is still removed from cloud backups.
- **Counts** in `state.stats`: steps, right first time and seconds by kind and by minutes already read that day (90 days), the last 120 boss fights with health left, try number and why it was lost (time or strikes), and the last 200 words he needed help to build or sort, with the blocks he tried. Typed spellings stay out of it. Shown as "How it's going" on the parent screen.
- Test: `node addons/integration.cjs pause`.

## A short story in every level (`levelstory.js`, `ministories.js`, v77)

- **Each of the 47 levels has its own story** of about 50-65 words, using that level's spelling pattern. It takes the place of one building word, one reading word and one creature.
- **Read twice:** a timed first read about a third of the way in, then one question. The last step before the boss is a second read against his own last time. No clock shows, and the words stay still.
- **Scores** are in `state.minis`, in the same shape as `state.reads`, with the same stars, missed words, fast-read question and ✕ on the parent screen. First three reads pay 6 blocks, later ones 2, a new best 4 more.
- **For the question** the story is put away; "Look back" brings it back (v79).
- **Leaving** after a read never costs another one: the task keeps `read`, and `once.keep` in game.js saves it.
- **Replays:** after two reads, the level has one read, as its last step, against his best time.
- **Off switch:** parent screen, "A short story in each level".
- **Shun or zhun** (`soundsort.js`): six -sion words to sort by sound. Always in the -sion level; in later levels only while `adapt.js` says one of the two sounds needs practice.
- Test: `node addons/integration.cjs levelstory`.

## Comics (`comics.js`, `comics.css`, `comics/issue1.js`, v80)

- **Where:** parent screen, "Comics", opens the preview. "Show Comics in Stories" (`settings.comics`, off at first) puts a button in Stories for the player.
- **Reading:** two panels a page, one at a time, no timer. Every word is live text and can be tapped. "Hear it" appears only once the whole page is out.
- **Questions:** four, each about something he just read. A wrong pick brings a funny result to read, then he must look back at the page before choosing again.
- **Endings:** two, neither wrong. First read 15 blocks plus 2 per question right first time, the other ending 10 once, a full reread 4. A full read counts as a story for quests and the daily path.
- **Saved** in `state.comics[id]`: his step, reads, seconds, endings, first answers, words tapped, and pages turned faster than 300 words a minute.
- **Pictures** are optional per panel (`ready`), with stand-ins until then. Brief: `comics/ISSUE-1-ART.md`.
- **New issue:** copy `issue1.js`, load it in `index.html`, `sw.js` and `check-word-audio.cjs`, then record the missing words and lines.
- Test: `node addons/integration.cjs comics`.
