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
        { text: "The robot ate a big ___.", options: ["cake", "cave", "cak"] },
        { text: "We will ___ on the lake.", options: ["skate", "skat", "state"] },
        { text: "The ___ went up in the sky.", options: ["plane", "plan", "plate"] }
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
        { text: "I ride my ___ to the park.", options: ["bike", "bake", "bik"] },
        { text: "The ___ is red and long.", options: ["slide", "slid", "side"] },
        { text: "He got a ___ for the win.", options: ["prize", "prime", "priz"] }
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
        { text: "Climb the ___ to get out.", options: ["rope", "rob", "ripe"] },
        { text: "The cave is made of ___.", options: ["stone", "ston", "stove"] },
        { text: "Go back ___ for dinner.", options: ["home", "hom", "hole"] }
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
        { text: "Take a coat. It will ___.", options: ["rain", "ran", "rang"] },
        { text: "Can you come out to ___?", options: ["play", "plan", "pal"] },
        { text: "The dog wags its ___.", options: ["tail", "tall", "tell"] }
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
        { text: "The bird sat in the ___.", options: ["tree", "tray", "try"] },
        { text: "I kick the ball with my ___.", options: ["feet", "fed", "fat"] },
        { text: "Our ___ won the game!", options: ["team", "ten", "time"] }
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
        { text: "Put on a warm ___.", options: ["coat", "cot", "cat"] },
        { text: "We ride in a ___ on the lake.", options: ["boat", "bat", "boot"] },
        { text: "The ___ is cold and white.", options: ["snow", "snap", "now"] }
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
        { text: "The tower is very ___.", options: ["high", "hig", "hug"] },
        { text: "Turn on the ___ at night.", options: ["light", "lit", "life"] },
        { text: "The jet took ___ at last.", options: ["flight", "fight", "flit"] }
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
        { text: "The ___ rode a horse into battle.", options: ["knight", "night", "kit"] },
        { text: "I ___ my name on the page.", options: ["write", "right", "wit"] },
        { text: "Tie a ___ in the rope.", options: ["knot", "not", "net"] }
      ],
      boss: { name: "Sir Clank", color: "#c0c7d6" }
    },
    {
      id: "two1", title: "Twin Peaks", label: "sun·set", pattern: [],
      forge: ["s-u-n|s-e-t", "c-u-p|c-a-k-e", "r-a-b|b-i-t", "n-a-p|k-i-n", "b-a-s|k-e-t", "p-i-c|n-i-c", "i-n|s-i-d-e", "h-o-t|d-o-g", "b-a-th|t-u-b", "s-u-n|sh-i-n-e"],
      extraTiles: ["a", "e", "i", "o", "u"],
      creatures: ["z-a-n|t-i-p", "bl-e-p|k-i-n", "m-u-f|t-o-b"],
      signals: [
        { text: "We had a ___ in the park.", options: ["picnic", "panic", "pickle"] },
        { text: "The ___ hops in the grass.", options: ["rabbit", "robot", "ribbon"] },
        { text: "Wipe your mouth with a ___.", options: ["napkin", "pumpkin", "nap"] }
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
        { text: "The cow lives on a ___.", options: ["farm", "form", "fan"] },
        { text: "Eat your peas with a ___.", options: ["fork", "fox", "frog"] },
        { text: "Look at the ___ in the sky.", options: ["star", "stir", "stop"] }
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
        { text: "A ___ sang in the tree.", options: ["bird", "bud", "bed"] },
        { text: "It is my ___ to play.", options: ["turn", "torn", "tan"] },
        { text: "Put on a clean ___.", options: ["shirt", "shot", "ship"] }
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
        { text: "The ___ is up at night.", options: ["moon", "man", "mean"] },
        { text: "Eat your soup with a ___.", options: ["spoon", "spin", "span"] },
        { text: "My dog likes to ___ on a bone.", options: ["chew", "chop", "chin"] }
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
        { text: "A big gray ___ is in the sky.", options: ["cloud", "clod", "clap"] },
        { text: "Do not ___ in the library.", options: ["shout", "shut", "shot"] },
        { text: "The ball is ___.", options: ["round", "ran", "rind"] }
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
        { text: "I found a gold ___.", options: ["coin", "cone", "can"] },
        { text: "This ___ is fun to play with.", options: ["toy", "tie", "tray"] },
        { text: "Plant the seed in the ___.", options: ["soil", "sail", "sell"] }
      ],
      boss: { name: "Goldtooth", color: "#f2c94c" }
    },
    {
      id: "two2", title: "Sky Bridge", label: "rain·bow", pattern: [],
      forge: ["r-ai-n|b-ow", "r-ai-n|c-oa-t", "t-ea|p-o-t", "s-ai-l|b-oa-t", "g-ar|d-e-n", "m-ar|k-e-t", "b-ir-th|d-ay", "p-o-p|c-or-n", "c-ar|t-oo-n", "s-i-x|t-ee-n"],
      extraTiles: ["a", "e", "o", "u", "i"],
      creatures: ["z-ar|b-oo-n", "fl-ee|m-or-t", "v-oi|p-a-n"],
      signals: [
        { text: "Put on your ___. It will rain.", options: ["raincoat", "rainbow", "carpet"] },
        { text: "We plant seeds in the ___.", options: ["garden", "market", "carpet"] },
        { text: "I eat ___ at the movies.", options: ["popcorn", "pop", "cartoon"] }
      ],
      boss: { name: "Storm King", color: "#3d6fd6" }
    }
  ]
};
