// Chapter 5 audio (Michael): 256 words, 34 sentences, 8 boss intros, 14 sound hints.
// Staged, not loaded yet. Switch on together with chapter5.js: see audio/STAGED-AUDIO.md.
(() => {
  const g = typeof self !== 'undefined' ? self : window;
  (g.WORD_PACKS ||= []).push(
    {"file": "audio/word/pack-ch5-01-v1.bin", "bytes": 389952, "words": [["bread", 4224], ["spread", 6528], ["thread", 5952], ["breath", 5184], ["deaf", 4992], ["sweat", 4608], ["ready", 5568], ["steady", 6144], ["weather", 5184], ["feather", 6144], ["leather", 5376], ["sweater", 5952], ["pleasant", 6144], ["meadow", 5568], ["bleaf", 5760], ["zead", 5952], ["skeath", 5952], ["gready", 5760], ["pleam", 5760], ["veather", 5760], ["dread", 5760], ["breed", 6144], ["bead", 5760], ["butter", 5376], ["heed", 4992], ["heat", 5184], ["always", 7296], ["protect", 6144], ["whether", 5184], ["wither", 4416], ["check", 4608], ["go", 4992], ["father", 5952], ["dropped", 5760], ["soft", 5568], ["lamb", 5568], ["thumb", 5376], ["climb", 5760], ["comb", 5568], ["crumb", 5376], ["talk", 4608], ["chalk", 4800], ["stalk", 5760], ["calm", 5376], ["palm", 4032], ["listen", 5952], ["fasten", 6912], ["whistle", 5760], ["thistle", 6144], ["zamb", 5376], ["grimb", 5376], ["snalk", 5952], ["blalm", 6336], ["zisten", 6336], ["mustle", 5952], ["limb", 5184], ["lame", 5376], ["sheep", 5184], ["called", 5376], ["clam", 5760], ["steep", 5568], ["lesson", 6336], ["lisp", 5760], ["sit", 4800], ["still", 5376], ["cattle", 5568], ["cast", 5568], ["king", 5376], ["lived", 5760], ["touch", 4992]]},
    {"file": "audio/word/pack-ch5-02-v1.bin", "bytes": 460224, "words": [["young", 5376], ["double", 5184], ["trouble", 5952], ["couple", 5568], ["country", 5952], ["cousin", 6144], ["group", 6144], ["youth", 5760], ["coupon", 6720], ["toucan", 6144], ["tourist", 5952], ["zoung", 5760], ["froup", 5568], ["snouble", 6528], ["plouch", 5952], ["grounty", 7104], ["voup", 4800], ["do", 5184], ["sour", 5952], ["cushion", 5952], ["causing", 6144], ["aunt's", 5376], ["son", 5568], ["grip", 4800], ["worked", 5376], ["together", 6336], ["dislike", 7104], ["disagree", 7872], ["disobey", 7872], ["discover", 7488], ["distrust", 7104], ["disarm", 6912], ["dishonest", 8064], ["disconnect", 7488], ["mistake", 7296], ["misspell", 7104], ["misplace", 7488], ["misread", 8064], ["mismatch", 7488], ["mislead", 7296], ["misbehave", 8640], ["miscount", 7680], ["disblop", 7296], ["miszant", 7296], ["disgreem", 7872], ["misflob", 7680], ["disvoop", 7104], ["misplatch", 7680], ["mislike", 7296], ["dislikes", 7296], ["taste", 5952], ["olives", 6528], ["never", 5376], ["them", 5184], ["distake", 6720], ["mistaken", 8256], ["oops", 4992], ["spelling", 6336], ["test", 5568], ["misplaced", 7680], ["misplacing", 8640], ["can't", 5376], ["shoe", 5184], ["have", 4992], ["misobey", 7680], ["disobeys", 8832], ["liked", 5568], ["payment", 5952], ["moment", 6144], ["enjoyment", 7488]]},
    {"file": "audio/word/pack-ch5-03-v1.bin", "bytes": 470400, "words": [["agreement", 7296], ["movement", 6912], ["statement", 7104], ["amusement", 7488], ["pavement", 6336], ["kindness", 7104], ["sadness", 7104], ["darkness", 7104], ["sickness", 6528], ["happiness", 7296], ["goodness", 6528], ["fitness", 6720], ["brightness", 6912], ["zopment", 6912], ["bleekness", 6912], ["grunment", 6912], ["snifness", 6912], ["voomment", 6144], ["plackness", 6912], ["payness", 6336], ["paying", 6144], ["here", 5184], ["ticket", 5184], ["darkment", 7104], ["kindment", 6720], ["an", 3840], ["act", 5184], ["momently", 6720], ["will", 5184], ["vision", 6144], ["television", 7104], ["mission", 6144], ["explosion", 8448], ["collision", 6720], ["division", 6528], ["version", 6720], ["extension", 8064], ["session", 6144], ["invasion", 7488], ["confusion", 7872], ["occasion", 7488], ["tension", 6336], ["mansion", 6720], ["decision", 7488], ["fusion", 6912], ["zosion", 6528], ["blimsion", 6336], ["grasion", 6912], ["plension", 6720], ["snosion", 6912], ["vutsion", 6336], ["telescope", 7296], ["telephone", 7104], ["watched", 5952], ["explore", 7104], ["exploded", 7872], ["rocket", 6720], ["blasted", 6912], ["missing", 6144], ["astronauts", 8064], ["sent", 5568], ["fifty", 6528], ["rooms", 6528], ["washable", 6912], ["readable", 6144], ["breakable", 6912], ["enjoyable", 7680], ["comfortable", 6336], ["fixable", 6912], ["drinkable", 6912]]},
    {"file": "audio/word/pack-ch5-04-v1.bin", "bytes": 275328, "words": [["playable", 5952], ["visible", 6144], ["possible", 6336], ["terrible", 5760], ["horrible", 6336], ["invisible", 7680], ["edible", 5760], ["flexible", 6912], ["sensible", 6912], ["zopable", 6720], ["grinkible", 7104], ["bleeable", 6336], ["plorible", 6336], ["snapible", 7296], ["vunable", 6336], ["washer", 6528], ["visit", 5184], ["ghost", 5760], ["nobody", 7296], ["breakfast", 6912], ["breaks", 5760], ["terror", 5568], ["terribly", 6336], ["scary", 5952], ["their", 4800], ["two", 5184], ["too", 5184], ["where", 4992], ["sea", 5376], ["meet", 5568], ["flour", 6336], ["thoop", 4800], ["wheab", 4608], ["zere", 5184], ["greir", 5568], ["floug", 6528], ["kneet", 5184], ["they're", 5760], ["hung", 5376], ["coats", 5568], ["dogs", 6528], ["one", 4992], ["birds", 6336], ["singing", 5952], ["buzzed", 5952], ["around", 6336]]}
  );
  Object.assign(g.SENTENCES ||= {}, {
    "I spread butter on a slice of warm bread.": ["audio/sentence/ea2-1.mp3", [40, 297, 691, 987, 1250, 1478, 1817, 1991, 2296]],
    "Always wear a helmet to protect your head.": ["audio/sentence/ea2-2.mp3", [40, 445, 707, 921, 1228, 1455, 1782, 2018]],
    "Look outside and check the weather before we go.": ["audio/sentence/ea2-3.mp3", [40, 323, 808, 1077, 1298, 1436, 1774, 2211, 2498]],
    "The bird dropped a soft, white feather.": ["audio/sentence/ea2-4.mp3", [40, 169, 510, 853, 1087, 1510, 1814]],
    "A baby sheep is called a lamb.": ["audio/sentence/silent-1.mp3", [40, 257, 554, 829, 1012, 1268, 1485]],
    "We had to climb up the steep ladder to the tree house.": ["audio/sentence/silent-2.mp3", [40, 285, 561, 788, 1089, 1267, 1385, 1700, 2019, 2246, 2364, 2646]],
    "Sit still and listen carefully to the story.": ["audio/sentence/silent-3.mp3", [60, 294, 649, 942, 1342, 1805, 2095, 2246]],
    "The king and queen lived in a stone castle.": ["audio/sentence/silent-4.mp3", [60, 180, 466, 700, 1021, 1344, 1591, 1808, 2167]],
    "Do not touch the hot stove!": ["audio/sentence/ou2-1.mp3", [40, 326, 645, 924, 1048, 1310]],
    "For lunch, I had a warm bowl of tomato soup.": ["audio/sentence/ou2-2.mp3", [50, 302, 820, 1066, 1346, 1565, 1857, 2104, 2271, 2670]],
    "My aunt's son is my cousin.": ["audio/sentence/ou2-3.mp3", [40, 307, 605, 889, 1075, 1342]],
    "We worked together in a small group.": ["audio/sentence/ou2-4.mp3", [40, 256, 516, 821, 1034, 1222, 1492]],
    "I dislike the taste of olives, so I never eat them.": ["audio/sentence/dismis-1.mp3", [40, 316, 753, 888, 1221, 1408, 1821, 2143, 2418, 2758, 3029]],
    "Oops! I made a mistake on my spelling test.": ["audio/sentence/dismis-2.mp3", [40, 291, 541, 749, 972, 1390, 1646, 1917, 2276]],
    "I can't find my shoe. I must have misplaced it.": ["audio/sentence/dismis-3.mp3", [40, 306, 605, 950, 1239, 1543, 1809, 2094, 2386, 2852]],
    "The puppy would not listen. It liked to disobey.": ["audio/sentence/dismis-4.mp3", [40, 193, 587, 924, 1319, 1726, 1898, 2295, 2589]],
    "Thank you for your payment. Here is your ticket.": ["audio/sentence/ment-1.mp3", [80, 305, 530, 782, 989, 1760, 2009, 2177, 2396]],
    "We could not see anything in the darkness of the cave.": ["audio/sentence/ment-2.mp3", [40, 306, 577, 908, 1203, 1580, 1843, 1971, 2441, 2618, 2745]],
    "Helping the old man carry his bags was an act of kindness.": ["audio/sentence/ment-3.mp3", [60, 505, 656, 995, 1353, 1692, 2058, 2475, 2794, 3027, 3334, 3544]],
    "Wait here for a moment, and I will be right back.": ["audio/sentence/ment-4.mp3", [40, 298, 562, 844, 1054, 1378, 1604, 1840, 2096, 2333, 2615]],
    "We watched a funny show on television.": ["audio/sentence/sion-1.mp3", [40, 311, 667, 904, 1219, 1541, 1813]],
    "The rocket blasted off with a loud explosion.": ["audio/sentence/sion-2.mp3", [50, 188, 642, 1090, 1334, 1618, 1868, 2212]],
    "The astronauts were sent on a mission to the moon.": ["audio/sentence/sion-3.mp3", [40, 169, 676, 887, 1182, 1451, 1684, 2042, 2289, 2418]],
    "The rich king lived in a huge mansion with fifty rooms.": ["audio/sentence/sion-4.mp3", [50, 181, 468, 781, 1135, 1405, 1643, 2070, 2485, 2756, 3119]],
    "This shirt is washable, so you can put it in the washer.": ["audio/sentence/able-1.mp3", [40, 375, 710, 934, 1780, 2025, 2249, 2496, 2667, 2783, 2995, 3098]],
    "The ghost was invisible, so nobody could see it.": ["audio/sentence/able-2.mp3", [50, 194, 530, 833, 1810, 2075, 2450, 2687, 2944]],
    "Be careful with the glass bowl. It is breakable.": ["audio/sentence/able-3.mp3", [50, 318, 689, 959, 1091, 1461, 2140, 2295, 2505]],
    "The storm was loud and scary. It was terrible.": ["audio/sentence/able-4.mp3", [40, 173, 553, 832, 1164, 1423, 2300, 2449, 2727]],
    "The kids hung up their coats by the door.": ["audio/sentence/homo-1.mp3", [40, 169, 494, 807, 1001, 1257, 1585, 1867, 1995]],
    "I have two dogs and one cat.": ["audio/sentence/homo-2.mp3", [40, 273, 529, 776, 1134, 1356, 1601]],
    "I can hear the birds singing outside.": ["audio/sentence/homo-3.mp3", [40, 288, 579, 856, 977, 1339, 1655]],
    "Please write your name at the top of the page.": ["audio/sentence/homo-4.mp3", [30, 461, 829, 1133, 1537, 1715, 1866, 2036, 2245, 2396]],
    "The bee buzzed around the pretty flower.": ["audio/sentence/homo-5.mp3", [40, 181, 470, 853, 1291, 1432, 1823]],
    "Put the box over there, next to the door.": ["audio/sentence/homo-6.mp3", [40, 271, 409, 774, 1102, 1412, 1768, 2034, 2173]]
  });
  Object.assign(g.AUDIO_FILES ||= {}, {
    "sound.ea2.ea": ["audio/sound/ea2-ea.mp3"],
    "sound.silent.mb": ["audio/sound/silent-mb.mp3"],
    "sound.silent.lk": ["audio/sound/silent-lk.mp3"],
    "sound.silent.lm": ["audio/sound/silent-lm.mp3"],
    "sound.silent.sten": ["audio/sound/silent-sten.mp3"],
    "sound.silent.stle": ["audio/sound/silent-stle.mp3"],
    "sound.ou2.ou": ["audio/sound/ou2-ou.mp3"],
    "sound.dismis.dis": ["audio/sound/dismis-dis.mp3"],
    "sound.dismis.mis": ["audio/sound/dismis-mis.mp3"],
    "sound.ment.ment": ["audio/sound/ment-ment.mp3"],
    "sound.ment.ness": ["audio/sound/ment-ness.mp3"],
    "sound.sion.sion": ["audio/sound/sion-sion.mp3"],
    "sound.able.able": ["audio/sound/able-able.mp3"],
    "sound.able.ible": ["audio/sound/able-ible.mp3"],
    "boss.ea2": ["audio/boss/ea2.mp3"],
    "boss.silent": ["audio/boss/silent.mp3"],
    "boss.ou2": ["audio/boss/ou2.mp3"],
    "boss.dismis": ["audio/boss/dismis.mp3"],
    "boss.ment": ["audio/boss/ment.mp3"],
    "boss.sion": ["audio/boss/sion.mp3"],
    "boss.able": ["audio/boss/able.mp3"],
    "boss.homo": ["audio/boss/homo.mp3"]
  });
})();
