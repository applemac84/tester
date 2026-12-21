# Word Forge voice pack

## Completed sentences

The 107 Fix the Signal recordings use Kokoro Michael. Each full sentence in `audio/sentences.js` maps to a file and its word start times in milliseconds. Entries use the exact text from `words.js` with the first answer inserted. This keeps the timing valid if levels are reordered. If a sentence changes, update its text, recording and timings together, then bump the cache version. Run `node check-sentence-audio.cjs` from the repository root to verify coverage.

## Vocabulary

The 1,040 Kokoro Michael word recordings use 24 kHz mono MP3 at 64 kbps. Each file in `audio/word/` holds up to 32 independent MP3s concatenated in the order listed in `audio/word-index.js`. Each pair lists a word and its byte length. The player slices one MP3 at a time. The parent screen counts words saved in the separate vocabulary cache.

Packs 26–33 add the 181 real words and 68 creature names from `variety.js`. Version 36 replaces packs 02, 05, 08, 09, 32 and 33. The game reuses the other 27 packs. Creature pronunciations follow the lesson sound, including the silent letters in knug, wrab and knip, the long oo in snoof, and the air sound in zear.

For a pronunciation correction, add a single replacement MP3 in `audio/word/` and register it as `word.example` in `audio/manifest.js`. It takes priority over the bundled clip. If rebuilding a bundle, give changed files new versioned filenames, update the index and bump the service worker version. Run `node check-word-audio.cjs` from the repository root to check coverage and file boundaries.

Studio-quality lines for the game. Make them on the ElevenLabs website (Text to Speech, no API key needed) or any similar tool, download each as MP3, and add them to the game.

## How to add a file

1. Name the file exactly as shown below and put it in the folder shown (for example `docs/audio/announce/legendary-1.mp3`). On GitHub: open the folder, **Add file → Upload files**. Or send the files to Claude and ask for them to be added.
2. List it in `docs/audio/manifest.js` under its key, e.g. `'announce.legendary': ['audio/announce/legendary-1.mp3', 'audio/announce/legendary-2.mp3']`. Several files for one key: the game picks one at random each time.
3. Bump `VERSION` in `docs/sw.js`. The files are then saved on the iPad for offline play.

Anything without a file keeps working: it uses a recording from the parent screen (**Voices & sounds**), or the iPad voice. A parent recording always wins over a studio file.

Licence note: check the tool's terms. ElevenLabs' free plan, for example, is for non-commercial use with attribution; that fits a home game.

## 1. Announcer (installed)

All 36 takes use the Kokoro Michael AI voice with custom sound effects. The game randomly chooses one of three takes per announcement unless a parent recording overrides it.

Voice: a big, excited game-show / arena announcer. Three takes of each, with different delivery, so it does not get repetitive. Add a short pause or sound effect in the tool if it offers one.

| Key | Files (in `audio/announce/`) | Take 1 | Take 2 | Take 3 |
|---|---|---|---|---|
| `announce.common` | common-1.mp3, common-2.mp3, common-3.mp3 | Common! | Nice! Common! | Common drop! |
| `announce.rare` | rare-1.mp3, rare-2.mp3, rare-3.mp3 | Rare! | Ooh, a rare one! | RARE drop! |
| `announce.epic` | epic-1.mp3, epic-2.mp3, epic-3.mp3 | EPIC! | Whoa! EPIC! | That is EPIC! |
| `announce.legendary` | legendary-1.mp3, legendary-2.mp3, legendary-3.mp3 | No way... LEGENDARY! | LEGENNNNDARY! | It's a LEGENDARY!! |
| `announce.mythic` | mythic-1.mp3, mythic-2.mp3, mythic-3.mp3 | MYTHIC! | Whoa! Mythic! | Mythic unlocked! |
| `announce.boss_incoming` | boss_incoming-1.mp3, boss_incoming-2.mp3, boss_incoming-3.mp3 | BOSS INCOMING! | Warning! Boss incoming! | Get ready... BOSS FIGHT! |
| `announce.boss_defeated` | boss_defeated-1.mp3, boss_defeated-2.mp3, boss_defeated-3.mp3 | BOSS DEFEATED! | Down it goes! Boss defeated! | Victory! Boss defeated! |
| `announce.comeback` | comeback-1.mp3, comeback-2.mp3, comeback-3.mp3 | COMEBACK KING! | What a comeback! | Never give up! Comeback King! |
| `announce.quest_complete` | quest_complete-1.mp3, quest_complete-2.mp3, quest_complete-3.mp3 | Quest complete! | Quest done! | Another quest complete! |
| `announce.level_complete` | level_complete-1.mp3, level_complete-2.mp3, level_complete-3.mp3 | Level complete! | Level cleared! | You crushed that level! |
| `announce.unstoppable` | unstoppable-1.mp3, unstoppable-2.mp3, unstoppable-3.mp3 | UNSTOPPABLE! | You're on fire! | Streak! Unstoppable! |
| `announce.new_best` | new_best-1.mp3, new_best-2.mp3, new_best-3.mp3 | NEW BEST! | New record! | Faster than ever! New best! |

