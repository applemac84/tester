/*
  CHAPTER 5 (DRAFT) · Neon Overdrive: eight levels after Chapter 4.
  Not loaded by the game yet (needs a fifth map chapter, theme, boss art,
  Vault cards and recordings). Load after chapter4.js.
  Skills: ea says e · silent b/l/t · ou says u or oo · dis-/mis- ·
          -ment/-ness · -sion · -able/-ible · sound-alike words
*/
window.GAME_DATA.levels.push(
  {
    id: "ea2", title: "Thunder Track", label: "ea = e", pattern: ["ea"], sound: "e",
    sounds: { ea: "Here ea says e, like in bread." },
    forge: ["b-r-ea-d", "h-ea-d", "s-p-r-ea-d", "th-r-ea-d", "b-r-ea-th", "d-ea-f", "s-w-ea-t", "r-ea|d-y",
            "s-t-ea|d-y", "h-ea|v-y", "w-ea|th-er", "f-ea|th-er", "l-ea|th-er", "s-w-ea|t-er", "p-l-ea|s-a-n-t", "m-ea-d|o-w"],
    extraTiles: ["ee", "e", "ai", "a", "ay"],
    chains: [["b-r-ea-d", "th-r-ea-d", "d-r-ea-d"]],
    creatures: ["bl-ea-f", "z-ea-d", "sk-ea-th", "gr-ea|d-y", "pl-ea-m", "v-ea|th-er"],
    signals: [
      { text: "I spread butter on a slice of warm ___.", options: ["bread", "breed", "bead"] },
      { text: "Always wear a helmet to protect your ___.", options: ["head", "heed", "heat"] },
      { text: "Look outside and check the ___ before we go.", options: ["weather", "whether", "wither"] },
      { text: "The bird dropped a soft, white ___.", options: ["feather", "father", "feature"] }
    ],
    boss: { name: "Overheat", color: "#ff4fa3" }
  },
  {
    id: "silent", title: "Hush Highway", label: "silent b l t", pattern: ["mb", "lk", "lm", "sten", "stle"], sound: "",
    sounds: { mb: "In mb, the b is quiet, like lamb.", lk: "In lk, the l is quiet, like walk.", lm: "In lm, the l is quiet, like calm.",
              sten: "In sten, the t is quiet, like listen.", stle: "In stle, the t is quiet, like castle." },
    forge: ["l-a-mb", "th-u-mb", "c-l-i-mb", "c-o-mb", "c-r-u-mb", "w-a-lk", "t-a-lk", "ch-a-lk",
            "s-t-a-lk", "c-a-lm", "p-a-lm", "l-i|sten", "f-a|sten", "c-a|stle", "wh-i|stle", "th-i|stle"],
    extraTiles: ["m", "b", "l", "st", "t"],
    chains: [["w-a-lk", "t-a-lk", "ch-a-lk"], ["l-a-mb", "l-i-mb"]],
    creatures: ["z-a-mb", "gr-i-mb", "sn-a-lk", "bl-a-lm", "z-i|sten", "m-u|stle"],
    signals: [
      { text: "A baby sheep is called a ___.", options: ["lamb", "limb", "lame"] },
      { text: "We had to ___ up the steep ladder to the tree house.", options: ["climb", "clam", "crumb"] },
      { text: "Sit still and ___ carefully to the story.", options: ["listen", "lesson", "lisp"] },
      { text: "The king and queen lived in a stone ___.", options: ["castle", "cattle", "cast"] }
    ],
    boss: { name: "Hush", color: "#46e3ff" }
  },
  {
    id: "ou2", title: "Double Drift", label: "ou = u, oo", pattern: ["ou"], sound: "u",
    sounds: { ou: "Here ou says u, like in touch, or oo, like in soup." },
    forge: ["t-ou-ch", "y-ou-ng", "d-ou|b-le", "t-r-ou|b-le", "c-ou|p-le", "c-ou-n|t-r-y", "c-ou|s-i-n",
            "s-ou-p", "g-r-ou-p", "y-ou", "y-ou-th", "c-ou|p-o-n", "t-ou|c-a-n", "t-ou-r|i-s-t"],
    extraTiles: ["ow", "oo", "u", "o", "oa"],
    creatures: ["z-ou-ng", "fr-ou-p", "sn-ou|b-le", "pl-ou-ch", "gr-ou-n|t-y", "v-ou-p"],
    signals: [
      { text: "Do not ___ the hot stove!", options: ["touch", "couch", "tough"] },
      { text: "For lunch, I had a warm bowl of tomato ___.", options: ["soup", "soap", "sour"] },
      { text: "My aunt's son is my ___.", options: ["cousin", "cushion", "causing"] },
      { text: "We worked together in a small ___.", options: ["group", "grape", "grip"] }
    ],
    boss: { name: "Trouble", color: "#b86bff" }
  },
  {
    id: "dismis", title: "Mixup Motorway", label: "dis- mis-", pattern: ["dis", "mis"], sound: "dis",
    sounds: { dis: "dis at the front means not, or the opposite, like dislike.", mis: "mis at the front means wrongly, like misspell." },
    forge: ["dis|l-i-k-e", "dis|a|g-r-ee", "dis|o|b-ey", "dis|c-o|v-er", "dis|t-r-u-s-t", "dis|ar-m", "dis|h-o|n-e-s-t", "dis|c-o-n|n-e-c-t",
            "mis|t-a-k-e", "mis|s-p-e-ll", "mis|p-l-a-ce", "mis|r-ea-d", "mis|m-a-tch", "mis|l-ea-d", "mis|b-e|h-a-v-e", "mis|c-ou-n-t"],
    extraTiles: ["des", "mes", "dos", "mas", "diz"],
    chains: [["mis|r-ea-d", "mis|l-ea-d"]],
    creatures: ["dis|bl-o-p", "mis|z-a-n-t", "dis|gr-ee-m", "mis|fl-o-b", "dis|v-oo-p", "mis|pl-a-tch"],
    signals: [
      { text: "I ___ the taste of olives, so I never eat them.", options: ["dislike", "mislike", "dislikes"] },
      { text: "Oops! I made a ___ on my spelling test.", options: ["mistake", "distake", "mistaken"] },
      { text: "I can't find my shoe. I must have ___ it.", options: ["misplaced", "misplace", "misplacing"] },
      { text: "The puppy would not listen. It liked to ___.", options: ["disobey", "misobey", "disobeys"] }
    ],
    boss: { name: "Mixup", color: "#ffd23f" }
  },
  {
    id: "ment", title: "Nitro Lane", label: "-ment -ness", pattern: ["ment", "ness"], sound: "ment",
    sounds: { ment: "ment at the end makes a thing, like payment.", ness: "ness at the end makes a thing, like kindness." },
    forge: ["p-ay|ment", "m-o|ment", "e-n|j-oy|ment", "a|g-r-ee|ment", "m-o-v-e|ment", "s-t-a-t-e|ment", "a|m-u-s-e|ment", "p-a-v-e|ment",
            "k-i-n-d|ness", "s-a-d|ness", "d-ar-k|ness", "s-i-ck|ness", "h-a-p|p-i|ness", "g-oo-d|ness", "f-i-t|ness", "b-r-igh-t|ness"],
    extraTiles: ["mint", "nes", "mant", "nis", "mend"],
    creatures: ["z-o-p|ment", "bl-ee-k|ness", "gr-u-n|ment", "sn-i-f|ness", "v-oo-m|ment", "pl-a-ck|ness"],
    signals: [
      { text: "Thank you for your ___. Here is your ticket.", options: ["payment", "payness", "paying"] },
      { text: "We could not see anything in the ___ of the cave.", options: ["darkness", "darkment", "darker"] },
      { text: "Helping the old man carry his bags was an act of ___.", options: ["kindness", "kindment", "kindly"] },
      { text: "Wait here for a ___, and I will be right back.", options: ["moment", "momently", "mention"] }
    ],
    boss: { name: "Nitro", color: "#4cff8a" }
  },
  {
    id: "sion", title: "Collision Course", label: "-sion", pattern: ["sion"], sound: "zhun",
    sounds: { sion: "sion says zhun, like in vision, or shun, like in mission." },
    forge: ["v-i|sion", "t-e-l|e|v-i|sion", "m-i-s|sion", "e-x|p-l-o|sion", "c-o-l|l-i|sion", "d-i|v-i|sion", "v-er|sion", "e-x|t-e-n|sion",
            "s-e-s|sion", "i-n|v-a|sion", "c-o-n|f-u|sion", "o-c|c-a|sion", "t-e-n|sion", "m-a-n|sion", "d-e|c-i|sion", "f-u|sion"],
    extraTiles: ["tion", "shun", "zun", "son", "sin"],
    creatures: ["z-o|sion", "bl-i-m|sion", "gr-a|sion", "pl-e-n|sion", "sn-o|sion", "v-u-t|sion"],
    signals: [
      { text: "We watched a funny show on ___.", options: ["television", "telescope", "telephone"] },
      { text: "The rocket blasted off with a loud ___.", options: ["explosion", "explore", "exploded"] },
      { text: "The astronauts were sent on a ___ to the moon.", options: ["mission", "mansion", "missing"] },
      { text: "The rich king lived in a huge ___ with fifty rooms.", options: ["mansion", "mission", "mention"] }
    ],
    boss: { name: "Collision", color: "#ff7a3d" }
  },
  {
    id: "able", title: "Invisible Loop", label: "-able -ible", pattern: ["able", "ible"], sound: "uh-bul",
    sounds: { able: "able at the end means can be, like washable.", ible: "ible at the end also means can be, like visible." },
    forge: ["w-a-sh|able", "r-ea-d|able", "b-r-ea-k|able", "e-n|j-oy|able", "c-o-m|f-or-t|able", "f-i-x|able", "d-r-i-n-k|able", "p-l-ay|able",
            "v-i-s|ible", "p-o-s|s-ible", "t-e-r|r-ible", "h-or|r-ible", "i-n|v-i-s|ible", "e-d|ible", "f-l-e-x|ible", "s-e-n|s-ible"],
    extraTiles: ["abel", "ibel", "ble", "ubble", "abul"],
    creatures: ["z-o-p|able", "gr-i-n-k|ible", "bl-ee|able", "pl-o-r|ible", "sn-a-p|ible", "v-u-n|able"],
    signals: [
      { text: "This shirt is ___, so you can put it in the washer.", options: ["washable", "washer", "washes"] },
      { text: "The ghost was ___, so nobody could see it.", options: ["invisible", "visible", "visit"] },
      { text: "Be careful with the glass bowl. It is ___.", options: ["breakable", "breakfast", "breaks"] },
      { text: "The storm was loud and scary. It was ___.", options: ["terrible", "terror", "terribly"] }
    ],
    boss: { name: "Invisible", color: "#8fa8ff" }
  },
  {
    id: "homo", title: "Mirror Mile", label: "there their", pattern: [], sound: "These words sound alike but are spelled differently. Read the sentence to choose.",
    forge: ["th-ere", "th-eir", "t-wo", "t-oo", "h-ere", "h-ear", "wh-ere", "w-ear",
            "s-ee", "s-ea", "b-ee", "kn-ow", "r-igh-t", "wr-i-t-e", "m-ee-t", "m-ea-t", "f-l-ow-er", "f-l-ou-r"],
    extraTiles: ["air", "ear", "ere", "oo", "ow"],
    chains: [["h-ere", "wh-ere", "th-ere"], ["s-ee", "b-ee"]],
    creatures: ["th-oo-p", "wh-ea-b", "z-ere", "gr-eir", "fl-ou-g", "kn-ee-t"],
    signals: [
      { text: "The kids hung up ___ coats by the door.", options: ["their", "there", "they're"] },
      { text: "I have ___ dogs and one cat.", options: ["two", "too", "to"] },
      { text: "I can ___ the birds singing outside.", options: ["hear", "here", "hair"] },
      { text: "Please ___ your name at the top of the page.", options: ["write", "right", "white"] },
      { text: "The bee buzzed around the pretty ___.", options: ["flower", "flour", "floor"] },
      { text: "Put the box over ___, next to the door.", options: ["there", "their", "they're"] }
    ],
    boss: { name: "Mirrorbot", color: "#c8d0ff" }
  }
);
