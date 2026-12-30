/*
  EVERYDAY WORDS: common words that break the spelling patterns (something, coming,
  because). Three are added to every level: two to build from blocks and one to spell
  from memory with a full set of letters. More in README.md.
    [blocks, wrong blocks, tip, clue]
  Wrong blocks are what the word sounds like when a child writes what he hears.
  The clue is only for words with a sound-alike (some / sum).
  Saved in state.everyday { word: { b, m, last, as? } } (clean builds, clean spellings from
  memory, last day, his last misspelling) and state.custom { word: { as } } (words a grown-up added).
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
  const STARTERS = ['something', 'coming', 'everything'];

  const wordOf = (w) => w.replace(/[-|]/g, '');
  const entries = new Map(BANK.map(([raw, wrong, tip, clue]) => [wordOf(raw), { raw, wrong: wrong.split(' '), tip, clue }]));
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
  // Two builds and one from memory, or one and two when many are waiting to be spelled.
  function plan(s, today) {
    const b = book(s), busy = (w) => s.review?.[w] && !s.review[w].done;
    const open = [...entries.keys()].filter((w) => !busy(w) && !learned(b[w]));
    const ready = open.filter((w) => b[w]?.b && (b[w].m ? daysApart(b[w].last, today) >= 3 : b[w].last < today))
      .sort((x, y) => b[x].last.localeCompare(b[y].last));
    // Any of the next few in the list, words he has met first, so two visits differ.
    const next = open.filter((w) => !b[w]?.b).map((w, i) => [w, i + Math.random() * 6 - (b[w] ? 4 : 0)]).sort((x, y) => x[1] - y[1]).map((x) => x[0]);
    // All met: keep the oldest ones fresh.
    const old = Object.keys(b).filter((w) => entries.has(w) && !busy(w) && !ready.includes(w) && !next.includes(w)).sort((x, y) => b[x].last.localeCompare(b[y].last));
    const memory = ready.slice(0, ready.length > 4 ? 2 : 1);
    const build = next.concat(old).slice(0, 3 - Math.max(1, memory.length));
    // Nothing waiting: he spells a word he builds in this level, or builds a third one.
    const extra = next.concat(old).find((w) => !build.includes(w));
    return { build, memory, extra };
  }
  function done(s, word, kind, clean, today) {
    if (!entries.has(word)) return;
    const e = book(s)[word] || (book(s)[word] = { b: 0, m: 0, last: today });
    if (kind === 'memory') { if (clean) e.m++; else e.b = e.m = 0; } else if (clean) e.b++;
    e.last = today;
  }
  // How he just spelled it from memory: those blocks turn up the next time he builds it.
  function slip(s, word, typed) {
    if (!entries.has(word) || typed.length < 2) return;
    (book(s)[word] || (book(s)[word] = { b: 0, m: 0, last: '' })).as = typed;
  }
  function lists(s) {
    const all = Object.entries(s.everyday || {});
    return { total: entries.size, learned: all.filter(([, e]) => learned(e)).map(([w]) => w), practising: all.filter(([, e]) => !learned(e)).map(([w]) => w), added: Object.entries(s.custom || {}).map(([word, c]) => ({ word, as: c.as })) };
  }
  return { has, rawFor, chunk, tip, clue, spares, start, add, remove, plan, done, slip, lists, bank: BANK.map((x) => x[0]), voice: VOICE.map((w) => w.toLowerCase()) };
})();
