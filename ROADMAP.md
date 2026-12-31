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

These Speed Reads worlds already have playable stories. The remaining work is dedicated artwork. Keep reading panels quiet and preserve unlocks, history, narration and timing.

- [ ] Crystal Cove
- [ ] Fact Finders
- [ ] Block Party
- [ ] Silly Street
- [ ] Review the quest and achievement screens for a visual update.

## Ideas to choose from

- Pilot one original superhero comic with speech bubbles, a short comprehension question and an ending that leads into the next issue.
- Plan the reading skills for Adventure chapters 7–9 before choosing worlds or level counts.
- Consider reader ranks, pet names and family Speed Reads challenges separately.

## Shipped

| Version | Work |
|---|---|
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
