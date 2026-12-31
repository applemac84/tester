/*
  EVERYDAY WORDS AND FOODS: common words that break the spelling patterns (something,
  coming, because), harder ones that turn up now and then (occasion, definitely) and foods he meets on menus and boxes. Eight steps are added to every
  level: three everyday words (two builds, one spelled from memory) and five foods (reads,
  builds, and one from memory when it is ready). More in README.md.
    [blocks, wrong blocks, tip, clue]
  Wrong blocks are what the word sounds like when a child writes what he hears.
  The clue is only for words with a sound-alike (some / sum).
  Saved in state.everyday { word: { b, m, last, as?, r? } } (clean builds, clean spellings from
  memory, last day, his last misspelling, times read) and state.custom { word: { as } } (words a grown-up added).
  Every word needs a recording: run node check-word-audio.cjs after editing.
*/
window.Everyday = (() => {
  'use strict';
  const BANK = [
    ['s-o-m-e|th-ing', 'u in um', 'some + thing. The o sounds like u.'],
    ['c-o-m|ing', 'u in e', 'come drops its e before -ing.'],
    ['e-v-er-y|th-ing', 'r in i', 'every + thing. Say it slowly: ev-er-y-thing.'],
    ['s-o-m-e', 'u um a', 'The o sounds like u, and there is a quiet e.', 'Can I have ___ cake?'],
    ['c-o-m-e', 'u k a', 'The o sounds like u, and there is a quiet e.'],
    ['b-e|c-au-s-e', 'u z k', 'be + cause. The end is c-a-u-s-e.'],
    ['a-n-y|th-ing', 'e in i', 'any + thing. The a sounds like e.'],
    ['s-o-m-e|t-i-m-e-s', 'u z y', 'some + times.'],
    ['p-e-o|p-l-e', 'i ee el', 'It has a silent o: pe-o-ple.'],
    ['m-a-k|ing', 'in e ck', 'make drops its e before -ing.'],
    ['f-r-i-e-n-d', 'a u t', 'i before e: fri, then end.'],
    ['n-o|th-ing', 'u in i', 'no + thing.'],
    ['e-v-er-y', 'r ee i', 'It has a hidden e: ev-er-y.'],
    ['h-a-v|ing', 'in e f', 'have drops its e before -ing.'],
    ['e-v-er-y|o-n-e', 'w u r', 'every + one.'],
    ['s-o-m-e|o-n-e', 'u w um', 'some + one.'],
    ['d-oe-s', 'u z a', 'It looks like do + es, but it sounds like duz.'],
    ['a|g-ai-n', 'e i u', 'The end is spelled like rain.'],
    ['t-a-k|ing', 'in e ck', 'take drops its e before -ing.'],
    ['th-ey', 'ay a ai', 'It has the word the in it.'],
    ['w-a-n-t', 'o u e', 'The a sounds like o.'],
    ['w-er-e', 'ir ur u', 'It ends with a quiet e.'],
    ['a-n-y', 'e ee i', 'The a sounds like e.'],
    ['m-a-n-y', 'e ee i', 'The a sounds like e, just like any.'],
    ['w-r-i-t|ing', 'in e ee', 'write drops its e before -ing. The w is silent.'],
    ['d-o-n-e', 'u a w', 'The o sounds like u, and there is a quiet e.'],
    ['c-ou-l-d', 'oo u t', 'It has a silent l.'],
    ['sh-ou-l-d', 'oo u t', 'It has a silent l, just like could.'],
    ['w-ou-l-d', 'oo u t', 'It has a silent l, just like could.', 'I ___ like some pizza.'],
    ['a-n-y|o-n-e', 'e w u', 'any + one.'],
    ['n-o|b-o|d-y', 'u ee e', 'no + body.'],
    ['e-v-er-y|b-o|d-y', 'r u ee', 'every + body.'],
    ['s-o-m-e|b-o|d-y', 'u um ee', 'some + body.'],
    ['a-n-y|b-o|d-y', 'e ee i', 'any + body.'],
    ['g-i-v|ing', 'in e f', 'give drops its e before -ing.'],
    ['r-i-d|ing', 'in e y', 'ride drops its e before -ing.'],
    ['l-o-v-e', 'u f a', 'The o sounds like u, and v never ends a word.'],
    ['o-th-er', 'u v ur', 'The o sounds like u.'],
    ['a-n|o-th-er', 'u v ur', 'an + other.'],
    ['m-o-th-er', 'u v ur', 'It has the word other in it.'],
    ['b-r-o-th-er', 'u v ur', 'It has the word other in it.'],
    ['u-s|ing', 'in e z', 'use drops its e before -ing.'],
    ['d-r-i-v|ing', 'in e y', 'drive drops its e before -ing.'],
    ['w-a|t-er', 'o d ur', 'The a sounds like o.'],
    ['s-ch-oo-l', 'k u ew', 'The ch sounds like k.'],
    ['r-ea-l|l-y', 'ee i e', 'real + ly, so it has two l letters.'],
    ['a-l|w-ay-s', 'o z ai', 'all + ways, with just one l.'],
    ['a-l|m-o-s-t', 'ow oa u', 'all + most, with just one l.'],
    ['o-n-ce', 'w u se', 'It starts like one.'],
    ['o-n-e', 'w u a', 'It has no w, even though you can hear one.', 'I have ___ nose and two eyes.'],
    ['n-o-n-e', 'u a w', 'no + ne. The o sounds like u.', 'I ate them all, so there are ___ left.'],
    ['wh-a-t', 'u o w', 'It has the word hat in it.'],
    ['wh-o', 'oo h u', 'The w is silent.'],
    ['s-o-m-e|wh-ere', 'u w air', 'some + where.'],
    ['e-v-er-y|wh-ere', 'r w air', 'every + where.'],
    ['h-o-p|ing', 'in e pp', 'hope drops its e. Two p letters would make hopping.'],
    ['l-ea-v|ing', 'in e ee', 'leave drops its e before -ing.'],
    ['f-a|v-our|i-t-e', 'er u a', 'favour + ite.'],
    ['d-i-f|f-er|e-n-t', 'r a i', 'It has a hidden e: diff-er-ent.'],
    ['p-r-e-t-t-y', 'i d ee', 'The e sounds like i.'],
    ['t-o|g-e-th-er', 'oo a u', 'to + get + her.'],
    ['b-e|f-ore', 'ee or ar', 'be + fore.']
  ];
  // A step up: words he writes often, but with harder spellings. These turn up now and then
  // from the start, and more often as he gets through the bank (see `stretch`).
  const TRICKY = [
    ['s-ai-d', 'e ay a', 'The ai sounds like e.'],
    ['s-ay-s', 'e ez ai', 'say + s, but it sounds like sez.'],
    ['o-n|l-y', 'oa ee i', 'on + ly.'],
    ['y-ou-r', 'or er u', 'It has the word you in it.', 'Is this ___ hat?'],
    ['wh-i-ch', 'w t tch', 'It starts with wh, and there is no t.', '___ one do you want?'],
    ['a|b-ou-t', 'u ow d', 'a + bout.'],
    ['u-n|t-i-l', 'o e a', 'un + til, with just one l.'],
    ['s-u-re', 'sh oo er', 'The s sounds like sh.'],
    ['th-ei-r', 'e air ere', 'It starts with the.', 'It is ___ house, not ours.'],
    ['th-ere', 'ei air are', 'It has the word here in it.', 'Put the box over ___.'],
    ['wh-e-n', 'w i a', 'It has the word hen in it.'],
    ['th-e-s-e', 'z ee i', 'It ends with a quiet e.'],
    ['th-o-s-e', 'z oa u', 'It ends with a quiet e.'],
    ['b-o-th', 'oa f u', 'The o says its name.'],
    ['g-r-ea-t', 'ai a ay', 'The ea sounds like ay.', 'We had a ___ time at the park.'],
    ['w-or-l-d', 'er ir ur', 'The or sounds like er.'],
    ['w-or-k', 'er ir ur', 'The or sounds like er.'],
    ['w-a-tch', 'o ch sh', 'The a sounds like o, and it ends with t-c-h.'],
    ['w-a-sh', 'o ch u', 'The a sounds like o.'],
    ['h-ear-d', 'er ur e', 'It has the word hear in it.', 'I ___ a loud bang.'],
    ['h-ear-t', 'ar er a', 'It has the word ear in it.'],
    ['ear|l-y', 'er ir ee', 'ear + ly.'],
    ['l-ear-n', 'er ur ir', 'It has the word ear in it.'],
    ['f-r-o-n-t', 'u a k', 'The o sounds like u.'],
    ['m-o-n-th', 'u f a', 'The o sounds like u.'],
    ['m-o-n|ey', 'u ee y', 'The o sounds like u, and it ends with e-y.'],
    ['b-u-s|y', 'i z ee', 'The u sounds like i.'],
    ['b-ui-l-t', 'i u d', 'It has a silent u.'],
    ['b-uy', 'i y ie', 'It has a silent u.', 'I want to ___ a new game.'],
    ['eigh-t', 'ai a ay', 'The gh is silent.', 'Seven, ___, nine.'],
    ['ch-i-l-d|r-e-n', 'j u in', 'child + ren.'],
    ['m-i-n|u-t-e', 'o it ee', 'It ends like cute.'],
    ['h-ou-r', 'ow er a', 'The h is silent.', 'The movie is an ___ long.'],
    ['a-n|s-w-er', 'c ur e', 'It has a silent w.'],
    ['l-i-s|t-e-n', 'u a in', 'It has a silent t.'],
    ['o-f|t-e-n', 'au u in', 'of + ten. You can hardly hear the t.'],
    ['kn-ow', 'n o oa', 'The k is silent.', 'I ___ the answer.'],
    ['kn-ew', 'n oo ue', 'The k is silent.', 'She ___ all the words.'],
    ['r-igh-t', 'wr ie y', 'The gh is silent.', 'Turn left, then ___.'],
    ['p-ie-ce', 'ea ee se', 'It has the word pie in it.', 'I ate a ___ of pie.'],
    ['b-r-ea-k', 'ai ay a', 'The ea sounds like ay.', 'Be careful not to ___ it.'],
    ['th-r-ough', 'oo ew u', 'The ough sounds like oo.', 'We drove ___ the tunnel.'],
    ['th-ough-t', 'au aw o', 'The ough sounds like aw.'],
    ['e|n-ough', 'u ff f', 'The ough sounds like uff.'],
    ['l-au-gh', 'a ff f', 'The gh sounds like f.'],
    ['c-l-o-th-e-s', 'oa z u', 'It has the word cloth in it.', 'I put on clean ___.'],
    ['p-l-ea-se', 'ee z i', 'It has the word plea in it.'],
    ['h-u-n-g|r-y', 'o i ee', 'hung + ry.']
  ];
  // Less common words that still come up in real life.
  const RARE = [
    ['n-e|c-e-s|s-ar-y', 'er z k', 'One c, then two s letters.'],
    ['o-c|c-a|sion', 'k ay tion', 'Two c letters, but just one s.'],
    ['d-e-f|i-n|i-t-e|l-y', 'a ee u', 'It has the word finite in it.'],
    ['s-e-p|a|r-a-t-e', 'er i u', 'There is a rat in it: sep-a-rate.'],
    ['e-m|b-a-rr|a-s-s', 'i er u', 'Two r letters and two s letters.'],
    ['d-i-s|a-p|p-ear', 'ee er u', 'dis + appear. One s, two p letters.'],
    ['d-i-s|a-p|p-oi-n-t', 'oy u e', 'dis + appoint. One s, two p letters.'],
    ['r-e-s|t-au|r-a-n-t', 'o aw ar', 'The middle is t-a-u.'],
    ['v-e-g|e|t-a|b-l-e', 'j i u', 'You can hardly hear the second e.'],
    ['v-a|c-a|tion', 'k sion ai', 'va + ca + tion.'],
    ['e-x|c-i|t-ed', 's ee id', 'There is a c after the x.'],
    ['e-x|c-e-p-t', 's a k', 'There is a c after the x.', 'Everyone came ___ Sam.'],
    ['e-x|p-e|r-i|e-n-ce', 's ee a', 'It ends with e-n-c-e.'],
    ['e-x|p-l-ai-n', 'ay a s', 'ex + plain.'],
    ['e-x|er|c-i-s-e', 's z y', 'There is a c in the middle.'],
    ['r-e-c|o-g|n-i-z-e', 'k s u', 'rec + og + nize.'],
    ['r-e|m-e-m|b-er', 'i a ur', 're + mem + ber.'],
    ['b-e|l-ie-v-e', 'ee ea i', 'It has the word lie in it.'],
    ['d-e|c-i-d-e', 's ee y', 'The c sounds like s.'],
    ['s-ur|p-r-i-s-e', 'er z y', 'It has two r letters: sur + prise.'],
    ['p-r-o-b|a-b|l-y', 'u i le', 'prob + ab + ly.'],
    ['i|m-a-g|i-n-e', 'j ee u', 'The g sounds like j.'],
    ['b-eau|t-i|f-u-l', 'ew y ee', 'b, e, a, u, then ti + ful.'],
    ['i-n|t-er|e-s-t', 'ur a u', 'inter + est.'],
    ['b-u-s|i|n-e-ss', 'z a ee', 'busy + ness. The y changes to i.'],
    ['p-er|h-a-p-s', 'ur e z', 'per + haps.'],
    ['h-o-s|p-i|t-a-l', 'le e u', 'It ends with a-l.'],
    ['l-i|b-r-ar|y', 'er a ee', 'There is an r on both sides of the a.'],
    ['s-e|c-r-e-t', 'k i a', 'se + cret.'],
    ['b-i|c-y|c-l-e', 's k ie', 'bi + cycle.'],
    ['l-a-n|g-u-a-g-e', 'w i j', 'The u sounds like w.'],
    ['k-i-tch|e-n', 'ch in a', 'kitch + en.'],
    ['n-eigh|b-our', 'ay ai er', 'The gh is silent.'],
    ['s-c-i|e-n-ce', 'sh y a', 'The c after the s is silent.'],
    ['s-c-i-s|s-or-s', 'z er e', 'The c is silent.'],
    ['s-t-r-aigh-t', 'ay ey ei', 'The gh is silent.'],
    ['h-eigh-t', 'igh i y', 'It looks like eight, but sounds like ite.'],
    ['m-u-s|c-l-e', 'el o k', 'The c is silent.'],
    ['w-ei-r-d', 'ie ee ea', 'e before i, because it is weird.'],
    ['f-or|t-y', 'our ur ee', 'There is no u, even though four has one.'],
    ['t-w-e-l-f-th', 'v i a', 'It has an f where twelve has a v.'],
    ['p-ur|p-o-s-e', 'er i u', 'pur + pose.'],
    ['c-er|t-ai-n', 's i a', 'The c sounds like s, and it ends like rain.'],
    ['t-o|m-o-r|r-ow', 'oo a oa', 'One m, then two r letters.']
  ];
  // Foods, same layout. He reads each one first, then builds it, then spells it from memory.
  const FOODS = [
    ['p-i-zz|a', 'ee ts u', 'It has two z letters, but they sound like ts.'],
    ['ch-ee-s-e', 'ea z i', 'ee, then a quiet e at the end.'],
    ['c-oo-k|ie', 'u k ey', 'The end is spelled i-e.'],
    ['b-a|c-o-n', 'ay k in', 'ba + con.'],
    ['t-a|c-o', 'k ow i', 'ta + co.'],
    ['b-u-tt|er', 'd o ur', 'It has two t letters, even though they sound like d.'],
    ['ch-i-ck|en', 'k in e', 'chick + en.'],
    ['s-a-n-d|w-i-ch', 'm tch e', 'sand + wich. You can hardly hear the d.'],
    ['h-a-m|b-ur-g|er', 'ir or e', 'ham + burg + er. First u-r, then e-r.'],
    ['p-o-p|c-or-n', 'a k ar', 'pop + corn.'],
    ['n-oo|d-l-e-s', 'u el z', 'noo + dles. It ends like puddles.'],
    ['s-ou-p', 'oo u ew', 'The ou sounds like oo.'],
    ['b-r-ea-d', 'e ee i', 'The ea sounds like e.', 'I made toast from a slice of ___.'],
    ['t-oa-s-t', 'o ow e', 'oa, like in boat.'],
    ['p-a-n|c-a-k-e-s', 'ai ck m', 'pan + cakes.'],
    ['w-a-ff|l-e-s', 'o f el', 'It has two f letters, and it ends with l-e-s.'],
    ['s-y-r|u-p', 'i er e', 'The first vowel is a y.'],
    ['m-a|p-l-e', 'ay el i', 'It ends with l-e, like apple.'],
    ['a-p|p-l-e', 'el u e', 'It has two p letters and ends with l-e.'],
    ['b-a|n-a|n-a', 'u nn e', 'ba + na + na. Three a letters.'],
    ['or|a-n-g-e', 'i j in', 'It ends like change.'],
    ['g-r-a-p-e-s', 'ai ay z', 'grape + s, with a silent e.'],
    ['c-a-rr|o-t', 'k e it', 'It has two r letters and ends with o-t.'],
    ['p-o|t-a|t-o', 'ay d u', 'po + ta + to. No e unless there are more than one.'],
    ['t-o|m-a|t-o', 'ay u d', 'to + ma + to. No e unless there are more than one.'],
    ['f-r-ie-s', 'y i z', 'The y in fry changes to i-e-s.'],
    ['n-u-gg|e-t-s', 'i o it', 'It has two g letters.'],
    ['k-e-t-ch|u-p', 'a tch o', 'ketch + up.'],
    ['m-u-s|t-ar-d', 'er a ir', 'It ends with t-a-r-d.'],
    ['p-i-ck|l-e', 'k el u', 'It ends with l-e.'],
    ['s-au|s-a-g-e', 'o i j', 'It starts with s-a-u and ends like page.'],
    ['c-er|e|a-l', 's ee ul', 'It starts with a c that sounds like s.', 'I eat a bowl of ___ with milk.'],
    ['y-o|g-ur-t', 'er ir u', 'It ends with g-u-r-t.'],
    ['m-u-ff|i-n', 'f e a', 'It has two f letters.'],
    ['c-u-p|c-a-k-e', 'ck ai o', 'cup + cake.'],
    ['d-ough|n-u-t', 'o oe ow', 'dough + nut. The gh is silent.'],
    ['b-r-ow-n|ie', 'ou ey ee', 'brown + ie.'],
    ['ch-o-c|o|l-a-t-e', 'k i aw', 'choc + o + late. You can hardly hear the middle o.'],
    ['v-a|n-i-ll|a', 'e u l', 'It has two l letters.'],
    ['p-ea|n-u-t', 'ee e o', 'pea + nut.'],
    ['j-e-ll|y', 'l ee g', 'It has two l letters and ends with y.'],
    ['h-o-n|ey', 'u ee y', 'The o sounds like u, and it ends with e-y.'],
    ['j-ui-ce', 'oo se u', 'The ui sounds like oo.'],
    ['l-e-m|o-n|a-d-e', 'i ai in', 'lemon + ade.'],
    ['m-i-l-k|sh-a-k-e', 'e ch ai', 'milk + shake.'],
    ['w-a|t-er|m-e-l|o-n', 'o ur in', 'water + melon.'],
    ['s-t-r-aw|b-e-rr|y', 'o ai ee', 'straw + berry. It has two r letters.'],
    ['b-l-ue|b-e-rr|y', 'oo ew ee', 'blue + berry.'],
    ['r-a-s-p|b-e-rr|y', 'z i ee', 'rasp + berry. The p is silent.'],
    ['b-r-o-c|c-o|l-i', 'k a ee', 'It has two c letters and ends with i.'],
    ['l-e-t|t-u-ce', 'i is se', 'It has two t letters and ends with u-c-e.'],
    ['o-n|i-o-n', 'u y e', 'on + ion. The first o sounds like u.'],
    ['c-u|c-u-m|b-er', 'k ew o', 'cu + cum + ber.'],
    ['s-p-a|gh-e-t|t-i', 'g ee u', 'It has a silent h: s-p-a-g-h.'],
    ['m-a-c|a|r-o|n-i', 'k ee u', 'mac + a + ro + ni. It ends with i.'],
    ['m-ea-t', 'ee e i', 'The ea says ee. You eat meat.', 'Burgers are made from ___.'],
    ['s-t-ea-k', 'ai a ay', 'The ea sounds like ay.', 'Dad grilled a big ___ for supper.'],
    ['t-ur|k-ey', 'er ee y', 'It ends with k-e-y.'],
    ['g-r-a|v-y', 'ai ee i', 'gra + vy.'],
    ['r-i-ce', 'y se s', 'It ends with c-e.'],
    ['s-a-l|a-d', 'i e u', 'sal + ad.'],
    ['p-r-e-t|z-e-l', 'i s ul', 'pret + zel.'],
    ['p-ea-ch', 'ee tch e', 'The ea says ee.'],
    ['p-ea-r', 'ai a e', 'The ea sounds like air.', 'I ate a green ___ from the tree.'],
    ['p-i-n-e|a-p|p-l-e', 'y el u', 'pine + apple.'],
    ['p-ou|t-i-n-e', 'oo ee u', 'The ou sounds like oo, and the ine sounds like een.'],
    ['p-e|r-o|g-ie-s', 'ee y u', 'It ends with g-i-e-s.'],
    ['b-a-n|n-o-ck', 'i k u', 'It has two n letters and ends with c-k.'],
    ['b-ur|r-i|t-o', 'er ee d', 'It has two r letters but just one t.'],
    ['n-a|ch-o-s', 'o sh z', 'na + chos.']
  ];
  // More words a grown-up may well add, recorded so Michael can say them.
  const VOICE = ('about above across address afraid afternoon against ago agree allowed alone along already also although among angry animals ' +
    'answer appear around asked awful beautiful became become before began begin beginning behind believe belong beside best better between bicycle birthday bored both bottom bought ' +
    'break breakfast bright bring built business busy buy calling can\'t careful catch caught centre certain change cheese children choose choice Christmas circle city class climb clothes ' +
    'college comfortable cousin cried daughter dear decide decided definitely describe dessert didn\'t difficult dinner disappear disappoint doctor doesn\'t don\'t during each early earth eight ' +
    'either else embarrass enjoy enough especially evening everyday exactly except excited exercise experience explain eyes family famous father February fight final finally find finish first ' +
    'fixed follow forty forward found fourth Friday friends front funny getting goes going gone great group guard guess guide half happen happened happily healthy heard heart heavy height hello ' +
    'help here\'s hockey holiday homework hospital hour hungry I\'m imagine important inside instead interest interesting island its January just kept kind kitchen knew knife know known language ' +
    'last later laugh learn leave length let\'s letter library light listen little lonely lose loud lying maybe measure middle might million minute Monday money month morning much muscle must ' +
    'myself natural naughty nearly necessary need neighbour neither never next nice night ninety noise number occasion ocean off often only opposite orange our ourselves outside own page paid paper ' +
    'party perhaps person picture piece place please point poor possible potatoes practice practise present probably problem promise pull purpose push put question quick quickly quiet quite ' +
    'reached ready reason receive recess recognize remember restaurant right rough running said Saturday says science scissors second secret sentence separate September several shoes short ' +
    'shoulder show since sister skiing sleep small smile soccer someday soon sorry special spelling started stopped stories straight strange street strong students sugar suppose sure surprise ' +
    'swimming talk taught teacher than thank that\'s their themselves then there these they\'re thing things think third thirty those thought thousand threw through Thursday tired today ' +
    'together told tomatoes tomorrow tongue tonight too touch toward tried trouble truly try trying Tuesday turn twelve twelfth twenty uncle under understand until upon upstairs usual usually vacation ' +
    'vegetable visit voice wait walk walked wanted warm wash wasn\'t watch wear weather Wednesday week weird weren\'t when where whether which while whole whose window winter without woman women ' +
    'wonder won\'t word work world worse worst write written wrong wrote yesterday you\'re young your yourself').split(' ');
  // Words that fit what a level teaches go in that level first; any word can still turn up anywhere.
  // Only real fits: said has ai in it, but it breaks the rule the ai level teaches.
  const FITS = Object.fromEntries(Object.entries({
    a_e: 'making taking', i_e: 'writing riding driving sometimes', o_e: 'hoping those using', ai: 'always explain', ee: 'really please leaving these',
    oa: 'know tomorrow', igh: 'right height', kn: 'know knew writing', two1: 'something nothing someone sometimes anyone', ar: 'before forty',
    er: 'other mother brother another surprise purpose', oo: 'school knew', ou: 'about hour', oi: 'disappoint', two2: 'somewhere everyone nobody somebody anybody',
    aw: 'because restaurant', air: 'there their somewhere everywhere', soft: 'once piece decide science certain imagine language', le: 'people muscle bicycle',
    ed: 'excited', ing: 'coming having giving making taking using hoping leaving writing riding driving', ly: 'only really early probably',
    three: 'everything everybody together remember hospital another', ful: 'beautiful', tion: 'vacation', ph: 'enough laugh', four: 'definitely necessary experience vegetable',
    silent: 'listen often answer hour could should would muscle science', ou2: 'enough', dismis: 'disappear disappoint', ment: 'business', sion: 'occasion',
    homo: 'there their which right piece know knew hour buy eight break heard great one some would', open: 'secret library favourite', orar: 'scissors',
    stack: 'beautiful', roots: 'bicycle', ough: 'enough laugh through thought', five: 'definitely necessary experience vegetable'
  }).map(([id, words]) => [id, words.split(' ')]));
  const STARTERS = ['something', 'coming', 'everything'];

  const wordOf = (w) => w.replace(/[-|]/g, '');
  const entry = (kind) => ([raw, wrong, tip, clue]) => [wordOf(raw), { raw, wrong: wrong.split(' '), tip, clue, kind }];
  const entries = new Map([...BANK.map(entry('bank')), ...TRICKY.map(entry('tricky')), ...RARE.map(entry('rare')), ...FOODS.map(entry('food'))]);
  const kindOf = (w) => entries.get(w).kind;
  const book = (s) => s.everyday || (s.everyday = {});
  const daysApart = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);

  // Blocks for a word a grown-up typed in.
  const CHUNKS = /tion|sion|ture|ough|augh|eigh|igh|tch|dge|ing|qu|ch|sh|th|ph|wh|ck|kn|wr|ee|ea|oo|oa|ai|ay|ou|ow|oi|oy|aw|au|ew|ie|ei|ey|ar|er|ir|or|ur|([bdfglmnprstz])\1|[a-z']/g;
  const chunk = (word) => word.match(CHUNKS).join('-');
  // Blocks from the way he spelled it that the word does not have.
  function mistakes(raw, as) {
    if (!as) return [];
    const need = raw.split(/[-|]/);
    return [...new Set(chunk(as.replace(/in$/, '')).split('-').concat(/in$/.test(as) ? 'in' : []))].filter((x) => !need.includes(x));
  }
  const NEAR = { a: 'e', e: 'i', i: 'e', o: 'u', u: 'o', ea: 'ee', ee: 'ea', ai: 'ay', ay: 'ai', ou: 'ow', ow: 'ou', er: 'ur', or: 'er', ir: 'er', ur: 'er', ar: 'or', c: 'k', k: 'c', s: 'z', ie: 'ei', ei: 'ie', ing: 'in', ph: 'f', tion: 'shun', oo: 'u', igh: 'i', kn: 'n', wr: 'r', wh: 'w' };

  // A spelling word is one from the bank or one a grown-up added.
  const has = (s, w) => entries.has(w) || !!s.custom?.[w];
  const rawFor = (s, w) => entries.get(w)?.raw || (s.custom?.[w] ? chunk(w) : null);
  const tip = (w) => entries.get(w)?.tip || '';
  const clue = (w) => entries.get(w)?.clue || '';
  function spares(s, w) {
    const raw = rawFor(s, w), need = raw.split(/[-|]/);
    const list = mistakes(raw, s.everyday?.[w]?.as).concat(mistakes(raw, s.custom?.[w]?.as), entries.get(w)?.wrong || [], need.map((c) => NEAR[c] || ''), ['a', 'e', 'i', 'o']);
    return [...new Set(list)].filter((x) => x && !need.includes(x)).slice(0, 3);
  }

  // These three go in first.
  function start(s, today) {
    if (s.custom) return;
    s.custom = {};
    for (const w of STARTERS) add(s, w, '', today);
  }
  // Due yesterday, so these go ahead of the words already waiting.
  function add(s, word, as, today) {
    (s.custom || (s.custom = {}))[word] = { as: as || '' };
    (s.review || (s.review = {}))[word] = { step: 0, due: window.WordReview.addDays(today, -1) };
  }
  function remove(s, word) { delete s.custom?.[word]; delete s.review?.[word]; }

  // ---- What goes in a level ----
  const learned = (e) => !!e && e.m >= 2;
  // The chance that a level's everyday words include a harder one: 1 in 4 at first, rising to
  // 3 in 4 as he builds more of the bank. Once the bank is finished they are all harder ones.
  const stretch = (s) => 0.25 + 0.5 * BANK.filter((x) => s.everyday?.[wordOf(x[0])]?.b).length / BANK.length;
  // Two builds and one from memory, or one and two when many are waiting to be spelled.
  // `skip` holds words the level already uses.
  function waiting(s, today, kinds, skip) {
    const b = book(s);
    const all = [...entries.keys()].filter((w) => kinds.includes(kindOf(w)) && !(s.review?.[w] && !s.review[w].done) && !skip?.has(w));
    const open = all.filter((w) => !learned(b[w]));
    const ready = open.filter((w) => b[w]?.b && (b[w].m ? daysApart(b[w].last, today) >= 3 : b[w].last < today))
      .sort((x, y) => b[x].last.localeCompare(b[y].last));
    return { b, all, open, ready };
  }
  function plan(s, today, skip, levelId) {
    const { b, all, open, ready } = waiting(s, today, ['bank', 'tricky', 'rare'], skip);
    const fits = (w) => !!FITS[levelId]?.includes(w);
    ready.sort((x, y) => fits(y) - fits(x)); // the sort keeps the oldest first within each half
    // Any of the next few in the list, words he has met first, so two visits differ.
    const upNext = (kind) => open.filter((w) => kindOf(w) === kind && !b[w]?.b).map((w, i) => [w, i + Math.random() * 6 - (b[w] ? 4 : 0)]).sort((x, y) => x[1] - y[1]).map((x) => x[0]);
    const basic = upNext('bank'), tricky = upNext('tricky'), rare = upNext('rare');
    // One of his builds is sometimes a harder word, and one in four of those is a rarer one.
    const harder = rare.length && Math.random() < 0.25 ? rare.splice(0, 1).concat(tricky, rare) : tricky.concat(rare);
    const next = harder.length && Math.random() < stretch(s) ? harder.splice(0, 1).concat(basic, harder) : basic.concat(harder);
    // All met: keep the oldest ones fresh.
    const old = all.filter((w) => b[w] && !ready.includes(w) && !next.includes(w)).sort((x, y) => b[x].last.localeCompare(b[y].last));
    // A word that suits this level goes first; the other build stays a surprise.
    const suits = next.filter(fits);
    if (suits.length) { const w = suits[Math.floor(Math.random() * suits.length)]; next.splice(next.indexOf(w), 1); next.unshift(w); }
    const memory = ready.slice(0, ready.length > 4 ? 2 : 1);
    const build = next.concat(old).slice(0, 3 - Math.max(1, memory.length));
    // Nothing waiting: he spells a word he builds in this level, or builds a third one.
    const extra = next.concat(old).find((w) => !build.includes(w));
    return { build, memory, extra };
  }
  // Five foods: one to spell when it is ready, two to build (ones he has read before
  // when there are any), and the rest to read, least-read first.
  function foods(s, today, skip) {
    const { b, all, open, ready } = waiting(s, today, ['food'], skip);
    const near = (list, score) => list.map((w, i) => [w, score(w) * 100 + i + Math.random() * 8]).sort((x, y) => x[1] - y[1]).map((x) => x[0]);
    const memory = ready.slice(0, 1);
    const free = (list) => list.filter((w) => !memory.includes(w));
    const build = near(free(open).filter((w) => !b[w]?.b), (w) => (b[w]?.r ? 0 : 1))
      .concat(free(all).filter((w) => b[w]?.b && !ready.includes(w)).sort((x, y) => b[x].last.localeCompare(b[y].last))).slice(0, 2);
    const read = near(free(all).filter((w) => !build.includes(w)), (w) => (b[w]?.r || 0) + (b[w]?.b ? 1 : 0)).slice(0, 5 - memory.length - build.length);
    return { memory, build, read };
  }
  function done(s, word, kind, clean, today) {
    if (!entries.has(word)) return;
    const e = book(s)[word] || (book(s)[word] = { b: 0, m: 0, last: today });
    if (kind === 'read') { e.r = (e.r || 0) + 1; return; } // reading does not move the spelling dates
    if (kind === 'memory') { if (clean) e.m++; else e.b = e.m = 0; } else if (clean) e.b++;
    e.last = today;
  }
  // How he just spelled it from memory: those blocks turn up the next time he builds it.
  function slip(s, word, typed) {
    if (!entries.has(word) || typed.length < 2) return;
    (book(s)[word] || (book(s)[word] = { b: 0, m: 0, last: '' })).as = typed;
  }
  function lists(s) {
    const all = Object.entries(s.everyday || {}).filter(([w]) => entries.has(w));
    const group = (...kinds) => {
      const mine = all.filter(([w]) => kinds.includes(kindOf(w)));
      return { total: [...entries.values()].filter((e) => kinds.includes(e.kind)).length, learned: mine.filter(([, e]) => learned(e)).map(([w]) => w), practising: mine.filter(([, e]) => !learned(e)).map(([w]) => w) };
    };
    return { ...group('bank'), harder: group('tricky', 'rare'), foods: group('food'), added: Object.entries(s.custom || {}).map(([word, c]) => ({ word, as: c.as })) };
  }
  return { fits: FITS, has, rawFor, chunk, tip, clue, spares, start, add, remove, plan, foods, done, slip, lists, stretch, kindOf, bank: [...BANK, ...TRICKY, ...RARE, ...FOODS].map((x) => x[0]), voice: VOICE.map((w) => w.toLowerCase()) };
})();
