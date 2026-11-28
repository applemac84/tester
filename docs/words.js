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
  boss: { seconds: 60, hp: 100, hpPerLevel: 5, damage: 20, healPerSecond: 1.2, strikes: 3 },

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
    }
  ]
};