## 2. Boss intros (installed)

Each level has its own Kokoro character voice and sound effects. Parent recordings take priority. The Boss Incoming announcement serves as a fallback.

| Key | File in `audio/boss/` | Boss | Line |
|---|---|---|---|
| `boss.a_e` | a_e.mp3 | Gloop | Gloop here! Who wants a slime hug? |
| `boss.i_e` | i_e.mp3 | Spike | Spike here! Let's rock this place! |
| `boss.o_e` | o_e.mp3 | Rumble | I'm Rumble. Who woke me up? |
| `boss.ai` | ai.mp3 | Drizzle | Drizzle here! Fancy a splash? |
| `boss.ee` | ee.mp3 | Thorn | I'm Thorn. Mind the roses! |
| `boss.oa` | oa.mp3 | Frost | Call me Frost. Feeling chilly? |
| `boss.igh` | igh.mp3 | Shade | Psst. I'm Shade. Can you see me? |
| `boss.kn` | kn.mp3 | Sir Clank | Sir Clank, at your service! |
| `boss.two1` | two1.mp3 | Twin Fang | We're Twin Fang. We take turns! |
| `boss.ar` | ar.mp3 | Blaze | Blaze is back! Let's light it up! |
| `boss.er` | er.mp3 | Squawk | Squawk! I'm Squawk! Your turn! |
| `boss.oo` | oo.mp3 | Orbit | Orbit here. Prepare for liftoff! |
| `boss.ou` | ou.mp3 | Thunder | Here comes Thunder! Can you beat my drum? |
| `boss.oi` | oi.mp3 | Goldtooth | Goldtooth here! Where's me treasure? |
| `boss.two2` | two2.mp3 | Storm King | I am the Storm King! Bring the rain! |
| `boss.aw` | aw.mp3 | Hawkeye | Hawkeye here. I spy a challenger! |
| `boss.air` | air.mp3 | Grizzle | I'm Grizzle. Did you bring snacks? |
| `boss.soft` | soft.mp3 | Jewel | I'm Jewel! Show me some sparkle! |
| `boss.le` | le.mp3 | Puddle | Oops! I'm Puddle. Wet socks again! |
| `boss.ed` | ed.mp3 | Echo | I'm Echo! Anybody there? |
| `boss.ing` | ing.mp3 | Springer | Springer's the name! How high can you bounce? |
| `boss.ly` | ly.mp3 | Quickfoot | Quickfoot here! Ready, set, go! |
| `boss.three` | three.mp3 | Tripod | Tripod online. Three legs. One mission! |

## 3. Phonics sounds (best recorded by a person)

AI and iPad voices say isolated sounds badly ("igh", "-le"). Use the parent screen's **Voices & sounds → Record**, and say each sound the way his teacher does. If you do use files: `audio/sound/<key-without-sound.>.mp3`.

