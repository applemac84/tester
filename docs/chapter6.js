/*
  CHAPTER 6 (DRAFT) · The Forgotten Wilds: eight levels after Chapter 5.
  Not loaded by the game yet (needs a sixth map chapter, theme, boss art,
  Vault cards and recordings). Load after chapter5.js.
  Skills: open syllables · -or/-ar say er · stacked endings · pre-/sub-/over- ·
          word roots (tele, graph, port, auto) · -ous · ough/augh · five-part words
*/
window.GAME_DATA.levels.push(
  {
    id: "open", title: "Raptor Ridge", label: "ti·ger", pattern: [],
    sound: "When the first part ends with a vowel, the vowel says its name, like ti in tiger.",
    forge: ["t-i|g-er", "r-o|b-o-t", "m-u|s-i-c", "p-a|p-er", "b-a|c-o-n", "s-i|l-e-n-t", "p-i|l-o-t", "m-o|m-e-n-t",
            "h-u|m-a-n", "z-e|r-o", "t-u|l-i-p", "s-p-i|d-er", "o|p-e-n", "e|v-e-n", "c-r-a|t-er", "s-o|f-a"],
    extraTiles: ["a", "e", "i", "o", "u"],
    creatures: ["z-o|b-i-t", "m-e|f-u-n", "pl-a|v-o-t", "s-u|k-e-m", "d-i|r-o-p", "v-o|l-u-n"],
    signals: [
      { text: "The orange ___ has black stripes.", options: ["tiger", "tigers", "ticker"] },
      { text: "I wrote a letter on a clean sheet of ___.", options: ["paper", "pepper", "piper"] },
      { text: "The ___ flew the plane safely to the airport.", options: ["pilot", "pillow", "pilots"] },
      { text: "Nobody made a sound. The room was totally ___.", options: ["silent", "salad", "silence"] }
    ],
    boss: { name: "Raptor Rex", color: "#7ac943" }
  },
  {
    id: "orar", title: "Tusk Canyon", label: "-or -ar = er", pattern: ["or", "ar"], sound: "er",
    sounds: { or: "At the end of a longer word, or says er, like doctor.", ar: "At the end of a longer word, ar says er, like dollar." },
    forge: ["d-o-c|t-or", "a-c|t-or", "s-ai|l-or", "v-i-s|i|t-or", "m-o|t-or", "c-o|l-or", "m-i-r|r-or", "e-r|r-or",
            "f-l-a|v-or", "d-o-l|l-ar", "c-o-l|l-ar", "c-e-l|l-ar", "p-o|l-ar", "s-o|l-ar", "g-r-a-m|m-ar", "s-u|g-ar"],
    extraTiles: ["er", "ur", "ir", "ore", "are"],
    creatures: ["z-o-p|t-or", "bl-i-n|ar", "gr-u|d-or", "pl-e-m|ar", "sn-a|v-or", "v-i-k|m-ar"],
    signals: [
      { text: "When I was sick, I went to see the ___.", options: ["doctor", "dollar", "docker"] },
      { text: "I paid one ___ for the candy bar.", options: ["dollar", "doctor", "collar"] },
      { text: "She brushed her hair and looked in the ___.", options: ["mirror", "error", "mirth"] },
      { text: "I stirred a spoonful of ___ into my tea.", options: ["sugar", "solar", "sailor"] }
    ],
    boss: { name: "Tusker", color: "#c98b4a" }
  },
  {
    id: "stack", title: "Stomp Valley", label: "care·ful·ly", pattern: ["ful", "less", "ly", "ness"], sound: "",
    sounds: { ful: "ful means full of.", less: "less means without.", ly: "ly tells how.", ness: "ness makes a thing." },
    forge: ["c-are|ful|ly", "h-o-p-e|ful|ly", "th-a-n-k|ful|ly", "p-ea-ce|ful|ly", "j-oy|ful|ly", "p-l-ay|ful|ly", "u-s-e|ful|ness", "f-or|g-e-t|ful|ness",
            "h-e-l-p|less|ness", "c-are|less|ness", "s-l-ee-p|less|ness", "f-ear|less|ly", "h-o-p-e|less|ly", "p-ai-n|less|ly", "e-n-d|less|ly", "h-ar-m|less|ly"],
    extraTiles: ["full", "les", "lee", "nes", "fly"],
    creatures: ["z-o-p|ful|ly", "gr-i-n-k|less|ly", "bl-ee-m|ful|ness", "sn-a-r-p|less|ness"],
    signals: [
      { text: "She carried the eggs ___ so they would not break.", options: ["carefully", "carelessly", "careful"] },
      { text: "The happy puppy wagged its tail ___.", options: ["joyfully", "joyless", "joyful"] },
      { text: "The lost kitten cried ___ in the rain.", options: ["helplessly", "helpful", "helping"] },
      { text: "We sat ___ by the lake and watched the sunset.", options: ["peacefully", "peaceful", "pieces"] }
    ],
    boss: { name: "Stompasaurus", color: "#9a7b5a" }
  },
  {
    id: "presub", title: "Overgrowth Falls", label: "pre- sub- over-", pattern: ["pre", "sub", "over"], sound: "",
    sounds: { pre: "pre at the front means before, like preheat.", sub: "sub at the front means under, like subway.", over: "over at the front means too much or above, like oversleep." },
    forge: ["pre|h-ea-t", "pre|t-e-s-t", "pre|p-ay", "pre|s-e-t", "pre|m-a-d-e", "sub|w-ay", "sub|m-a|r-i-n-e", "sub|t-r-a-c-t",
            "sub|z-e|r-o", "over|j-oy-ed", "over|s-l-ee-p", "over|c-oa-t", "over|t-i-m-e", "over|h-ea-d", "over|f-l-ow", "over|l-oo-k"],
    extraTiles: ["per", "sob", "ever", "pro", "sup"],
    creatures: ["pre|bl-o-k", "sub|gr-i-m", "over|z-a-p", "pre|sn-ee-t", "sub|v-o-l", "over|pl-u-m"],
    signals: [
      { text: "Before you bake the cookies, you need to ___ the oven.", options: ["preheat", "overheat", "subheat"] },
      { text: "We rode the ___ under the city to get to the museum.", options: ["subway", "overway", "preway"] },
      { text: "My alarm did not ring, so I ___ and missed the bus.", options: ["overslept", "presleep", "subslept"] },
      { text: "The ___ dove deep under the ocean.", options: ["submarine", "overmarine", "premarine"] }
    ],
    boss: { name: "Overgrowth", color: "#3fa36b" }
  },
  {
    id: "roots", title: "Fossil Station", label: "tele graph port", pattern: ["tele", "graph", "port", "auto"], sound: "",
    sounds: { tele: "tele means far, like telephone.", graph: "graph means write or draw, like autograph.",
              port: "port means carry, like transport.", auto: "auto means self, like autograph." },
    forge: ["tele|ph-o-n-e", "tele|s-c-o-p-e", "tele|v-i|sion", "tele|g-r-a-m", "auto|graph", "ph-o|t-o|graph", "p-a|r-a|graph", "auto|m-a|t-i-c",
            "auto|p-i|l-o-t", "t-r-a-n-s|port", "s-u-p|port", "re|port", "air|port", "p-a-s-s|port", "e-x|port", "i-m|port"],
    extraTiles: ["tell", "graf", "pert", "otto", "tel"],
    creatures: ["tele|z-o-p", "auto|bl-i-n", "graph|o-m", "port|ee-k", "tele|gr-u-b", "auto|sn-a-f"],
    signals: [
      { text: "I called my grandma on the ___.", options: ["telephone", "telescope", "television"] },
      { text: "At night, we looked at the stars through a ___.", options: ["telescope", "telephone", "telegram"] },
      { text: "The famous player signed his ___ on my ball.", options: ["autograph", "autopilot", "paragraph"] },
      { text: "We drove to the ___ to catch our plane.", options: ["airport", "passport", "report"] }
    ],
    boss: { name: "Ptero Prime", color: "#5aa9c9" }
  },
  {
    id: "ous", title: "Enormous Jungle", label: "-ous", pattern: ["ous"], sound: "us",
    sounds: { ous: "ous says us, like in famous." },
    forge: ["f-a|m-ous", "d-a-n|g-er|ous", "e|n-or|m-ous", "j-oy|ous", "n-er|v-ous", "c-u|r-i|ous", "j-ea-l|ous", "f-a-b|u|l-ous",
            "m-ar|v-e-l|ous", "p-oi|s-o-n|ous", "h-u|m-or|ous", "m-o-n|s-t-r-ous", "v-a|r-i|ous", "s-er|i|ous", "g-l-or|i|ous", "m-y-s|t-er|i|ous"],
    extraTiles: ["us", "ose", "oss", "eous", "uss"],
    creatures: ["z-o|b-ous", "gr-i-m|p-ous", "bl-a|f-ous", "pl-e|n-ous", "sn-u-r|t-ous", "v-o|n-i|ous"],
    signals: [
      { text: "Everyone knew the movie star. She was very ___.", options: ["famous", "fame", "family"] },
      { text: "The whale was the biggest animal we saw. It was ___.", options: ["enormous", "normal", "enormously"] },
      { text: "Do not touch that snake. It is ___.", options: ["dangerous", "danger", "dangerously"] },
      { text: "The kitten was ___ about the box and climbed inside.", options: ["curious", "cure", "curiously"] }
    ],
    boss: { name: "Enormo", color: "#e05a3a" }
  },
  {
    id: "ough", title: "Thought Swamp", label: "ough augh", pattern: ["ough", "augh"], sound: "",
    sounds: { ough: "ough is tricky. It can say o like though, oo like through, or aw like thought.", augh: "augh says aw, like caught." },
    forge: ["th-ough", "th-r-ough", "th-ough-t", "b-r-ough-t", "f-ough-t", "b-ough-t", "d-ough", "al|th-ough",
            "c-augh-t", "t-augh-t", "d-augh|t-er", "n-augh|t-y", "th-ough-t|ful", "s-ough-t", "th-ough-t|less"],
    extraTiles: ["aw", "oo", "ow", "ou", "au"],
    chains: [["b-ough-t", "f-ough-t", "s-ough-t"], ["c-augh-t", "t-augh-t"]],
    creatures: ["z-ough-t", "gr-augh-t", "bl-ough", "sn-augh-t"],
    signals: [
      { text: "We walked ___ the dark tunnel to the other side.", options: ["through", "though", "thought"] },
      { text: "I ___ a new toy with my birthday money.", options: ["bought", "bough", "bout"] },
      { text: "She threw the ball and I ___ it with one hand.", options: ["caught", "cough", "couch"] },
      { text: "Our teacher ___ us how to add big numbers.", options: ["taught", "tough", "thought"] }
    ],
    boss: { name: "Thoughtosaur", color: "#6b8f3a" }
  },
  {
    id: "five", title: "Titan Peak", label: "hip·po·pot·a·mus", pattern: [],
    forge: ["h-i-p|p-o|p-o-t|a|m-u-s", "r-e|f-r-i-g|er|a|t-or", "i|m-a-g|i|n-a|tion", "v-o|c-a-b|u|l-ar|y", "au|d-i|t-or|i|u-m",
            "p-er|s-o-n|a-l|i|t-y", "o-p|p-or|t-u|n-i|t-y", "u|n-i|v-er|s-i|t-y", "e|l-e-c|t-r-i-c|i|t-y", "or|g-a-n|i|z-a|tion", "e-x|a-m|i|n-a|tion"],
    extraTiles: ["a", "e", "i", "o", "er"],
    creatures: ["z-o|b-i|d-o|l-u|m-o-p", "m-e|f-a|l-o|t-i|n-u-s", "p-i|t-o|n-a|g-u|b-e-l"],
    signals: [
      { text: "Put the milk back in the ___ so it stays cold.", options: ["refrigerator", "hippopotamus", "vocabulary"] },
      { text: "A big gray ___ was swimming in the muddy river.", options: ["hippopotamus", "imagination", "auditorium"] },
      { text: "Use your ___ to make up a story about a dragon.", options: ["imagination", "electricity", "opportunity"] },
      { text: "The lights went out because there was no ___.", options: ["electricity", "personality", "university"] }
    ],
    boss: { name: "Hippopotamonster", color: "#7d5cff" }
  }
);
