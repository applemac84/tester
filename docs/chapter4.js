/*
  CHAPTER 4 (DRAFT): eight new levels after Triple Tower.
  Not loaded by the game yet: the Adventure map, chapter themes and boss art
  are built for three chapters and 23 levels, so these go live together with a
  fourth map chapter. To load: add <script src="chapter4.js"></script> after
  words.js (before variety.js) in index.html, and add it to sw.js.

  Same format as words.js: blocks split with "-", word parts with "|".
  Skills, in order:
    24 y as a vowel (fly, happy)     28 -tion (station)
    25 ue, ui (blue, fruit)           29 -ture (picture)
    26 un-, re- (unlock, replay)      30 ph, gh = f (phone, laugh)
    27 -ful, -less (helpful)          31 four-part words (wa·ter·mel·on)
*/
window.GAME_DATA.levels.push(
  {
    id: "y", title: "Sky Sail", label: "y = i, e", pattern: ["y"], sound: "i",
    sounds: { y: "At the end of a short word, y says i, like in fly. At the end of a longer word, y says e, like in happy." },
    forge: ["f-l-y", "c-r-y", "s-k-y", "d-r-y", "t-r-y", "sh-y", "m-y", "s-p-y", "f-r-y",
            "h-a-p|p-y", "f-u-n|n-y", "s-u-n|n-y", "p-u-p|p-y", "b-a|b-y", "c-a-n|d-y", "l-u-ck|y", "s-t-or|m-y"],
    extraTiles: ["ie", "ee", "i", "e", "igh"],
    chains: [["c-r-y", "d-r-y", "f-r-y", "f-l-y", "s-l-y"], ["s-p-y", "s-k-y", "s-l-y"]],
    creatures: ["bl-y", "gr-y", "kr-y", "z-u-n|n-y", "f-l-i-m|p-y", "b-o-n|d-y"],
    signals: [
      { text: "The little bird flapped its wings and began to ___.", options: ["fly", "flip", "fry"] },
      { text: "It rained all day, so the grass was not ___.", options: ["dry", "dye", "drip"] },
      { text: "Everyone laughed because the clown was really ___.", options: ["funny", "funnel", "fungus"] },
      { text: "The baby was tired, so she started to ___.", options: ["cry", "cray", "crab"] }
    ],
    boss: { name: "Nimbus", color: "#7cc6ff" }
  },
  {
    id: "ue", title: "Blue Lagoon", label: "ue ui", pattern: ["ue", "ui"], sound: "oo",
    sounds: { ue: "ue says oo, like in blue. Sometimes it says you, like in rescue.", ui: "ui says oo, like in fruit." },
    forge: ["b-l-ue", "g-l-ue", "c-l-ue", "t-r-ue", "d-ue", "r-e-s|c-ue", "v-a-l|ue", "t-i-s|s-ue",
            "f-r-ui-t", "s-ui-t", "j-ui-ce", "c-r-ui-s-e", "b-r-ui-s-e", "f-ue-l", "c-r-ue-l", "s-ui-t|c-a-s-e"],
    extraTiles: ["oo", "ew", "u", "oa", "ou"],
    chains: [["b-l-ue", "g-l-ue", "c-l-ue"]],
    creatures: ["z-ue", "pl-ui-t", "gr-ue-b", "sn-ui-p", "v-l-ue", "dr-ui-m"],
    signals: [
      { text: "There were no clouds, and the sky was bright ___.", options: ["blue", "blew", "blob"] },
      { text: "I fixed the broken vase with a little ___.", options: ["glue", "glow", "glum"] },
      { text: "For a snack, I ate a bowl of fresh ___.", options: ["fruit", "fruity", "front"] },
      { text: "The firefighter climbed the ladder to make the ___.", options: ["rescue", "rescued", "risky"] }
    ],
    boss: { name: "Slurp", color: "#2fb7c9" }
  },
  {
    id: "unre", title: "Rewind Rapids", label: "un- re-", pattern: ["un", "re"], sound: "un",
    sounds: { un: "un at the front means not, like unhappy, or undo it, like unlock.", re: "re at the front means again, like replay." },
    forge: ["un|l-o-ck", "un|p-a-ck", "un|f-air", "un|z-i-p", "un|k-i-n-d", "un|d-o", "un|t-ie", "un|h-a-p|p-y",
            "re|d-o", "re|p-l-ay", "re|f-i-ll", "re|r-ea-d", "re|u-s-e", "re|wr-i-t-e", "re|p-ai-n-t", "re|t-e-ll"],
    extraTiles: ["in", "ra", "ru", "on", "an"],
    chains: [["un|d-o", "re|d-o"], ["un|p-a-ck", "re|p-a-ck"]],
    creatures: ["un|b-l-o-p", "re|z-i-ck", "un|gr-ee-n-t", "re|s-n-a-p-e", "un|f-l-i-v", "re|v-oo-m"],
    signals: [
      { text: "I took my bag off the bus and started to ___ it.", options: ["unpack", "repack", "unpacked"] },
      { text: "That level was so much fun that I want to ___ it again.", options: ["replay", "unplay", "replayed"] },
      { text: "Cutting in front of everyone in line is ___.", options: ["unfair", "refair", "unfairly"] },
      { text: "My water bottle was empty, so I had to ___ it.", options: ["refill", "unfill", "refilled"] }
    ],
    boss: { name: "Rewind", color: "#ff8a3d" }
  },
  {
    id: "ful", title: "Hopeful Harbor", label: "-ful -less", pattern: ["ful", "less"], sound: "ful",
    sounds: { ful: "ful at the end means full of, like helpful.", less: "less at the end means without, like fearless." },
    forge: ["h-e-l-p|ful", "c-are|ful", "j-oy|ful", "p-l-ay|ful", "th-a-n-k|ful", "h-o-p-e|ful", "u-s-e|ful", "p-ai-n|ful",
            "h-o-p-e|less", "f-ear|less", "u-s-e|less", "s-l-ee-p|less", "p-ai-n|less", "e-n-d|less", "h-ar-m|less", "c-l-ue|less"],
    extraTiles: ["full", "les", "fol", "lis", "fal"],
    creatures: ["z-o-p|ful", "gr-i-m-p|less", "bl-ee-k|ful", "sn-a-r-p|less", "v-oo-m|ful", "pl-i-n-t|less"],
    signals: [
      { text: "Thank you for helping me carry the bags. You are so ___.", options: ["helpful", "helpless", "help"] },
      { text: "The glass might break, so hold it with both hands and be ___.", options: ["careful", "careless", "carefully"] },
      { text: "The brave knight was not afraid of anything. She was ___.", options: ["fearless", "fearful", "fearing"] },
      { text: "The broken pen does not write, so it is ___.", options: ["useless", "useful", "uses"] }
    ],
    boss: { name: "Gloomgrim", color: "#6b7fd6" }
  },
  {
    id: "tion", title: "Station Peak", label: "-tion", pattern: ["tion"], sound: "shun",
    sounds: { tion: "tion says shun, like in station." },
    forge: ["a-c|tion", "m-o|tion", "l-o|tion", "s-t-a|tion", "n-a|tion", "f-r-a-c|tion", "p-or|tion", "v-a|c-a|tion",
            "o-p|tion", "c-au|tion", "f-i-c|tion", "s-e-c|tion", "p-o|tion", "f-r-i-c|tion", "m-e-n|tion", "a-t|t-e-n|tion"],
    extraTiles: ["shun", "sion", "ton", "chun", "tin"],
    creatures: ["z-o|tion", "b-l-e-c|tion", "gr-a-m|tion", "pl-o|tion", "s-n-u-p|tion", "v-i-l|tion"],
    signals: [
      { text: "We waited on the platform for the train to pull into the ___.", options: ["station", "statue", "stitch"] },
      { text: "After swimming, Mom rubbed some sun ___ on my arms.", options: ["lotion", "motion", "lotto"] },
      { text: "This summer, our family is going on a long ___.", options: ["vacation", "location", "vacuum"] },
      { text: "The wizard stirred the bubbling pot and made a magic ___.", options: ["potion", "lotion", "motion"] }
    ],
    boss: { name: "Static", color: "#f2c230" }
  },
  {
    id: "ture", title: "Nature Trail", label: "-ture", pattern: ["ture"], sound: "cher",
    sounds: { ture: "ture says cher, like in picture." },
    forge: ["p-i-c|ture", "n-a|ture", "f-u|ture", "c-a-p|ture", "m-i-x|ture", "c-r-ea|ture", "t-e-x|ture", "a-d|v-e-n|ture",
            "m-oi-s|ture", "f-ur|n-i|ture", "p-a-s|ture", "s-c-u-l-p|ture", "l-e-c|ture", "p-o-s|ture", "f-ea|ture", "s-i-g|n-a|ture"],
    extraTiles: ["cher", "chur", "tur", "tuer", "ter"],
    creatures: ["z-i-p|ture", "b-l-o|ture", "gr-u-n|ture", "pl-a-m|ture", "sn-e|ture", "v-o-x|ture"],
    signals: [
      { text: "I used my crayons to draw a ___ of my house.", options: ["picture", "pictured", "pitch"] },
      { text: "We went for a walk in the woods to look at ___.", options: ["nature", "natural", "nation"] },
      { text: "A strange little ___ was hiding under the rock.", options: ["creature", "create", "cream"] },
      { text: "The pirates sailed off on a wild ___ to find the treasure.", options: ["adventure", "advent", "adverb"] }
    ],
    boss: { name: "Creaturo", color: "#4cbf6a" }
  },
  {
    id: "ph", title: "Phantom Falls", label: "ph gh", pattern: ["ph", "gh"], sound: "f",
    sounds: { ph: "ph says f, like in phone.", gh: "Here gh says f, like in laugh." },
    forge: ["ph-o-n-e", "ph-o|t-o", "g-r-a-ph", "d-o-l|ph-i-n", "t-r-o|ph-y", "a-l|ph-a|b-e-t", "e-l|e|ph-a-n-t", "ph-a-n|t-o-m",
            "ph-a-s-e", "n-e-ph|e-w", "g-r-a-ph-s", "l-au-gh", "t-ou-gh", "r-ou-gh", "e|n-ou-gh"],
    extraTiles: ["f", "ff", "p", "h", "th"],
    chains: [["t-ou-gh", "r-ou-gh"]],
    creatures: ["ph-o-b", "gr-a-ph-t", "z-ou-gh", "ph-l-i-m", "sn-ou-gh", "ph-r-u-n-d"],
    signals: [
      { text: "When it started to ring, I answered the ___.", options: ["phone", "photo", "pony"] },
      { text: "The joke was so silly that everyone started to ___.", options: ["laugh", "lap", "launch"] },
      { text: "A playful ___ jumped out of the water and splashed us.", options: ["dolphin", "doll", "diving"] },
      { text: "After the big game, the winning team got a shiny ___.", options: ["trophy", "trapped", "trip"] }
    ],
    boss: { name: "Phantom", color: "#9a6bff" }
  },
  {
    id: "four", title: "Colossus Keep", label: "wa·ter·mel·on", pattern: [],
    forge: ["w-a|t-er|m-e-l|o-n", "c-a-t|er|p-i-l|l-ar", "a-l|l-i|g-a|t-or", "h-e-l|i|c-o-p|t-er", "c-a-l|c-u|l-a|t-or",
            "m-a-c|a|r-o|n-i", "e-l|e|v-a|t-or", "e-v|er|y|th-i-ng", "a-c|t-i|v-i|t-y", "ar|m-a|d-i-l|l-o"],
    extraTiles: ["a", "e", "o", "er", "or"],
    creatures: ["z-a|b-i|d-o|l-u-m", "m-o|f-e|l-a|t-i-n", "p-i|t-o|n-a|g-u-b", "d-a-z|o|f-i-n|b-o-p", "l-u|p-i|t-o-n|z-a"],
    signals: [
      { text: "On a hot day, we ate a big, juicy slice of ___.", options: ["watermelon", "waterfall", "waterproof"] },
      { text: "The fuzzy green ___ crawled slowly up the leaf.", options: ["caterpillar", "calculator", "cartoon"] },
      { text: "We pressed the button and rode the ___ up to the tenth floor.", options: ["elevator", "elephant", "alligator"] },
      { text: "The ___ spun its blades and lifted into the sky.", options: ["helicopter", "hamburger", "harmonica"] }
    ],
    boss: { name: "Colossus", color: "#d64f6b" }
  }
);