| Key | Pattern | Hint text now |
|---|---|---|
| `sound.a_e` | a-e | A |
| `sound.i_e` | i-e | I |
| `sound.o_e` | o-e | O |
| `sound.u_e` | u-e | O |
| `sound.ai` | ai | A |
| `sound.ay` | ay | A |
| `sound.ee` | ee | E |
| `sound.ea` | ea | E |
| `sound.oa` | oa | O |
| `sound.ow` | ow | O |
| `sound.igh` | igh | I |
| `sound.kn` | kn | The k is quiet. k n says n. |
| `sound.wr` | wr | The w is quiet. w r says r. |
| `sound.ar` | ar | ar |
| `sound.or` | or | or |
| `sound.er` | er | er |
| `sound.ir` | ir | er |
| `sound.ur` | ur | er |
| `sound.oo` | oo | oo |
| `sound.ew` | ew | oo |
| `sound.ou` | ou | ou says ow, like in cloud. |
| `sound.oi` | oi | oy |
| `sound.oy` | oy | oy |
| `sound.aw` | aw | aw, like in saw. |
| `sound.au` | au | au says aw too, like in sauce. |
| `sound.air` | air | air, like in chair. |
| `sound.are` | are | are says air, like in care. |
| `sound.ear` | ear | This ear says air, like in bear. |
| `sound.ce` | ce | c says s before e. |
| `sound.ci` | ci | c says s before i. |
| `sound.cy` | cy | c says s before y. |
| `sound.ge` | ge | g says j before e. |
| `sound.gi` | gi | g says j before i. |
| `sound.gy` | gy | g says j before y. |
| `sound.le` | le | le says ul at the end of a word. |
| `sound.ed` | ed | ed can say t, d, or id. |
| `sound.ing` | ing | ing, like in king. |
| `sound.ly` | ly | ly says lee at the end of a word. |

## 4. Speed Read stories (installed)

All 24 stories use Kokoro Michael. Keep each MP3, its word starts in `audio/story-timings.js` and its text in `words.js` or `stories2.js` together when editing. Regenerate the timings if you change a recording or its text.

Voice: a warm, clear storyteller at a steady pace (not too fast; he follows along). One file each in `audio/story/`.

**`story.lake`** → `lake.mp3` (Lake Day)

> Jake woke up late on a hot day. He got his kite and his bike and rode to the lake. Kate came too. They made up a game and ate cake in the shade. At home, Jake gave a big smile. What a fine day it was!

**`story.rain`** → `rain.mp3` (Rainy Porch)

> It was a rainy day, so Pete and Dave sat on the porch. They could hear the rain on the roof. Pete read a book about a train. Dave ate a peach and played a game. Soon the sun came out, and they ran to play in the green grass.

**`story.snow`** → `snow.mp3` (Snow Boat)

> In the winter, the lake was white with snow. Joan put on her coat and a warm hat. Her dad had a little boat, but it was too cold to float. So they made a big snowman. He had a long nose and a red scarf. Joan gave him a coal for his mouth.

**`story.picnic`** → `picnic.mp3` (The Picnic)

> On Sunday, we had a picnic at the lake. Mom packed sandwiches, apples, and a napkin for each of us. A rabbit hopped up and sat by the basket. I gave it a carrot. At sunset we went home, tired and happy.

**`story.knight`** → `knight.mp3` (The Night Knight)

> Long ago, a brave knight stood on a high tower at night. He saw a bright light in the sky. He knew it was a dragon! He did not fight. He wrote a note and tied it with a knot. The dragon read it and gave a big smile.

**`story.farm`** → `farm.mp3` (Farm Morning)

> The farmer woke up early on the farm. A bird sang in the barn. The horse ate corn, and the sheep ate grass. Then she took a short walk past the pond. She saw a fox! It ran off to its den.

**`story.moon`** → `moon.mp3` (Moon Base)

> On the moon, it is dark and cool. The crew ate soup with a spoon in the moon base. Then Sue said, "Look! A new star!" They all went out to look. It was big and bright, but soon it was gone. The crew went to bed and had a good snooze.

**`story.coin`** → `coin.mp3` (The Gold Coin)

