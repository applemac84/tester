/*
  MORE VARIETY: extra words, word chains and made-up creatures for every level,
  so replays don't repeat the same words. Loaded after words.js; it only adds.
  Same format as words.js: blocks split with "-", parts with "|".
  Each chain changes exactly one block per step (checked by a test).
*/
(() => {
  const MORE = {
    a_e: { forge: ["b-a-k-e", "l-a-n-e", "c-a-v-e", "w-a-v-e", "s-a-f-e", "sh-a-d-e", "g-a-t-e", "s-n-a-k-e"],
      chains: [["g-a-t-e", "l-a-t-e", "l-a-k-e", "b-a-k-e", "b-a-s-e"], ["c-a-p-e", "c-a-v-e", "w-a-v-e", "w-a-d-e", "f-a-d-e"]],
      creatures: ["tr-a-m-e", "j-a-b-e", "sk-a-v-e"] },
    i_e: { forge: ["h-i-k-e", "d-i-v-e", "r-i-d-e", "w-i-d-e", "p-i-n-e", "m-i-l-e", "s-p-i-n-e", "wh-i-t-e"],
      chains: [["d-i-v-e", "h-i-v-e", "h-i-k-e", "l-i-k-e", "l-i-n-e"], ["r-i-d-e", "w-i-d-e", "w-i-p-e", "p-i-p-e", "p-i-n-e"]],
      creatures: ["bl-i-b-e", "g-i-f-e", "tr-i-l-e"] },
    o_e: { forge: ["c-o-n-e", "h-o-l-e", "p-o-l-e", "n-o-s-e", "r-o-s-e", "j-o-k-e", "m-u-l-e", "f-l-u-t-e"],
      chains: [["n-o-s-e", "r-o-s-e", "r-o-p-e", "h-o-p-e", "h-o-l-e"], ["c-u-b-e", "t-u-b-e", "t-u-n-e", "d-u-n-e", "d-u-k-e"]],
      creatures: ["v-o-m-e", "sn-u-b-e", "bl-o-t-e"] },
    ai: { forge: ["p-ai-n-t", "s-n-ai-l", "t-r-ai-n", "w-ai-t", "m-ai-l", "s-t-ay", "g-r-ay", "c-l-ay"],
      chains: [["m-ai-l", "s-ai-l", "s-ai-d", "p-ai-d", "r-ai-d"], ["d-ay", "s-ay", "p-ay", "w-ay", "h-ay"]],
      creatures: ["gr-ai-b", "z-ay", "fl-ai-m"] },
    ee: { forge: ["s-l-ee-p", "g-r-ee-n", "b-ee", "q-u-ee-n", "r-ea-d", "b-ea-ch", "s-ea-t", "ea-t"],
      chains: [["s-ea-t", "m-ea-t", "m-ea-l", "s-ea-l", "s-ea-m"], ["b-ee-f", "r-ee-f", "r-ee-d", "f-ee-d", "f-ee-t"]],
      creatures: ["fr-ee-b", "j-ea-p", "sk-ee-n"] },
    oa: { forge: ["g-oa-t", "r-oa-d", "s-oa-p", "t-oa-d", "f-l-oa-t", "g-r-ow", "b-l-ow", "sh-ow"],
      chains: [["r-oa-d", "t-oa-d", "l-oa-d", "l-oa-f", "l-oa-n"], ["r-ow", "m-ow", "t-ow", "l-ow"]],
      creatures: ["z-oa-b", "m-oa-g", "sn-oa-t"] },
    igh: { forge: ["r-igh-t", "m-igh-t", "s-igh", "th-igh", "b-r-igh-t", "f-l-igh-t", "f-r-igh-t", "s-l-igh-t"],
      chains: [["b-r-igh-t", "f-r-igh-t", "f-l-igh-t", "s-l-igh-t"]],
      creatures: ["pl-igh-n", "v-igh-t", "sn-igh"] },
    kn: { forge: ["kn-i-f-e", "kn-ee-l", "kn-ow", "kn-i-t", "wr-e-ck", "wr-e-n", "wr-o-t-e", "kn-e-l-t"],
      chains: [["wr-e-n", "wr-e-ck", "n-e-ck", "p-e-ck", "p-i-ck"]],
      creatures: ["kn-u-g", "wr-a-b", "kn-i-p"] },
    two1: { forge: ["m-u-f|f-i-n", "k-i-t|t-e-n", "p-u-p|p-e-t", "c-a-b|i-n", "w-i-n|d-ow", "b-u-t|t-o-n", "d-e-n|t-i-s-t", "h-e-l|m-e-t"],
      creatures: ["s-a-b|t-o-p", "d-r-i-m|l-e-t", "p-o-n|d-i-x"] },
    ar: { forge: ["b-ar-n", "ar-m", "y-ar-d", "sh-ar-k", "h-or-n", "p-or-ch", "sh-or-t", "f-or-t"],
      chains: [["b-ar-n", "y-ar-n", "y-ar-d", "h-ar-d", "h-ar-m"], ["p-or-t", "f-or-t", "f-or-k", "c-or-k", "c-or-n"]],
      creatures: ["gl-ar-b", "fr-or-p", "z-or-n"] },
    er: { forge: ["f-ir-s-t", "d-ir-t", "c-ur-l", "n-ur-s-e", "h-er-d", "t-er-m", "s-k-ir-t", "b-ur-s-t"],
      creatures: ["pl-ir-b", "gr-ur-t", "z-er-k"] },
    oo: { forge: ["b-oo-t", "r-oo-f", "p-oo-l", "t-oo-l", "f-l-ew", "b-l-ew", "d-r-ew", "s-t-ew"],
      chains: [["p-oo-l", "t-oo-l", "t-oo-th", "b-oo-th", "b-oo-t"], ["f-l-ew", "b-l-ew", "b-r-ew", "d-r-ew", "c-r-ew"]],
      creatures: ["sn-oo-k", "z-oo-b", "gr-ew-t"] },
    ou: { forge: ["m-ou-s-e", "c-ou-ch", "p-ou-ch", "s-ou-th", "g-r-ow-l", "f-r-ow-n", "c-l-ow-n", "h-ow"],
      chains: [["c-ou-ch", "p-ou-ch", "p-ou-t", "sh-ou-t"], ["h-ow", "n-ow", "c-ow", "w-ow"]],
      creatures: ["m-ou-b", "pl-ou-m", "gr-ow-b"] },
    oi: { forge: ["c-oi-l", "m-oi-s-t", "s-p-oi-l", "n-oi-s-e", "ch-oi-ce", "s-oy", "t-oi-l", "f-oi-l"],
      chains: [["b-oy", "t-oy", "s-oy", "j-oy"]],
      creatures: ["gl-oi-t", "v-oy-n", "br-oi-b"] },
    two2: { forge: ["s-n-ow|m-a-n", "s-ea|sh-e-ll", "f-oo-t|b-a-ll", "m-oo-n|l-igh-t", "r-ai-n|d-r-o-p", "s-t-ar|f-i-sh", "t-ea|c-u-p", "b-e-d|r-oo-m"],
      creatures: ["f-ar|b-ee-n", "sn-oo|k-ai-t", "bl-ow|t-i-m"] },
    aw: { forge: ["c-r-aw-l", "d-aw-n", "f-aw-n", "j-aw", "r-aw", "l-au-n-ch", "f-au-l-t", "p-au-s-e"],
      chains: [["d-aw-n", "f-aw-n", "y-aw-n", "l-aw-n"]],
      creatures: ["gl-aw-t", "z-au-p", "br-aw-m"] },
    air: { forge: ["sc-are", "st-are", "gl-are", "fl-are", "r-are", "m-are", "l-air", "h-are"],
      chains: [["c-are", "d-are", "b-are", "r-are", "m-are"]],
      creatures: ["pl-air", "gr-are", "z-ear"] },
    soft: { forge: ["ce-ll", "n-i-ce", "d-i-ce", "r-a-ce", "sp-a-ce", "c-a-ge", "st-a-ge", "ge-r-m"],
      chains: [["c-a-ge", "p-a-ge", "w-a-ge", "r-a-ge"]],
      creatures: ["ce-b", "cy-n"] },   // "gip" removed: with a soft g it sounds like a slur
    le: { forge: ["b-u-b|b-le", "p-u-r|p-le", "n-ee|d-le", "t-i-c|k-le", "w-o-b|b-le", "h-a-n|d-le", "r-i-d|d-le", "s-a-d|d-le"],
      creatures: ["m-u-b|b-le", "f-i-n|g-le", "z-o-t|t-le"] },
    ed: { forge: ["r-e-s-t-ed", "l-oo-k-ed", "p-l-a-n-t-ed", "f-i-x-ed", "y-e-ll-ed", "s-p-i-ll-ed", "p-u-ll-ed", "h-u-n-t-ed"],
      chains: [["r-e-s-t-ed", "n-e-s-t-ed", "t-e-s-t-ed"]],
      creatures: ["fr-a-m-p-ed", "z-i-ll-ed", "v-o-n-k-ed"] },
    ing: { forge: ["r-e-s-t-ing", "l-oo-k-ing", "f-i-x-ing", "y-e-ll-ing", "s-w-i-m|m-ing", "h-o-p|p-ing", "r-ea-d-ing", "p-l-a-n-t-ing"],
      chains: [["r-e-s-t-ing", "t-e-s-t-ing", "n-e-s-t-ing"]],
      creatures: ["z-i-ll-ing", "v-o-n-k-ing", "z-o-p|p-ing"] },
    ly: { forge: ["s-l-ow-ly", "g-l-a-d-ly", "n-ea-t-ly", "c-l-ea-r-ly", "s-o-f-t-er", "d-ar-k-er", "l-o-ng-er", "s-m-a-ll-er"],
      creatures: ["fl-u-n-k-ly", "gr-i-m-p-er", "z-o-t-ly"] },
    three: { forge: ["d-i|n-o|s-au-r", "c-o-m|p-u|t-er", "h-o-s|p-i|t-a-l", "f-a-n|t-a-s|t-i-c", "a-s|t-r-o|n-au-t", "p-i|a-n|o", "e-l|e|ph-a-n-t", "p-a-r|a|d-e"],
      creatures: ["m-i-n|z-o|b-a-k", "l-u|p-i|t-o-n", "d-a-z|o|f-i-n"] }
  };
  (window.GAME_DATA.levels || []).forEach((lv) => {
    const m = MORE[lv.id];
    if (!m) return;
    lv.forge = lv.forge.concat((m.forge || []).filter((w) => !lv.forge.includes(w)));
    lv.chains = (lv.chain ? [lv.chain] : []).concat(m.chains || []);
    lv.creatures = lv.creatures.concat((m.creatures || []).filter((w) => !lv.creatures.includes(w)));
  });
})();
