// Chapter 4 audio (Michael): 274 words, 32 sentences, 8 boss intros, 11 sound hints.
// Staged, not loaded yet. Switch on together with chapter4.js: see audio/STAGED-AUDIO.md.
(() => {
  const g = typeof self !== 'undefined' ? self : window;
  (g.WORD_PACKS ||= []).push(
    {"file": "audio/word/pack-ch4-01-v1.bin", "bytes": 414528, "words": [["cry", 5376], ["try", 5376], ["shy", 5568], ["spy", 5952], ["fry", 5760], ["funny", 5376], ["sunny", 5952], ["candy", 6144], ["lucky", 6144], ["stormy", 6528], ["bly", 5184], ["gry", 5568], ["kry", 5376], ["zunny", 5760], ["flimpy", 7104], ["bondy", 5952], ["sly", 5568], ["flip", 5184], ["flapped", 5568], ["dye", 5184], ["drip", 4800], ["funnel", 5568], ["fungus", 6144], ["everyone", 6528], ["laughed", 5568], ["really", 6144], ["cray", 5184], ["crab", 5376], ["blue", 5184], ["glue", 5376], ["clue", 4800], ["true", 5568], ["due", 5184], ["rescue", 7104], ["value", 6912], ["tissue", 5568], ["fruit", 5568], ["suit", 5760], ["cruise", 6336], ["bruise", 6528], ["fuel", 5760], ["cruel", 5760], ["suitcase", 7104], ["zue", 5568], ["pluit", 6144], ["grueb", 5952], ["snuip", 6528], ["vlue", 6720], ["druim", 6144], ["blob", 4416], ["there", 4992], ["no", 5376], ["glow", 5184], ["glum", 5568], ["broken", 6720], ["vase", 5760], ["fruity", 6528], ["front", 5760], ["bowl", 4800], ["fresh", 5952], ["rescued", 7488], ["risky", 6912], ["firefighter", 8448], ["ladder", 5760], ["unlock", 6720], ["unpack", 6720], ["unfair", 6528], ["unzip", 6144], ["unkind", 7296], ["undo", 5952]]},
    {"file": "audio/word/pack-ch4-02-v1.bin", "bytes": 447168, "words": [["untie", 7104], ["unhappy", 7488], ["redo", 6144], ["replay", 6720], ["refill", 6528], ["reread", 7104], ["reuse", 7488], ["rewrite", 6528], ["repaint", 6912], ["retell", 6528], ["unblop", 6336], ["rezick", 5952], ["ungreent", 7488], ["resnape", 7296], ["unfliv", 7296], ["revoom", 6912], ["repack", 6336], ["unpacked", 6912], ["bag", 4992], ["off", 4416], ["unplay", 6720], ["replayed", 7104], ["level", 5568], ["much", 5568], ["fun", 5376], ["want", 5760], ["again", 5952], ["refair", 6528], ["unfairly", 7680], ["cutting", 5568], ["unfill", 6720], ["refilled", 6912], ["empty", 6144], ["helpful", 6720], ["careful", 6336], ["joyful", 6144], ["playful", 6144], ["thankful", 6720], ["hopeful", 6528], ["useful", 6144], ["painful", 5952], ["hopeless", 6720], ["fearless", 6528], ["useless", 6912], ["sleepless", 6912], ["painless", 6144], ["endless", 6720], ["harmless", 6912], ["clueless", 6336], ["zopful", 6720], ["grimpless", 7104], ["bleekful", 6336], ["snarpless", 7488], ["voomful", 6336], ["plintless", 6912], ["helpless", 6720], ["help", 4416], ["thank", 5376], ["me", 5184], ["carry", 5184], ["bags", 5952], ["careless", 6336], ["carefully", 6528], ["break", 5184], ["both", 5184], ["fearful", 6336], ["fearing", 5952], ["afraid", 6528], ["anything", 6528], ["uses", 6912]]},
    {"file": "audio/word/pack-ch4-03-v1.bin", "bytes": 456960, "words": [["pen", 5376], ["does", 5760], ["action", 6528], ["motion", 6336], ["lotion", 6528], ["nation", 6528], ["fraction", 6720], ["portion", 6336], ["vacation", 7872], ["option", 6720], ["caution", 6528], ["fiction", 6336], ["section", 6528], ["potion", 6144], ["friction", 6720], ["mention", 6528], ["attention", 7488], ["zotion", 6336], ["blection", 6528], ["gramtion", 6912], ["plotion", 6528], ["snuption", 6912], ["viltion", 6528], ["statue", 6912], ["stitch", 6144], ["platform", 6720], ["pull", 4992], ["lotto", 6144], ["rubbed", 5760], ["arms", 6144], ["location", 7872], ["vacuum", 6912], ["this", 5184], ["summer", 5568], ["family", 6336], ["wizard", 5952], ["bubbling", 5760], ["pot", 5184], ["magic", 6720], ["nature", 6720], ["future", 7104], ["capture", 6528], ["mixture", 7104], ["creature", 6528], ["texture", 6528], ["adventure", 7680], ["moisture", 7104], ["furniture", 7296], ["pasture", 6912], ["sculpture", 7680], ["lecture", 6912], ["posture", 6720], ["feature", 6720], ["signature", 7872], ["zipture", 6720], ["bloture", 7104], ["grunture", 6912], ["plamture", 6528], ["sneture", 6912], ["voxture", 7488], ["pictured", 6144], ["pitch", 4992], ["used", 6720], ["crayons", 7296], ["natural", 6720], ["walk", 4800], ["look", 4992], ["create", 6144], ["cream", 5760], ["strange", 7296]]},
    {"file": "audio/word/pack-ch4-04-v1.bin", "bytes": 400704, "words": [["hiding", 6144], ["under", 5568], ["advent", 6720], ["adverb", 6720], ["pirates", 6336], ["sailed", 5760], ["wild", 5568], ["find", 6144], ["treasure", 6144], ["phone", 5760], ["photo", 6336], ["graph", 5376], ["dolphin", 6528], ["trophy", 6336], ["alphabet", 6720], ["phantom", 6912], ["phase", 5952], ["nephew", 6720], ["graphs", 6336], ["laugh", 4992], ["tough", 4608], ["rough", 4992], ["enough", 5376], ["phob", 4608], ["grapht", 5760], ["zough", 4992], ["phlim", 5952], ["snough", 5376], ["phrund", 6336], ["pony", 5952], ["ring", 5184], ["answered", 6528], ["lap", 5376], ["silly", 5184], ["doll", 4800], ["diving", 5952], ["splashed", 6720], ["us", 4800], ["trapped", 5184], ["trip", 4608], ["winning", 5568], ["caterpillar", 7488], ["alligator", 6720], ["helicopter", 8832], ["calculator", 8256], ["macaroni", 7872], ["elevator", 6720], ["everything", 6912], ["activity", 7296], ["armadillo", 7680], ["zabidolum", 8064], ["mofelatin", 8256], ["pitonagub", 6720], ["dazofinbop", 8256], ["lupitonza", 9600], ["juicy", 6720], ["fuzzy", 6144], ["crawled", 5760], ["leaf", 4992], ["pressed", 5568], ["tenth", 4992], ["harmonica", 8832], ["spun", 5760], ["blades", 6336]]}
  );
  Object.assign(g.SENTENCES ||= {}, {
    "The little bird flapped its wings and began to fly.": ["audio/sentence/y-1.mp3", [40, 179, 539, 907, 1258, 1473, 1856, 2126, 2481, 2748]],
    "It rained all day, so the grass was not dry.": ["audio/sentence/y-2.mp3", [40, 212, 626, 841, 1600, 1892, 2015, 2346, 2604, 2922]],
    "Everyone laughed because the clown was really funny.": ["audio/sentence/y-3.mp3", [40, 515, 915, 1343, 1505, 1915, 2254, 2698]],
    "The baby was tired, so she started to cry.": ["audio/sentence/y-4.mp3", [40, 192, 568, 887, 1580, 1820, 2030, 2348, 2542]],
    "There were no clouds, and the sky was bright blue.": ["audio/sentence/ue-1.mp3", [40, 358, 590, 900, 1353, 1629, 1771, 2130, 2428, 2783]],
    "I fixed the broken vase with a little glue.": ["audio/sentence/ue-2.mp3", [40, 302, 634, 762, 1156, 1469, 1734, 1967, 2301]],
    "For a snack, I ate a bowl of fresh fruit.": ["audio/sentence/ue-3.mp3", [60, 275, 435, 830, 1056, 1285, 1486, 1713, 1866, 2108]],
    "The firefighter climbed the ladder to make the rescue.": ["audio/sentence/ue-4.mp3", [60, 198, 765, 1146, 1283, 1655, 1920, 2248, 2385]],
    "I took my bag off the bus and started to unpack it.": ["audio/sentence/unre-1.mp3", [60, 329, 570, 861, 1141, 1373, 1505, 1804, 2061, 2478, 2731, 3131]],
    "That level was so much fun that I want to replay it again.": ["audio/sentence/unre-2.mp3", [40, 251, 555, 814, 1107, 1386, 1653, 1864, 2115, 2405, 2643, 3037, 3176]],
    "Cutting in front of everyone in line is unfair.": ["audio/sentence/unre-3.mp3", [40, 344, 610, 921, 1100, 1480, 1746, 2068, 2266]],
    "My water bottle was empty, so I had to refill it.": ["audio/sentence/unre-4.mp3", [40, 332, 653, 964, 1241, 1611, 1925, 2194, 2502, 2757, 3151]],
    "Thank you for helping me carry the bags. You are so helpful.": ["audio/sentence/ful-1.mp3", [100, 382, 664, 979, 1359, 1655, 1944, 2074, 2431, 2713, 2946, 3255]],
    "The glass might break, so hold it with both hands and be careful.": ["audio/sentence/ful-2.mp3", [40, 167, 528, 826, 1670, 1970, 2300, 2443, 2702, 2958, 3342, 3587, 3844]],
    "The brave knight was not afraid of anything. She was fearless.": ["audio/sentence/ful-3.mp3", [40, 192, 615, 976, 1295, 1689, 2158, 2369, 2818, 3136, 3456]],
    "The broken pen does not write, so it is useless.": ["audio/sentence/ful-4.mp3", [40, 181, 612, 944, 1322, 1686, 2029, 2364, 2523, 2739]],
    "We waited on the platform for the train to pull into the station.": ["audio/sentence/tion-1.mp3", [40, 326, 691, 978, 1116, 1589, 1924, 2062, 2425, 2690, 2964, 3210, 3348]],
    "After swimming, Mom rubbed some sun lotion on my arms.": ["audio/sentence/tion-2.mp3", [40, 493, 926, 1220, 1611, 1885, 2240, 2656, 2971, 3305]],
    "This summer, our family is going on a long vacation.": ["audio/sentence/tion-3.mp3", [50, 293, 860, 1135, 1510, 1709, 2050, 2321, 2556, 2896]],
    "The wizard stirred the bubbling pot and made a magic potion.": ["audio/sentence/tion-4.mp3", [40, 184, 604, 1017, 1160, 1532, 1843, 2123, 2367, 2628, 3039]],
    "I used my crayons to draw a picture of my house.": ["audio/sentence/ture-1.mp3", [40, 290, 670, 942, 1410, 1646, 1932, 2155, 2513, 2683, 2955]],
    "We went for a walk in the woods to look at nature.": ["audio/sentence/ture-2.mp3", [40, 278, 551, 830, 1037, 1267, 1503, 1617, 1909, 2129, 2363, 2497]],
    "A strange little creature was hiding under the rock.": ["audio/sentence/ture-3.mp3", [40, 298, 788, 1158, 1578, 1877, 2281, 2621, 2763]],
    "The pirates sailed off on a wild adventure to find the treasure.": ["audio/sentence/ture-4.mp3", [40, 187, 623, 1012, 1272, 1580, 1847, 2231, 2793, 3076, 3466, 3614]],
    "When it started to ring, I answered the phone.": ["audio/sentence/ph-1.mp3", [40, 251, 367, 694, 892, 1400, 1657, 2034, 2160]],
    "The joke was so silly that everyone started to laugh.": ["audio/sentence/ph-2.mp3", [40, 177, 531, 818, 1143, 1457, 1691, 2093, 2525, 2788]],
    "A playful dolphin jumped out of the water and splashed us.": ["audio/sentence/ph-3.mp3", [40, 308, 734, 1173, 1521, 1823, 2028, 2176, 2535, 2823, 3263]],
    "After the big game, the winning team got a shiny trophy.": ["audio/sentence/ph-4.mp3", [40, 398, 518, 780, 1450, 1577, 1891, 2207, 2511, 2742, 3096]],
    "On a hot day, we ate a big, juicy slice of watermelon.": ["audio/sentence/four-1.mp3", [40, 342, 605, 912, 1253, 1554, 1851, 2114, 2431, 2871, 3261, 3461]],
    "The fuzzy green caterpillar crawled slowly up the leaf.": ["audio/sentence/four-2.mp3", [40, 184, 538, 931, 1458, 1839, 2291, 2508, 2651]],
    "We pressed the button and rode the elevator up to the tenth floor.": ["audio/sentence/four-3.mp3", [40, 353, 645, 796, 1181, 1475, 1770, 1921, 2397, 2625, 2915, 3065, 3332]],
    "The helicopter spun its blades and lifted into the sky.": ["audio/sentence/four-4.mp3", [40, 197, 905, 1296, 1538, 2016, 2321, 2806, 3087, 3243]]
  });
  Object.assign(g.AUDIO_FILES ||= {}, {
    "sound.y.y": ["audio/sound/y-y.mp3"],
    "sound.ue.ue": ["audio/sound/ue-ue.mp3"],
    "sound.ue.ui": ["audio/sound/ue-ui.mp3"],
    "sound.unre.un": ["audio/sound/unre-un.mp3"],
    "sound.unre.re": ["audio/sound/unre-re.mp3"],
    "sound.ful.ful": ["audio/sound/ful-ful.mp3"],
    "sound.ful.less": ["audio/sound/ful-less.mp3"],
    "sound.tion.tion": ["audio/sound/tion-tion.mp3"],
    "sound.ture.ture": ["audio/sound/ture-ture.mp3"],
    "sound.ph.ph": ["audio/sound/ph-ph.mp3"],
    "sound.ph.gh": ["audio/sound/ph-gh.mp3"],
    "boss.y": ["audio/boss/y.mp3"],
    "boss.ue": ["audio/boss/ue.mp3"],
    "boss.unre": ["audio/boss/unre.mp3"],
    "boss.ful": ["audio/boss/ful.mp3"],
    "boss.tion": ["audio/boss/tion.mp3"],
    "boss.ture": ["audio/boss/ture.mp3"],
    "boss.ph": ["audio/boss/ph.mp3"],
    "boss.four": ["audio/boss/four.mp3"]
  });
})();
