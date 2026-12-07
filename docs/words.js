/*
  WORD FORGE — word lists
  ========================
  This is the only file you need to edit to change what gets practised.

  How words are written:
    Split each word into the blocks it should be built from, with dashes.
      "c-a-k-e"    -> 4 blocks: c, a, k, e
      "n-igh-t"    -> 3 blocks: n, igh, t      (teams of letters stay together)
      "r-ai-n"     -> 3 blocks: r, ai, n

  Each level has:
    pattern     the spelling pattern(s) it practises. Use "a_e" style for
                silent-e patterns, or the letters themselves ("igh", "ai").
                Use a list for more than one: ["ai", "ay"].
    sound       what the hint voice says for the pattern sound (e.g. "A" says "ay").
    sounds      OPTIONAL: a different hint for each pattern, e.g. { kn: "The k is quiet." }
    label       OPTIONAL: what the level card shows instead of the pattern.
    Two-part words: put "|" between the parts, e.g. "s-u-n|s-e-t". The hint
    then splits the word into parts and says each part.
    chain is optional; levels without one get more build-the-word tasks.
    soundClip   OPTIONAL: a recording you made, e.g. "audio/a_e.m4a".
                If the file is missing, the iPad voice is used instead.
    forge       words to build after hearing them. Mix in older words so
                each level feels familiar.
    extraTiles  decoy blocks mixed in with the real ones
    chain       a word chain; each word changes ONE block from the last
                (every word in a chain must have the same number of blocks)
    creatures   made-up words to read aloud (checks real decoding, not memory)
    signals     sentences with a missing word; first option is the right one
    boss        the boss at the end of the level
    locked      true = only opens from the parent screen

  After editing, bump the version number at the top of sw.js so the iPad
  picks up the change.
*/

