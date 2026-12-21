// Chapter 6 audio (Michael): 234 words, 32 sentences, 8 boss intros, 16 sound hints.
// Staged, not loaded yet. Switch on together with chapter6.js: see audio/STAGED-AUDIO.md.
(() => {
  const g = typeof self !== 'undefined' ? self : window;
  (g.WORD_PACKS ||= []).push(
    {"file": "audio/word/pack-ch6-01-v1.bin", "bytes": 434112, "words": [["tiger", 5952], ["music", 6144], ["paper", 5952], ["bacon", 6528], ["silent", 6336], ["human", 6144], ["zero", 5952], ["tulip", 5952], ["spider", 6528], ["open", 6144], ["even", 5952], ["crater", 5760], ["sofa", 6528], ["zobit", 5568], ["mefun", 6336], ["plavot", 6144], ["sukem", 6720], ["dirop", 5952], ["volun", 6144], ["tigers", 6528], ["ticker", 5952], ["has", 5568], ["black", 5184], ["stripes", 6336], ["pepper", 5376], ["piper", 6144], ["letter", 5568], ["sheet", 5760], ["pillow", 4800], ["pilots", 6144], ["safely", 6336], ["airport", 5376], ["salad", 5952], ["silence", 6720], ["totally", 5952], ["doctor", 6720], ["actor", 6528], ["sailor", 5952], ["visitor", 6720], ["motor", 5568], ["colour", 5376], ["mirror", 5568], ["error", 5376], ["flavour", 6528], ["dollar", 5760], ["collar", 5760], ["cellar", 5568], ["polar", 5760], ["solar", 5760], ["grammar", 6336], ["sugar", 5952], ["zoptor", 7296], ["blinar", 6336], ["grudor", 6912], ["plemar", 5760], ["snavor", 6144], ["vikmar", 6336], ["docker", 6720], ["sick", 4224], ["mirth", 5568], ["spoonful", 7104], ["hopefully", 7104], ["thankfully", 7104], ["peacefully", 6528], ["joyfully", 6912], ["playfully", 6528], ["usefulness", 7872], ["forgetfulness", 8448], ["helplessness", 8256], ["carelessness", 7296]]},
    {"file": "audio/word/pack-ch6-02-v1.bin", "bytes": 477696, "words": [["sleeplessness", 8832], ["fearlessly", 7680], ["hopelessly", 7680], ["painlessly", 7296], ["endlessly", 7104], ["harmlessly", 7872], ["zopfully", 7104], ["grinklessly", 7872], ["bleemfulness", 8064], ["snarplessness", 8640], ["carelessly", 7104], ["carried", 5760], ["eggs", 5376], ["they", 4800], ["joyless", 6528], ["helplessly", 7872], ["lost", 5952], ["cried", 6144], ["peaceful", 6144], ["pieces", 6720], ["preheat", 6336], ["pretest", 6528], ["prepay", 6336], ["preset", 5760], ["premade", 6336], ["subway", 6144], ["submarine", 6912], ["subtract", 7296], ["subzero", 7488], ["overjoyed", 7680], ["oversleep", 7680], ["overcoat", 7488], ["overtime", 7680], ["overhead", 7104], ["overflow", 7296], ["overlook", 6720], ["preblok", 6528], ["subgrim", 6528], ["overzap", 6912], ["presneet", 6528], ["subvol", 6912], ["overplum", 7296], ["overheat", 7488], ["subheat", 6720], ["need", 5952], ["oven", 5184], ["overway", 6912], ["preway", 6144], ["get", 4992], ["museum", 7680], ["overslept", 7488], ["presleep", 6336], ["subslept", 6912], ["alarm", 6336], ["did", 5376], ["missed", 5376], ["overmarine", 8640], ["premarine", 6912], ["dove", 5568], ["deep", 4992], ["ocean", 6144], ["telegram", 7104], ["autograph", 7296], ["photograph", 7488], ["paragraph", 7104], ["automatic", 7488], ["autopilot", 8256], ["transport", 6912], ["support", 6720], ["report", 6144]]},
    {"file": "audio/word/pack-ch6-03-v1.bin", "bytes": 435264, "words": [["passport", 7296], ["export", 6912], ["import", 6912], ["telezop", 5952], ["autoblin", 7296], ["graphom", 6528], ["porteek", 6720], ["telegrub", 6912], ["autosnaf", 8064], ["stars", 6720], ["through", 5952], ["famous", 6144], ["player", 5376], ["signed", 5952], ["drove", 5952], ["dangerous", 7680], ["enormous", 6912], ["joyous", 6336], ["nervous", 6336], ["curious", 6912], ["jealous", 6144], ["fabulous", 7104], ["marvellous", 7104], ["poisonous", 7296], ["humorous", 6912], ["monstrous", 7872], ["various", 6720], ["serious", 6720], ["glorious", 7296], ["mysterious", 8448], ["zobous", 6528], ["grimpous", 6720], ["blafous", 6720], ["plenous", 6144], ["snurtous", 6528], ["vonious", 6528], ["movie", 5760], ["normal", 5760], ["enormously", 7680], ["whale", 4608], ["biggest", 5952], ["danger", 6720], ["dangerously", 8448], ["cure", 4992], ["curiously", 7680], ["about", 5952], ["though", 4992], ["thought", 4224], ["brought", 4992], ["fought", 5376], ["bought", 5184], ["dough", 5184], ["although", 6528], ["caught", 4992], ["taught", 3840], ["daughter", 5568], ["naughty", 5760], ["thoughtful", 6528], ["sought", 5568], ["thoughtless", 7104], ["zought", 4992], ["graught", 5568], ["blough", 4992], ["snaught", 5376], ["tunnel", 5568], ["other", 4032], ["side", 5952], ["bough", 4992], ["bout", 5184], ["money", 5568]]},
    {"file": "audio/word/pack-ch6-04-v1.bin", "bytes": 179520, "words": [["cough", 4992], ["threw", 5952], ["hand", 5760], ["add", 4608], ["numbers", 6720], ["hippopotamus", 8640], ["refrigerator", 9792], ["imagination", 9216], ["vocabulary", 9408], ["auditorium", 8064], ["personality", 8064], ["opportunity", 7872], ["university", 8448], ["electricity", 8832], ["organization", 8832], ["examination", 9408], ["zobidolumop", 9024], ["mefalotinus", 9024], ["pitonagubel", 8640], ["stays", 6528], ["muddy", 5376], ["river", 4800], ["use", 5760], ["lights", 5760]]}
  );
  Object.assign(g.SENTENCES ||= {}, {
    "The orange tiger has black stripes.": ["audio/sentence/open-1.mp3", [40, 181, 630, 1025, 1382, 1681]],
    "I wrote a letter on a clean sheet of paper.": ["audio/sentence/open-2.mp3", [40, 258, 532, 726, 999, 1223, 1416, 1713, 2004, 2151]],
    "The pilot flew the plane safely to the airport.": ["audio/sentence/open-3.mp3", [40, 187, 506, 876, 1022, 1395, 1830, 2112, 2259]],
    "Nobody made a sound. The room was totally silent.": ["audio/sentence/open-4.mp3", [40, 457, 667, 891, 1850, 1992, 2347, 2646, 3021]],
    "When I was sick, I went to see the doctor.": ["audio/sentence/orar-1.mp3", [40, 255, 470, 691, 886, 1101, 1352, 1555, 1798, 1903]],
    "I paid one dollar for the candy bar.": ["audio/sentence/orar-2.mp3", [40, 294, 498, 765, 1076, 1379, 1504, 1857]],
    "She brushed her hair and looked in the mirror.": ["audio/sentence/orar-3.mp3", [50, 274, 522, 708, 962, 1172, 1417, 1639, 1746]],
    "I stirred a spoonful of sugar into my tea.": ["audio/sentence/orar-4.mp3", [40, 277, 612, 824, 1209, 1371, 1669, 1878, 2135]],
    "She carried the eggs carefully so they would not break.": ["audio/sentence/stack-1.mp3", [40, 318, 671, 804, 1122, 1532, 1849, 2125, 2418, 2763]],
    "The happy puppy wagged its tail joyfully.": ["audio/sentence/stack-2.mp3", [40, 196, 623, 1024, 1418, 1659, 2007]],
    "The lost kitten cried helplessly in the rain.": ["audio/sentence/stack-3.mp3", [40, 171, 468, 826, 1193, 1698, 1967, 2098]],
    "We sat peacefully by the lake and watched the sunset.": ["audio/sentence/stack-4.mp3", [40, 326, 573, 990, 1291, 1429, 1729, 1997, 2374, 2512]],
    "Before you bake the cookies, you need to preheat the oven.": ["audio/sentence/presub-1.mp3", [40, 492, 803, 1126, 1269, 1642, 1953, 2352, 2628, 3026, 3169]],
    "We rode the subway under the city to get to the museum.": ["audio/sentence/presub-2.mp3", [40, 330, 603, 742, 1139, 1471, 1610, 1959, 2228, 2512, 2780, 2920]],
    "My alarm did not ring, so I overslept and missed the bus.": ["audio/sentence/presub-3.mp3", [40, 353, 734, 1076, 1442, 1755, 2091, 2380, 2885, 3160, 3508, 3649]],
    "The submarine dove deep under the ocean.": ["audio/sentence/presub-4.mp3", [60, 221, 740, 1155, 1500, 1883, 2044]],
    "I called my grandma on the telephone.": ["audio/sentence/roots-1.mp3", [40, 322, 617, 923, 1390, 1679, 1817]],
    "At night, we looked at the stars through a telescope.": ["audio/sentence/roots-2.mp3", [40, 189, 491, 756, 1047, 1197, 1324, 1732, 2078, 2309]],
    "The famous player signed his autograph on my ball.": ["audio/sentence/roots-3.mp3", [40, 177, 547, 881, 1258, 1589, 2078, 2365, 2668]],
    "We drove to the airport to catch our plane.": ["audio/sentence/roots-4.mp3", [40, 289, 632, 863, 983, 1254, 1485, 1761, 2015]],
    "Everyone knew the movie star. She was very famous.": ["audio/sentence/ous-1.mp3", [40, 504, 872, 1030, 1441, 1868, 2198, 2529, 2924]],
    "The whale was the biggest animal we saw. It was enormous.": ["audio/sentence/ous-2.mp3", [40, 218, 545, 919, 1097, 1537, 1989, 2360, 2779, 2981, 3355]],
    "Do not touch that snake. It is dangerous.": ["audio/sentence/ous-3.mp3", [40, 302, 595, 851, 1045, 1760, 1940, 2184]],
    "The kitten was curious about the box and climbed inside.": ["audio/sentence/ous-4.mp3", [50, 189, 568, 859, 1317, 1661, 1800, 2165, 2434, 2819]],
    "We walked through the dark tunnel to the other side.": ["audio/sentence/ough-1.mp3", [40, 307, 611, 960, 1089, 1354, 1660, 1907, 2035, 2216]],
    "I bought a new toy with my birthday money.": ["audio/sentence/ough-2.mp3", [50, 285, 549, 758, 1027, 1263, 1501, 1756, 2129]],
    "She threw the ball and I caught it with one hand.": ["audio/sentence/ough-3.mp3", [40, 322, 689, 824, 1062, 1325, 1600, 1849, 2001, 2279, 2568]],
    "Our teacher taught us how to add big numbers.": ["audio/sentence/ough-4.mp3", [40, 314, 718, 861, 1095, 1369, 1618, 1886, 2170]],
    "Put the milk back in the refrigerator so it stays cold.": ["audio/sentence/five-1.mp3", [40, 265, 401, 699, 915, 1193, 1328, 2022, 2343, 2496, 2900]],
    "A big grey hippopotamus was swimming in the muddy river.": ["audio/sentence/five-2.mp3", [40, 298, 610, 965, 1566, 1864, 2273, 2566, 2708, 3026]],
    "Use your imagination to make up a story about a dragon.": ["audio/sentence/five-3.mp3", [50, 433, 732, 1382, 1668, 2023, 2248, 2517, 2937, 3306, 3576]],
    "The lights went out because there was no electricity.": ["audio/sentence/five-4.mp3", [40, 176, 535, 860, 1137, 1498, 1802, 2087, 2383]]
  });
  Object.assign(g.AUDIO_FILES ||= {}, {
    "sound.orar.or": ["audio/sound/orar-or.mp3"],
    "sound.orar.ar": ["audio/sound/orar-ar.mp3"],
    "sound.stack.ful": ["audio/sound/stack-ful.mp3"],
    "sound.stack.less": ["audio/sound/stack-less.mp3"],
    "sound.stack.ly": ["audio/sound/stack-ly.mp3"],
    "sound.stack.ness": ["audio/sound/stack-ness.mp3"],
    "sound.presub.pre": ["audio/sound/presub-pre.mp3"],
    "sound.presub.sub": ["audio/sound/presub-sub.mp3"],
    "sound.presub.over": ["audio/sound/presub-over.mp3"],
    "sound.roots.tele": ["audio/sound/roots-tele.mp3"],
    "sound.roots.graph": ["audio/sound/roots-graph.mp3"],
    "sound.roots.port": ["audio/sound/roots-port.mp3"],
    "sound.roots.auto": ["audio/sound/roots-auto.mp3"],
    "sound.ous.ous": ["audio/sound/ous-ous.mp3"],
    "sound.ough.ough": ["audio/sound/ough-ough.mp3"],
    "sound.ough.augh": ["audio/sound/ough-augh.mp3"],
    "boss.open": ["audio/boss/open.mp3"],
    "boss.orar": ["audio/boss/orar.mp3"],
    "boss.stack": ["audio/boss/stack.mp3"],
    "boss.presub": ["audio/boss/presub.mp3"],
    "boss.roots": ["audio/boss/roots.mp3"],
    "boss.ous": ["audio/boss/ous.mp3"],
    "boss.ough": ["audio/boss/ough.mp3"],
    "boss.five": ["audio/boss/five.mp3"]
  });
})();
