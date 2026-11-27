/*
  WORD FORGE — word lists
  ========================
  This is the only file you need to edit to change what gets practised.

  How words are written:
    Split each word into the blocks it should be built from, with dashes.
      "c-a-k-e"    -> 4 blocks: c, a, k, e
      "n-igh-t"    -> 3 blocks: n, igh, t      (teams of letters stay together)
      "kn-igh-t"   -> 3 blocks: kn, igh, t

  Each level has:
    pattern     the spelling pattern it practises. Use "a_e" style for
                silent-e patterns, or the letters themselves ("igh", "ai", "kn").
    sound       what the hint voice says for the pattern sound (e.g. "A" says "ay").
    soundClip   OPTIONAL: a recording you made, e.g. "audio/a_e.m4a".
                If the file is missing, the iPad voice is used instead.
    forge       words to build after hearing them (4 are picked each time)
    extraTiles  decoy blocks mixed in with the real ones
    chain       a word chain; each word changes ONE block from the last
    creatures   made-up words to read aloud (checks real decoding, not memory)
    signals     sentences with a missing word; first option is the right one
    reward      the block earned for finishing the level

  To add a level, copy one of the blocks below, change it, and keep the commas.
  After editing, bump the version number at the top of sw.js so the iPad
  picks up the change.
*/

window.GAME_DATA = {
  levels: [
    {
      id: "a_e",
      title: "Sky Path",
      pattern: "a_e",
      sound: "A",
      soundClip: "audio/a_e.m4a",
      forge: ["c-a-k-e", "g-a-m-e", "t-a-p-e", "l-a-k-e", "n-a-m-e", "g-r-a-p-e", "s-k-a-t-e", "p-l-a-n-e"],
      extraTiles: ["o", "i", "u", "s", "b"],
      chain: ["c-a-k-e", "m-a-k-e", "m-a-d-e", "f-a-d-e", "f-a-m-e"],
      creatures: ["z-a-k-e", "pl-a-m-e", "sn-a-b-e"],
      signals: [
        { text: "The robot ate a big ___.", options: ["cake", "cave", "cak"] },
        { text: "We will ___ on the lake.", options: ["skate", "skat", "state"] },
        { text: "The ___ went up in the sky.", options: ["plane", "plan", "plate"] }
      ],
      reward: { name: "Sky Block", color: "#5ec8f2" }
    },
    {
      id: "i_e",
      title: "Kite Cliffs",
      pattern: "i_e",
      sound: "I",
      soundClip: "audio/i_e.m4a",
      forge: ["b-i-k-e", "k-i-t-e", "t-i-m-e", "l-i-n-e", "s-l-i-d-e", "p-r-i-z-e", "s-m-i-l-e", "f-i-v-e"],
      extraTiles: ["a", "o", "e", "d", "n"],
      chain: ["b-i-k-e", "l-i-k-e", "l-i-m-e", "t-i-m-e", "t-i-d-e"],
      creatures: ["v-i-t-e", "dr-i-m-e", "z-i-b-e"],
      signals: [
        { text: "I ride my ___ to the park.", options: ["bike", "bake", "bik"] },
        { text: "The ___ is red and long.", options: ["slide", "slid", "side"] },
        { text: "He got a ___ for the win.", options: ["prize", "prime", "priz"] }
      ],
      reward: { name: "Kite Block", color: "#f2b84b" }
    },
    {
      id: "o_e",
      title: "Stone Caves",
      pattern: "o_e",
      sound: "O",
      soundClip: "audio/o_e.m4a",
      forge: ["h-o-m-e", "r-o-p-e", "s-t-o-n-e", "b-o-n-e", "n-o-t-e", "s-m-o-k-e", "c-u-b-e", "t-u-n-e"],
      extraTiles: ["a", "i", "e", "l", "d"],
      chain: ["h-o-p-e", "r-o-p-e", "r-o-b-e", "r-o-d-e", "c-o-d-e"],
      creatures: ["gl-o-n-e", "pr-o-k-e"],
      signals: [
        { text: "Climb the ___ to get out.", options: ["rope", "rob", "ripe"] },
        { text: "The cave is made of ___.", options: ["stone", "ston", "stove"] },
        { text: "Go back ___ for dinner.", options: ["home", "hom", "hole"] }
      ],
      reward: { name: "Stone Block", color: "#9aa4b5" }
    },
    {
      id: "igh",
      title: "Night Tower",
      pattern: "igh",
      sound: "I",
      soundClip: "audio/igh.m4a",
      locked: true, // only opens from the parent screen, until the teacher confirms this is the right target
      forge: ["n-igh-t", "l-igh-t", "h-igh", "f-igh-t", "r-igh-t", "m-igh-t", "fl-igh-t", "br-igh-t"],
      extraTiles: ["i", "e", "s", "t", "g"],
      chain: ["n-igh-t", "l-igh-t", "f-igh-t", "s-igh-t", "t-igh-t"],
      creatures: ["z-igh-t", "bl-igh-p"],
      signals: [
        { text: "The tower is very ___.", options: ["high", "hig", "hug"] },
        { text: "Turn on the ___ at night.", options: ["light", "lit", "life"] },
        { text: "The jet took ___ at last.", options: ["flight", "fight", "flit"] }
      ],
      reward: { name: "Night Block", color: "#6b5bd6" }
    }
  ]
};