window.GAME_DATA = {
  // Boss fight tuning. Each word built does `damage`; the boss heals
  // `healPerSecond` the whole time; it runs away after `seconds`.
  // Each later level's boss has `hpPerLevel` more health.
  // `strikes` wrong blocks and the fight is lost.
  // Rough guide: at 6 seconds a word, level 1 takes about 47 seconds.
  boss: { seconds: 60, hp: 100, hpPerLevel: 5, hpMax: 130, damage: 20, healPerSecond: 1.2, strikes: 3 },

  // Blocks earned: per task, extra for no hints, and for beating a boss.
  rewards: { perTask: 1, noHintBonus: 1, bossWin: 15, bossTry: 3 },

  levels: [
    {
      id: "a_e", title: "Sky Path", pattern: "a_e", sound: "A", soundClip: "audio/a_e.m4a",
      forge: ["c-a-k-e", "g-a-m-e", "t-a-p-e", "l-a-k-e", "n-a-m-e", "g-r-a-p-e", "s-k-a-t-e", "p-l-a-n-e"],
      extraTiles: ["o", "i", "u", "s", "b"],
      chain: ["c-a-k-e", "m-a-k-e", "m-a-d-e", "f-a-d-e", "f-a-m-e"],
      creatures: ["z-a-k-e", "pl-a-m-e", "sn-a-b-e"],
      signals: [
        { text: "On a hot day, we swam in the cool water of the ___.", options: ["lake", "like", "lack"] },
        { text: "Mom put the candles on top of the big chocolate ___.", options: ["cake", "cane", "cap"] },
        { text: "The pilot checked the wings and then flew the ___ high above the clouds.", options: ["plane", "plan", "plate"] },
        { text: "The pond froze, so Grandma said we could ___.", options: ["skate", "state", "skit"] }
      ],
      boss: { name: "Gloop", color: "#5ec8f2" }
    },
    {
      id: "i_e", title: "Kite Cliffs", pattern: "i_e", sound: "I", soundClip: "audio/i_e.m4a",
      forge: ["b-i-k-e", "k-i-t-e", "t-i-m-e", "l-i-n-e", "s-l-i-d-e", "p-r-i-z-e", "s-m-i-l-e", "f-i-v-e"],
      extraTiles: ["a", "o", "e", "d", "n"],
      chain: ["b-i-k-e", "l-i-k-e", "l-i-m-e", "t-i-m-e", "t-i-d-e"],
      creatures: ["v-i-t-e", "dr-i-m-e", "z-i-b-e"],
      signals: [
        { text: "Every morning before school, I ride my ___.", options: ["bike", "bake", "back"] },
        { text: "At the end of the race, the winner got a gold medal and a ___.", options: ["prize", "pride", "prime"] },
        { text: "It was windy, so we ran to the field to fly our ___.", options: ["kite", "kit", "kick"] },
        { text: "My little sister gets a big ___ when she sees her puppy.", options: ["smile", "small", "smell"] }
      ],
      boss: { name: "Spike", color: "#f2b84b" }
    },
    {
      id: "o_e", title: "Stone Caves", pattern: ["o_e", "u_e"], sound: "O", soundClip: "audio/o_e.m4a",
      forge: ["h-o-m-e", "r-o-p-e", "s-t-o-n-e", "b-o-n-e", "n-o-t-e", "s-m-o-k-e", "c-u-b-e", "t-u-n-e"],
      extraTiles: ["a", "i", "e", "l", "d"],
      chain: ["h-o-p-e", "r-o-p-e", "r-o-b-e", "r-o-d-e", "c-o-d-e"],
      creatures: ["gl-o-n-e", "pr-o-k-e"],
      signals: [
        { text: "When the rain stopped, we walked back ___.", options: ["home", "hope", "hole"] },
        { text: "The cave was cold and dark, with walls made of gray ___.", options: ["stone", "store", "stove"] },
        { text: "The boy held on tight as he climbed up the cliff with a ___.", options: ["rope", "robe", "rob"] },
        { text: "On the cold night, she wore a warm ___ over her pajamas.", options: ["robe", "rope", "rob"] }
      ],
      boss: { name: "Rumble", color: "#9aa4b5" }
    },
    {
      id: "ai", title: "Rain Docks", pattern: ["ai", "ay"], sound: "A", soundClip: "audio/ai.m4a",
      // 4 new words + review words from earlier levels
      forge: ["r-ai-n", "t-ai-l", "p-l-ay", "d-ay", "c-a-k-e", "g-a-m-e", "k-i-t-e", "h-o-m-e", "p-l-a-n-e"],
      extraTiles: ["a", "i", "ay", "ee", "e"],
      chain: ["r-ai-n", "m-ai-n", "m-ai-d", "p-ai-d", "p-ai-l"],
      creatures: ["v-ai-n", "pl-ay-k", "z-a-k-e"],
      signals: [
        { text: "The sky turned dark, and soon we could hear the ___ on the roof.", options: ["rain", "rail", "ram"] },
        { text: "After lunch, my friends and I went outside to ___.", options: ["play", "plan", "pay"] },
        { text: "The happy dog ran to the door and wagged its ___.", options: ["tail", "tell", "toil"] },
        { text: "We waited at the station for the ___.", options: ["train", "trail", "tray"] }
      ],
      boss: { name: "Drizzle", color: "#4f8ff7" }
    },
    {
      id: "ee", title: "Tree Fort", pattern: ["ee", "ea"], sound: "E", soundClip: "audio/ee.m4a",
      forge: ["t-r-ee", "f-ee-t", "s-ee-d", "t-ea-m", "r-ai-n", "p-l-ay", "b-i-k-e", "r-o-p-e", "s-k-a-t-e"],
      extraTiles: ["e", "ea", "ai", "i", "a"],
      chain: ["f-ee-t", "f-ee-d", "s-ee-d", "s-ee-n", "t-ee-n"],
      creatures: ["z-ee-p", "bl-ee-m", "v-ea-k"],
      signals: [
        { text: "The squirrel climbed up the trunk to a branch of the big ___.", options: ["tree", "three", "tray"] },
        { text: "I was so tired after the long race that my ___ hurt.", options: ["feet", "fed", "feat"] },
        { text: "Our whole ___ cheered when we scored the last goal.", options: ["team", "tea", "teem"] },
        { text: "It was cold, so I sipped a cup of hot ___ with honey.", options: ["tea", "ten", "toe"] }
      ],
      boss: { name: "Thorn", color: "#4cd38a" }
    },
    {
      id: "oa", title: "Snow Peak", pattern: ["oa", "ow"], sound: "O", soundClip: "audio/oa.m4a",
      forge: ["b-oa-t", "c-oa-t", "s-n-ow", "s-l-ow", "t-r-ee", "d-ay", "h-o-m-e", "s-m-i-l-e", "g-r-a-p-e"],
      extraTiles: ["o", "ow", "oo", "a", "ee"],
      chain: ["b-oa-t", "c-oa-t", "g-oa-t", "g-oa-l", "c-oa-l"],
      creatures: ["pl-oa-t", "gr-oa-p", "v-oa-m"],
      signals: [
        { text: "It was freezing outside, so I put on my hat, my gloves, and my warm ___.", options: ["coat", "cot", "cost"] },
        { text: "We rowed the little ___ across the lake until the sun went down.", options: ["boat", "boot", "bat"] },
        { text: "In the winter, the hills were covered with cold, white ___.", options: ["snow", "slow", "show"] },
        { text: "The turtle moves very ___ across the road.", options: ["slow", "snow", "show"] }
      ],
      boss: { name: "Frost", color: "#bfe9ff" }
    },
    {
      id: "igh", title: "Night Tower", pattern: "igh", sound: "I", soundClip: "audio/igh.m4a",
      forge: ["n-igh-t", "l-igh-t", "h-igh", "f-igh-t", "b-oa-t", "t-r-ee", "r-ai-n", "k-i-t-e", "s-t-o-n-e"],
      extraTiles: ["i", "e", "s", "t", "g"],
      chain: ["n-igh-t", "l-igh-t", "f-igh-t", "s-igh-t", "t-igh-t"],
      creatures: ["z-igh-t", "bl-igh-p"],
      signals: [
        { text: "The jet flew up past the clouds and went very ___.", options: ["high", "hide", "hay"] },
        { text: "When it got dark, I turned on the ___ so I could read my book.", options: ["light", "lit", "lift"] },
        { text: "The plane had a long ___ from New York to Texas.", options: ["flight", "fight", "flit"] },
        { text: "The owl sleeps all day and wakes up at ___.", options: ["night", "knight", "nit"] }
      ],
      boss: { name: "Shade", color: "#6b5bd6" }
    },
    {
      id: "kn", title: "Knight Keep", pattern: ["kn", "wr"], sound: "N",
      sounds: { kn: "The k is quiet. k n says n.", wr: "The w is quiet. w r says r." },
      forge: ["kn-igh-t", "kn-ee", "kn-o-t", "kn-o-ck", "wr-i-t-e", "wr-a-p", "wr-o-ng", "wr-i-s-t", "n-igh-t", "b-oa-t", "r-ai-n"],
      extraTiles: ["n", "r", "k", "w", "e"],
      chain: ["kn-o-t", "kn-o-b", "kn-o-ck", "s-o-ck", "r-o-ck"],
      creatures: ["kn-a-b", "wr-i-p", "kn-ee-p"],
      signals: [
        { text: "In the old story, a brave ___ saved the castle from the dragon.", options: ["knight", "night", "kite"] },
        { text: "Please ___ your name at the top of the page before you start.", options: ["write", "right", "wit"] },
        { text: "He tied the rope in a tight ___ so it would not come loose.", options: ["knot", "not", "net"] },
        { text: "The teacher asked if I ___ the answer, and I said yes.", options: ["knew", "new", "now"] }
      ],
      boss: { name: "Sir Clank", color: "#c0c7d6" }
    },
    {
      id: "two1", title: "Twin Peaks", label: "sun·set", pattern: [],
      forge: ["s-u-n|s-e-t", "c-u-p|c-a-k-e", "r-a-b|b-i-t", "n-a-p|k-i-n", "b-a-s|k-e-t", "p-i-c|n-i-c", "i-n|s-i-d-e", "h-o-t|d-o-g", "b-a-th|t-u-b", "s-u-n|sh-i-n-e"],
      extraTiles: ["a", "e", "i", "o", "u"],
      creatures: ["z-a-n|t-i-p", "bl-e-p|k-i-n", "m-u-f|t-o-b"],
      signals: [
        { text: "On Saturday, we packed some sandwiches and went to the park for a ___.", options: ["picnic", "panic", "pickle"] },
        { text: "The little ___ hopped across the grass and ate a carrot.", options: ["rabbit", "robot", "ribbon"] },
        { text: "After dinner, I wiped my hands and mouth with a ___.", options: ["napkin", "pumpkin", "kitten"] },
        { text: "When we got to the beach, the kids built a big castle out of ___.", options: ["sand", "sound", "send"] }
      ],
      boss: { name: "Twin Fang", color: "#ff8fab" }
    },
    {
      id: "ar", title: "Star Farm", pattern: ["ar", "or"], sound: "ar", sounds: { ar: "ar", or: "or" },
      forge: ["c-ar", "s-t-ar", "p-ar-k", "f-ar-m", "c-or-n", "f-or-k", "s-t-or-m", "s-p-or-t", "kn-o-t", "s-u-n|s-e-t", "b-oa-t"],
      extraTiles: ["a", "o", "r", "er", "ur"],
      chain: ["f-ar-m", "h-ar-m", "h-ar-d", "c-ar-d", "c-or-d"],
      creatures: ["z-ar-p", "bl-or-t", "v-ar-k"],
      signals: [
        { text: "The farmer gets up early to feed the cows on his ___.", options: ["farm", "firm", "form"] },
        { text: "I ate my dinner with a knife and a ___.", options: ["fork", "fog", "fox"] },
        { text: "When the sky got dark, we could see a bright ___.", options: ["star", "stir", "stare"] },
        { text: "Grandma keeps the cookies in a big glass ___.", options: ["jar", "jam", "jaw"] }
      ],
      boss: { name: "Blaze", color: "#ff7a3d" }
    },
    {
      id: "er", title: "Bird Nest", pattern: ["er", "ir", "ur"], sound: "er", sounds: { er: "er", ir: "er", ur: "er" },
      forge: ["b-ir-d", "g-ir-l", "sh-ir-t", "t-ur-n", "b-ur-n", "h-ur-t", "f-er-n", "h-er", "c-ar", "f-or-k", "r-a-b|b-i-t"],
      extraTiles: ["ar", "or", "i", "u", "e"],
      chain: ["b-ur-n", "t-ur-n", "t-ur-f", "s-ur-f"],
      creatures: ["bl-ir-t", "z-ur-p", "m-er-v"],
      signals: [
        { text: "A little ___ built a nest high up in the tall tree.", options: ["bird", "bud", "bed"] },
        { text: "I waited in line for a long time until it was finally my ___.", options: ["turn", "torn", "tan"] },
        { text: "It was cold, so he put on a clean ___ and a jacket.", options: ["shirt", "shot", "shut"] },
        { text: "The baby was hungry, so Mom gave her a bottle of ___.", options: ["milk", "mild", "mile"] }
      ],
      boss: { name: "Squawk", color: "#c9a3ff" }
    },
    {
      id: "oo", title: "Moon Base", pattern: ["oo", "ew"], sound: "oo",
      forge: ["m-oo-n", "f-oo-d", "s-p-oo-n", "r-oo-m", "z-oo", "n-ew", "g-r-ew", "ch-ew", "b-ir-d", "s-t-ar", "n-a-p|k-i-n"],
      extraTiles: ["o", "oa", "ow", "e", "w"],
      chain: ["r-oo-m", "b-oo-m", "b-oo-t", "r-oo-t", "h-oo-t"],
      creatures: ["gl-oo-p", "z-ew", "fl-oo-b"],
      signals: [
        { text: "When the night sky is clear, you can see the bright ___.", options: ["moon", "man", "mean"] },
        { text: "She stirred her soup with a big wooden ___.", options: ["spoon", "spin", "span"] },
        { text: "My puppy likes to ___ on his bone all afternoon.", options: ["chew", "chop", "chin"] },
        { text: "The owl sat in the tree and gave a loud ___.", options: ["hoot", "hot", "hit"] }
      ],
      boss: { name: "Orbit", color: "#a0a8ff" }
    },
    {
      id: "ou", title: "Cloud Town", pattern: ["ou"], sound: "ow",
      forge: ["c-l-ou-d", "ou-t", "l-ou-d", "sh-ou-t", "m-ou-th", "r-ou-n-d", "h-ou-s-e", "f-ou-n-d", "m-oo-n", "sh-ir-t", "c-u-p|c-a-k-e"],
      extraTiles: ["o", "u", "oo", "oa", "a"],
      chain: ["f-ou-n-d", "r-ou-n-d", "s-ou-n-d", "p-ou-n-d"],
      creatures: ["z-ou-p", "bl-ou-t", "gr-ou-m"],
      signals: [
        { text: "The sky was filled with a big, gray ___ that looked like rain.", options: ["cloud", "could", "clown"] },
        { text: "We must be quiet and not ___ in the library.", options: ["shout", "shut", "short"] },
        { text: "The ball is ___, so it can roll down the hill.", options: ["round", "rind", "run"] },
        { text: "A tiny gray mouse ran inside the old ___.", options: ["house", "horse", "hose"] }
      ],
      boss: { name: "Thunder", color: "#7d8aa8" }
    },
    {
      id: "oi", title: "Coin Cave", pattern: ["oi", "oy"], sound: "oy",
      forge: ["c-oi-n", "b-oi-l", "s-oi-l", "p-oi-n-t", "j-oi-n", "t-oy", "b-oy", "j-oy", "c-l-ou-d", "s-p-oo-n", "h-o-t|d-o-g"],
      extraTiles: ["o", "i", "y", "oo", "ou"],
      chain: ["b-oi-l", "s-oi-l", "t-oi-l", "f-oi-l"],
      creatures: ["z-oi-p", "pl-oy-k", "fr-oi-n"],
      signals: [
        { text: "The pirate dug in the sand and found a gold ___.", options: ["coin", "cone", "corn"] },
        { text: "For my birthday, I got a new ___ that I can play with.", options: ["toy", "tie", "tray"] },
        { text: "The farmer planted the seeds in rich, dark ___.", options: ["soil", "sell", "sill"] },
        { text: "The loud ___ from the party made my ears hurt.", options: ["noise", "nose", "nice"] }
      ],
      boss: { name: "Goldtooth", color: "#f2c94c" }
    },
    {
      id: "two2", title: "Sky Bridge", label: "rain·bow", pattern: [],
      forge: ["r-ai-n|b-ow", "r-ai-n|c-oa-t", "t-ea|p-o-t", "s-ai-l|b-oa-t", "g-ar|d-e-n", "m-ar|k-e-t", "b-ir-th|d-ay", "p-o-p|c-or-n", "c-ar|t-oo-n", "s-i-x|t-ee-n"],
      extraTiles: ["a", "e", "o", "u", "i"],
      creatures: ["z-ar|b-oo-n", "fl-ee|m-or-t", "v-oi|p-a-n"],
      signals: [
        { text: "Bring your ___ to school, because it is going to rain.", options: ["raincoat", "rainbow", "carpet"] },
        { text: "We planted tomatoes and carrots in the ___ behind the house.", options: ["garden", "market", "carpet"] },
        { text: "At the movies, I like to eat ___ and drink juice.", options: ["popcorn", "pop", "cartoon"] },
        { text: "After the storm, a bright ___ stretched across the sky.", options: ["rainbow", "raincoat", "rainy"] }
      ],
      boss: { name: "Storm King", color: "#3d6fd6" }
    }
  ],
  // Speed Reads: short stories to read aloud and time. minLevel = index of the level that unlocks it.
  stories: [
    { id: "lake", title: "Lake Day", minLevel: 2, text: "Jake woke up late on a hot day. He got his kite and his bike and rode to the lake. Kate came too. They made up a game and ate cake in the shade. At home, Jake gave a big smile. What a fine day it was!" },
    { id: "rain", title: "Rainy Porch", minLevel: 4, text: "It was a rainy day, so Pete and Dave sat on the porch. They could hear the rain on the roof. Pete read a book about a train. Dave ate a peach and played a game. Soon the sun came out, and they ran to play in the green grass." },
    { id: "snow", title: "Snow Boat", minLevel: 5, text: "In the winter, the lake was white with snow. Joan put on her coat and a warm hat. Her dad had a little boat, but it was too cold to float. So they made a big snowman. He had a long nose and a red scarf. Joan gave him a coal for his mouth." },
    { id: "picnic", title: "The Picnic", minLevel: 8, text: "On Sunday, we had a picnic at the lake. Mom packed sandwiches, apples, and a napkin for each of us. A rabbit hopped up and sat by the basket. I gave it a carrot. At sunset we went home, tired and happy." },
    { id: "knight", title: "The Night Knight", minLevel: 7, text: "Long ago, a brave knight stood on a high tower at night. He saw a bright light in the sky. He knew it was a dragon! He did not fight. He wrote a note and tied it with a knot. The dragon read it and gave a big smile." },
    { id: "farm", title: "Farm Morning", minLevel: 9, text: "The farmer woke up early on the farm. A bird sang in the barn. The horse ate corn, and the sheep ate grass. Then she took a short walk past the pond. She saw a fox! It ran off to its den." },
    { id: "moon", title: "Moon Base", minLevel: 11, text: "On the moon, it is dark and cool. The crew ate soup with a spoon in the moon base. Then Sue said, \"Look! A new star!\" They all went out to look. It was big and bright, but soon it was gone. The crew went to bed and had a good snooze." },
    { id: "coin", title: "The Gold Coin", minLevel: 13, text: "A boy named Roy dug in the soil near his house. He found a shiny gold coin! He wanted to shout, but he made no noise. He put it in his pocket and ran to town. He bought a toy with the coin and a round cake for his mom." },
    { id: "garden", title: "Rainbow Garden", minLevel: 14, text: "After the storm, we ran into the garden. A rainbow stretched across the sky above the trees. My raincoat was wet, but I did not care. My sister picked some tomatoes and a sunflower. Then we ate popcorn on the porch and watched the sunset." }
  ]
};
