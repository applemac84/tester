# Word Forge roadmap

[Play Word Forge](https://applemac84.github.io/tester/) · [Game notes](docs/README.md) · [Backup notes](backups/README.md)

After each release, move finished work to **Shipped** with its version. Before starting a shared change, check the latest branch and add the owner and scope here. Keep family details and real saves out of this public file.

## Next checks

| Task | Owner | Done when |
|---|---|---|
| Check Pet Cove on iPad | Parent | Try focus, tilt, pan and pinch zoom. Compare habitat prices with the first backup before adjusting costs. |
| Verify cloud recovery | Parent | The primary iPad shows a recent backup with the expected progress. On a second device, preview the same backup without enabling uploads or replacing the primary save. |
| Check v62 on iPad | Parent | A fresh giant intro, Skip, Keep fighting and an offline relaunch work in both orientations. Check responsiveness and warmth during a session. |
| Investigate small-tablet Speed Reads scrolling | Open | Identify the two reported stories and affected viewports. Keep the text still during timed reads and preserve scoring. |
| Review offline size and speed | Open | Record first download size, cached launch time and missing assets before the next large art release. |

## Art queue

In suggested order. Keep reading panels plain, still and high contrast, and leave rules, timing, saves and class names unchanged.

- [ ] **Six new mega bosses** to replace the enlarged chapter bosses in `docs/giant/giants.webp`. Concept sheet first. Keep the ids and `PHASES`.
- [ ] **Word Dash and Silly or Sensible, inside the games.** Their Arcade panels are finished, but both still open onto the original plain navy screens. Match the comic style (`docs/dash.js`, `docs/extras.js`, `docs/extras.css`).
- [ ] **Quests screen.** Still the original plain list, reached from the illustrated home screen. An expedition board would suit it. Keep the secret code box and daily gift.
- [ ] **Story covers and backdrops for four Speed Reads worlds.** 32 covers made from emoji: `docs/reading/books3.webp` to `books6.webp` (1200x600, 4x2, story order). All four backdrops are borrowed from other screens. Silly Street first, then Block Party, Fact Finders and Crystal Cove. Preserve unlocks, history, narration and timing.
- [ ] **Boss camp screen.** Shown after a lost fight with the original flat robot. Use the current Rivet with his skin and pet, in a friendly repair camp.
- [ ] **Giant special moves:** the lightning ball, armour plate, healing crystals and meteors are emoji or plain shapes (`docs/giantrules.css`: `.gr-ball`, `.gr-plate`, `.gr-gems`, `.gr-rocks`). Keep the class names and keep them on the picture side.
- [ ] **Level badges** in `docs/medals.js` are simple shapes. Keep Perfect, 1 and 2 easy to tell apart at small sizes.
- [ ] **Block icon.** Many screens still show a brick emoji where the home screen and house use the gold block.

## Ideas to choose from

- Plan the reading skills for Adventure chapters 7–9 before choosing worlds or level counts.
- Consider reader ranks, pet names and family Speed Reads challenges separately.

## Shipped

| Version | Work |
|---|---|
| v81 | Illustrated **A String of Trouble** with a cover, village map and 19 panels across both endings. Parents can enable Show Comics in Stories. |
| v80 | Comics reader and Issue #1, **A String of Trouble**, as a preview with stand-in pictures, opened from the parent screen. Script, questions, two endings, voices, saved place and a parent report are done. Art brief: [comics/ISSUE-1-ART.md](comics/ISSUE-1-ART.md) |
| v79 | Level stories are put away during the question, never ask for an extra read after leaving, and come once on replays. The save now keeps each word that needed help with the blocks tried, shun/zhun mix-ups, and why a boss fight was lost. |
| v78 | Vault companions can live in Pet Cove for free. House and Vault pets keep their separate identities, including evolved forms. |
| v77 | Every level has its own short story, read twice against his own time. A small "shun or zhun" step for -sion. After a wrong word in a sentence, Michael reads it back before the next choice. The parent screen shows first-try boss wins, right-first-time by kind of step, and sentence mix-ups. |
| v76 | Story stars count in any order, the first three reads of a story pay more, and a grown-up can remove a read that was not the player's. First reads and practised reads are reported apart. |
| v75 | Levels remember the step he was on. A lost boss fight shows how close he got, with a rematch button. Each giant villain has its own special move (`giantrules.js`). |
| v74 | Entrance voices for the six giant villains. |
| v73 | Cloud backup setup works straight after verifying the email, and shows which account is signed in. |
| v72 | Six new giant villains and comic covers. Existing wins still count. Beat each villain again to collect a card in the Vault. [Entrance recording brief](docs/audio/GIANT-VOICES.md) |
| v71 | 92 harder everyday words (said, which, enough, occasion, definitely) that turn up now and then and more often as the first 62 are learned. Everyday words that fit a level's pattern appear there first. |
| v70 | Boss help arrives one step per loss: saved damage, then half healing, then Power Up, then no clock or mistake limit. |
| v69 | Block Fortress camera focus, tilt, pan and pinch zoom. The moat opens Pet Cove with a free three-pet dock, ten habitats for 4,675 blocks total, local nicknames and six Perfect flags. [Try the demo](https://applemac84.github.io/tester/fortress/?cove&full) |
| v68 | Boss words come mostly from the level just finished, with more time for long words. Giants build up to the chapter's longest words, and their attack timers are half as long. |
| v67 | Level badges for two, one or no mistakes. Perfect stands on the Adventure map. |
| v66 | Five food steps in every level: 70 foods to read, build and spell from memory. |
| v65 | Everyday words in every level (two builds and one spelled from memory), and a parent box for adding misspelled words. |
| v64 | Rivet's six chapter paths, equipped runner and pet, progress count and boss badge. |
| v63 | Shortened the gap between queued announcements from 1.5 seconds to 0.75 seconds. |
| v62 | Rivet vs. the Giants. Six skippable comic intros, battle panels, round markers and a victory scene. Saved fights go straight to the complete page. |
| v61 | Adaptive reading by spelling pattern, stretch passages and parent controls. Includes the Comic Book Arcade. |
| v60 | Five illustrated Arcade panels, personal bests and score effects. |
| v58–59 | Spaced word review, wrong-build handling, more Silly or Sensible sentences and an offline upgrade test. |
| v56–57 | Optional Firebase backup, restore preview and undo, and a warning when automatic backups stop. |
| Through v55 | Sky Kingdom, Block Fortress, Sky Jungle Vault, six Adventure chapters with 47 levels, chapter gameplay and action breaks, giant battles and seven Speed Reads worlds. |

## Release checks

Use a test profile. Check an upgrade from the previous release, offline launch and the affected browser suites. Keep physical iPad checks separate from browser results. For new reading content, check every tappable word and run `node check-word-audio.cjs`. For level tracker changes run `node gameplay/tracker.cjs` and `node gameplay/integration.cjs`. For giant changes run `node addons/giant-art.cjs` and `node addons/integration.cjs giant`.