> A boy named Roy dug in the soil near his house. He found a shiny gold coin! He wanted to shout, but he made no noise. He put it in his pocket and ran to town. He bought a toy with the coin and a round cake for his mom.

**`story.garden`** → `garden.mp3` (Rainbow Garden)

> After the storm, we ran into the garden. A rainbow stretched across the sky above the trees. My raincoat was wet, but I did not care. My sister picked some tomatoes and a sunflower. Then we ate popcorn on the porch and watched the sunset.

**`story.hawk`** → `hawk.mp3` (Hawk on the Lawn)

> A hawk sat on the old fence by the lawn. It saw a mouse in the straw. The cat yawned and put out its paw, but the hawk was faster. It flew up with a loud cry. The cat sat down in the sun and licked its claws. Then Dad called us in to eat pasta with sauce.

**`story.bear`** → `bear.mp3` (Bear Den)

> A bear came out of its den to find food. It had thick brown hair and big paws. Near the lake, it found a pear tree. The bear ate a pear, then sat on a chair that a hiker had left. It stared at the lake and did not care that the day was ending.

**`story.city`** → `city.mp3` (The Big City)

> We rode the bus into the big city. Mom found a nice place to stay. In a shop, we saw mice run past a cage. A giant gem sat on a stage in a glass case. Dad said it was worth a huge pile of money. Then we ate rice and went to bed.

**`story.jungle`** → `jungle.mp3` (Jungle Table)

> In the hot jungle, a little turtle sat by a puddle. A monkey swung down from a tree with an apple. It put the apple on a table made of stone. The turtle gave a gentle bump with its nose. The monkey gave it half, and they ate under a big green leaf.

**`story.jump`** → `jump.mp3` (Park Day)

> Yesterday we played at the park. Jake jumped off the swing and landed in the sand. Kate walked over and helped him up. They kicked a ball and laughed. Now they are running home, and Mom is cooking dinner. They are hoping for pasta.

**`story.quick`** → `quick.mp3` (The Quick Trip)

> Sam ran quickly down the road. He was faster than his sister and taller than his dad. He spoke kindly to the old man at the shop and asked softly for a loaf of bread. Then he walked home slowly and sat quietly by the fire.

**`story.butterfly`** → `butterfly.mp3` (Picnic Surprise)

> A butterfly landed on my hamburger at the picnic. I put up my umbrella, but it was not raining. A kangaroo hopped by with a tomato and a banana. Then we all sat by the waterfall and ate potato chips. What an animal day it was!

The eight longer stories in `stories2.js` use the following recordings.

- **The Robot Chef** uses `story.chef` and `chef.mp3`.
- **The Dragon Egg** uses `story.egg` and `egg.mp3`.
- **The Runaway Kite** uses `story.kite2` and `kite2.mp3`.
- **Space Camp** uses `story.space` and `space.mp3`.
- **The Puzzle Box** uses `story.puzzle` and `puzzle.mp3`.
- **Snow Day** uses `story.snowday` and `snowday.mp3`.
- **Game Night** uses `story.gamenight` and `gamenight.mp3`.
- **The Smartest Turtle** uses `story.turtle` and `turtle.mp3`.

Run `node check-story-audio.cjs` to check all 24 tracks and `node gameplay/story-playback.cjs` with playwright-core and Edge to exercise offline playback and highlighting.

## 5. Single words (optional)

Any word the game says can have a file: key `word.<word>` (lower case), e.g. `word.night` → `audio/word/night.mp3`. Usually not needed if the iPad has a Premium voice.

## Prize names and boss-camp lines (v40)

228 Kokoro Michael clips (`am_michael`, speed 0.95, 24 kHz mono MP3 at 64 kbps, silence trimmed, loudness matched to the announcer clips): the 200 Vault prize names in `audio/item/` and the boss-camp lines in `audio/camp/`, all listed in `audio/manifest.js`. The keys, files and lines are in `audio/lines-to-record.txt`. They were made with `kokoro-onnx` and the `kokoro-v1.0.onnx` / `voices-v1.0.bin` model files from the kokoro-onnx GitHub releases; same voice as the other Michael recordings.
