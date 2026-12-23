/*
  STORY QUESTIONS: three untimed questions after a timed read, once per story.
    1. a fact   2. a "why"   3. "tap the sentence that..." (finding the proof)
  The story stays on screen, so looking back is part of the job, not cheating.
  He reads the questions himself; the speaker button has Michael read them.
  A wrong pick only dims, and he tries again. 2 blocks for each first-try answer,
  +4 for all three. The timed score is already saved before the questions start.

  Also here: the "words to know first" screen for true stories (facts.js).

  Format, by story id: [fact, why, find]
    fact / why: [question, right answer, wrong, wrong]
    find:       [question, words found only in the right sentence, (another right sentence)]
  Audio: audio/questions-audio.js. addons/questions.cjs checks all of this.
*/
window.STORY_QUESTIONS = {
  lake: [["Who came to the lake too?", "Kate", "Pete", "Jake's dad"], ["Why did they eat in the shade?", "It was a hot day.", "It was raining.", "They were hiding."], ["Tap a sentence that shows Jake had a good day.", "gave a big smile", "What a fine day"]],
  rain: [["What was Pete's book about?", "a train", "a dog", "a peach"], ["Why did they stay on the porch at first?", "It was raining.", "They were lost.", "It was bedtime."], ["Tap the sentence that tells when they could go and play.", "the sun came out"]],
  snow: [["What did Joan use for the snowman's mouth?", "a coal", "a carrot", "a scarf"], ["Why did they leave the boat at home?", "It was too cold to float it.", "The boat had a hole.", "Dad was asleep."], ["Tap the sentence that tells what Joan wore.", "put on her coat"]],
  picnic: [["What did the rabbit get to eat?", "a carrot", "an apple", "a sandwich"], ["Why did the rabbit sit by the basket?", "It wanted some food.", "It was cold.", "It was lost."], ["Tap the sentence that tells how they felt at the end.", "tired and happy"]],
  knight: [["What was the bright light?", "a dragon", "a star", "a lamp"], ["Why did the dragon smile?", "It liked the note.", "It won a fight.", "It found some gold."], ["Tap a sentence that shows the knight chose peace.", "He did not fight", "He wrote a note"]],
  farm: [["What did the horse eat?", "corn", "grass", "apples"], ["Why did the fox run off?", "It saw the farmer.", "It was time for bed.", "It heard a train."], ["Tap the sentence that tells where the bird was.", "in the barn"]],
  moon: [["What did the crew eat?", "soup", "cake", "rice"], ["Why did they all go out?", "They wanted to see the star.", "They were too hot.", "The base was on fire."], ["Tap the sentence that tells what it is like on the moon.", "dark and cool"]],
  coin: [["Where did Roy find the coin?", "in the soil", "in a shop", "in his pocket"], ["Why do you think Roy made no noise?", "He wanted to keep the coin a secret.", "He was asleep.", "He had lost his toy."], ["Tap the sentence that tells how Roy spent the coin.", "bought a toy"]],
  garden: [["What stretched across the sky?", "a rainbow", "a kite", "a bird"], ["Why was the raincoat wet?", "There had been a storm.", "It fell in the lake.", "Someone washed it."], ["Tap the sentence that tells what they ate on the porch.", "popcorn"]],
  hawk: [["Where did the hawk sit?", "on a fence", "on a roof", "in a tree"], ["Why did the cat not catch the hawk?", "The hawk was too fast.", "The cat was asleep.", "Dad shut the door."], ["Tap the sentence that shows the cat gave up.", "sat down in the sun"]],
  bear: [["What did the bear eat?", "a pear", "a fish", "some honey"], ["Why did the bear leave its den?", "It needed food.", "It was too hot.", "It heard a hiker."], ["Tap the sentence that proves a person had been there.", "a hiker had left"]],
  city: [["What sat in the glass case?", "a giant gem", "a mouse", "a cake"], ["Why do you think the gem was kept in a case?", "It was worth a lot of money.", "It was very cold.", "It was made of ice."], ["Tap the sentence that tells what they did last.", "went to bed"]],
  jungle: [["Who had the apple first?", "the monkey", "the turtle", "a bird"], ["Why did the turtle bump the apple?", "It wanted some too.", "It was angry.", "It could not see."], ["Tap the sentence that shows they shared.", "gave it half"]],
  jump: [["Who helped Jake up?", "Kate", "Mom", "his teacher"], ["Why are they running home?", "Dinner is on the way.", "It is raining.", "Jake is hurt."], ["Tap the sentence that tells what they want to eat.", "hoping for pasta"]],
  quick: [["What did Sam ask for at the shop?", "a loaf of bread", "a fish", "some milk"], ["Why would the old man like Sam?", "Sam spoke kindly to him.", "Sam was very tall.", "Sam ran quickly."], ["Tap the sentence that tells where Sam rested.", "by the fire"]],
  butterfly: [["What did the butterfly land on?", "a hamburger", "an umbrella", "a banana"], ["Why was the umbrella not needed?", "It was not raining.", "It was broken.", "It was too small."], ["Tap the sentence that tells what the kangaroo had.", "A kangaroo hopped by"]],
  chef: [["What shape was the cake?", "the moon", "a robot", "a star"], ["Why did his friends laugh?", "The kitchen was a big mess.", "Rivet told a joke.", "The soup was cold."], ["Tap the sentence that tells what was wrong with the soup.", "too salty"]],
  egg: [["What was the dragon's name?", "Coin", "Roy", "Goldy"], ["Why did Roy pick that name?", "The dragon loved gold.", "The dragon was round.", "The dragon was green."], ["Tap the sentence that tells the rule from Roy's mom.", "burn the couch"]],
  kite2: [["Where did the kite land?", "on a barn", "in a pond", "in a tree"], ["Why did the kite fly away?", "The string snapped.", "A hawk took it.", "Dawn threw it."], ["Tap the sentence that tells how Dawn said thank you.", "half of her sandwich"]],
  space: [["How long was space camp?", "one week", "one day", "one month"], ["Why did the seat shake?", "It was a pretend launch.", "The chair was broken.", "Grace was cold."], ["Tap the sentence that tells what Grace wants to be.", "be an astronaut"]],
  puzzle: [["What was inside the box?", "a marble and a note", "a new bike", "a jingle bell"], ["Why did Kyle look under the table?", "The note told him to.", "He dropped the marble.", "He was hiding."], ["Tap the sentence that tells how long he worked on the puzzle.", "After an hour"]],
  snowday: [["What was the snowman's nose?", "a carrot", "a button", "a snowball"], ["Why was school closed?", "There was too much snow.", "Mia was sick.", "It was summer."], ["Tap the sentence that tells how they got warm.", "hot cocoa"]],
  gamenight: [["Who won the game?", "the little sister", "Dad", "Mom"], ["Why was that a surprise?", "She was eating popcorn the whole time.", "She was asleep.", "She did not like games."], ["Tap the sentence that tells how Dad got ahead.", "two towers"]],
  turtle: [["What did the frogs do under the tree?", "They rested.", "They ate lunch.", "They hid from Tito."], ["Why did Tito win?", "He kept going.", "He was the fastest.", "The frogs got lost."], ["Tap the sentence that shows they did not think Tito could win.", "Everyone giggled"]],
  skysail: [["What was the sail made from?", "an old suit", "a red tent", "a big net"], ["Why did Rivet begin to fall?", "The wind stopped.", "The sail ripped.", "He let go."], ["Tap a sentence that tells how Zoe helped.", "ran to the rescue", "caught him just in time"]],
  unlucky: [["Where was the key?", "under the bench", "in her bag", "by the fountain"], ["Why did Mia retrace her steps?", "To find where she lost the key.", "To find a lost dog.", "To get some water."], ["Tap the sentence that shows Mia was kind to the dog.", "a thankful pat"]],
  picture: [["What was sitting on the fence?", "a jackrabbit", "a cow", "a crow"], ["Why did Leo hold his camera still?", "So the picture would be clear.", "The train had stopped.", "His arms were tired."], ["Tap the sentence that tells what the teacher thought.", "His teacher said"]],
  dolphin: [["What was the boat made from?", "an old canoe", "a watermelon", "a helicopter"], ["Why did Phil almost fall in?", "He was laughing so hard.", "The boat hit a rock.", "A dolphin jumped."], ["Tap the sentence that shows they were happy with second place.", "that was enough"]],
  stormtrack: [["What did Jake hurt?", "his thumb", "his foot", "his head"], ["Why was it hard to hear?", "The thunder was so loud.", "The crowd had gone home.", "The kart had stopped."], ["Tap the sentence that proves who won the race.", "crossed the line first"]],
  mixup: [["What happened to Max's hands?", "They were invisible.", "They turned blue.", "They got sticky."], ["Why did being invisible stop being fun?", "He could not find his own feet.", "His sister caught him.", "He got too cold."], ["Tap the sentence that tells what fixed the problem.", "tasted like lemons"]],
  raptor: [["What was stuck inside Raptor?", "a tiger toy", "a silver dollar", "some tweezers"], ["Why was Raptor sad?", "It could not play music.", "It was lost.", "It had no friends."], ["Tap the sentence that tells how Raptor paid.", "silver dollar"]],
  machine: [["Where did Ruby build the machine?", "in the garage", "at school", "on a submarine"], ["Why did the picture make the parent laugh?", "It showed what they were thinking.", "It was upside down.", "It was a picture of Ruby."], ["Tap a sentence that shows Ruby trusted her machine.", "Ruby was not surprised", "never wrong"]],
  // Fact Finders (facts.js)
  diamonds: [["What do diamonds stick to?", "grease", "wet rock", "X-rays"], ["Why do miners look for kimberlite?", "It can have diamonds in it.", "It is easy to sell.", "It is very soft."], ["Tap the sentence that tells how old diamonds can be.", "one billion years"]],
  obsidian: [["What kind of thing is obsidian?", "a glass", "a metal", "a crystal"], ["Why did people use it for knives?", "It has very sharp edges.", "It never breaks.", "It is made of steel."], ["Tap the sentence that tells what happens when lava cools very fast.", "do not have time to grow"]],
  spaghetti: [["What is spaghetti made from?", "flour and water", "tree bark", "tomato sauce"], ["Why did so many people believe the story?", "The man seemed serious.", "They had seen the trees.", "They grew spaghetti at home."], ["Tap the sentence that proves it was not true.", "it was all a joke"]],
  ocean: [["What makes the anglerfish's light?", "tiny bacteria", "a bubble", "the sun"], ["Why does the mimic octopus change its shape?", "To scare enemies away.", "To go to sleep.", "To find its eggs."], ["Tap the sentence that tells how the shrimp makes a bubble.", "snaps its big claw"]],
  churchill: [["What do polar bears hunt from the ice?", "seals", "birds", "people"], ["Why do people leave their cars unlocked?", "So anyone can get away from a bear.", "So the bears can sleep there.", "The locks are frozen."], ["Tap the sentence that tells when a bear leaves the jail.", "the bear is set free"]],
  makegame: [["What is a mistake in a game called?", "a bug", "a code", "a level"], ["Why do testers walk into walls?", "To find mistakes.", "They are lost.", "They cannot see."], ["Tap the sentence that tells what programmers write.", "Programmers write code"]],
  surtsey: [["What made the island?", "a volcano", "a storm", "a fishing boat"], ["Why must scientists check their things for seeds?", "They want plants to come on their own.", "Seeds are good to eat.", "Seeds could sink the boat."], ["Tap the sentence that tells how seeds got to the island.", "Some seeds floated in"]],
  mars: [["What was Ingenuity?", "a helicopter", "a drill", "a cliff"], ["Why can people not drive the rover like a toy car?", "Signals take too long to get there.", "The rover has no wheels.", "It is too dark on Mars."], ["Tap the sentence that tells what the rover is looking for.", "tiny living things"]],
  // Block Party (blocks.js)
  creeper: [["What was the creeper meant to be?", "a pig", "a snake", "a tree"], ["Why did it come out so tall?", "Two numbers were mixed up.", "It ate too much.", "The computer was too old."], ["Tap the sentence that tells what he did with his mistake.", "Instead, he kept it"]],
  firstnight: [["Where did they hide?", "in a hill", "in a tree", "in a lake"], ["Why was it so dark inside?", "They had no torch.", "It was raining.", "They shut their eyes."], ["Tap the sentence that shows zombies were outside.", "the zombies bump"]],
  mcstart: [["What was the game called at first?", "Cave Game", "Toy Bricks", "Block World"], ["Why did the game keep getting better?", "Players sent in ideas.", "It was very old.", "It had only one block."], ["Tap the sentence that tells how fast he made the first version.", "about one week"]],
  grandma: [["What did Grandma build around the castle?", "a stone wall", "a lake", "a sheep farm"], ["Why did she build it?", "To keep the castle safe.", "To keep her sheep in.", "To win a prize."], ["Tap the sentence that proves Grandma liked her sheep.", "every sheep had a name"]],
  denmark: [["What did the two men build in Minecraft?", "a whole country", "a school", "a computer"], ["How did they know where the roads go?", "They had maps.", "They asked a teacher.", "They guessed."], ["Tap the sentence that tells how players fixed the damage.", "grass and flowers"]],
  digdown: [["What was under Leo's feet?", "lava", "water", "a zombie"], ["How did Maya know what Leo would do?", "She had done it too.", "She could see the future.", "He told her."], ["Tap the sentence that tells how Maya saved him.", "put a block under his feet"]],
  farlands: [["What pet did Kurt have?", "a wolf", "a cow", "a pig"], ["Why did the walk take so many years?", "He would not use a cheat.", "He got lost.", "He had no shoes."], ["Tap the sentence that tells when he got there.", "October 2025"]],
  roof: [["What did Ben throw at the wall?", "an egg", "a stone", "a red door"], ["Why was a chicken roof a bad idea?", "It would not keep the rain out.", "It was too heavy.", "It was too quiet."], ["Tap the sentence that tells who fixed the problem.", "Ivy sighed"]],
  // Silly Street (sillystories.js)
  goatbus: [["Where did the bus go?", "to the moon", "to the zoo", "to a farm"], ["Why did the goat say not to eat the seats?", "He wanted to eat them.", "They were very old.", "They were hot."], ["Tap the sentence that tells what the moon smelled like.", "smelled like cheese"]],
  petrock: [["What did Rocky win?", "a gold cup", "a new hat", "a car"], ["Why did the judges like Rocky?", "He was so still.", "He could spin.", "He had bendy legs."], ["Tap the sentence that tells who ate the pizza.", "I ate his pizza"]],
  catpizza: [["Where did the pizza land?", "on the cat", "on the lamp", "on Grandpa"], ["Why did Dad phone for a pizza?", "The cat ran off with his.", "He does not like cheese.", "It was his birthday."], ["Tap the sentence that tells what Grandpa did.", "took a slice off her back"]],
  libdragon: [["What did the dragon ask for?", "a milkshake", "a horse", "a new rug"], ["Why did the dragon whisper?", "You must be quiet in a library.", "He had a sore throat.", "He was telling a secret."], ["Tap the sentence that shows the dragon liked to read.", "He came back the next day"]],
  duckhats: [["What was the snail eating?", "a leaf", "a hat", "a medal"], ["Why did the ducks lose?", "They stopped to sort their hats.", "They fell asleep.", "The snail was very fast."], ["Tap the sentence that tells how long the ducks took.", "three hours"]],
  toaster: [["What was the toaster's name?", "Kevin", "Frog", "Rocky"], ["Why did Dad let the toaster stay?", "It got the frog to sleep.", "It made good toast.", "It stopped singing."], ["Tap the sentence that tells where the toast went.", "hit the ceiling"]],
  gravel: [["What flavour did the sister get?", "soup", "sock", "gravel"], ["Why was there a long line the next week?", "People wanted chocolate.", "People wanted socks.", "The shop was closed."], ["Tap the sentence that tells why anyone would order gravel.", "did not want to be rude"]],
  goldfish: [["How big was Thunder?", "as big as a carrot", "as big as a horse", "as big as a castle"], ["Why did the troll let Sir Todd cross?", "A goldfish is not a horse.", "Sir Todd paid him.", "The troll fell asleep."], ["Tap the sentence that tells what Thunder got.", "a bigger bucket"]]
};

(() => {
  const WF = window.WordForge, X = window.WordForgeExtras;
  if (!WF || !X) return;
  const { h } = WF;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Split into sentences. A lower-case word after "it!" carries on the same one: "Try it!" said Zoe.
  function sentences(text) {
    const words = text.trim().split(/\s+/), out = [];
    let cur = [];
    words.forEach((w, i) => {
      cur.push(w);
      const next = words[i + 1];
      if (!next || (/[.!?]["”]?$/.test(w) && !/^Dr\.$/.test(w) && !/^[a-z]/.test(next))) { out.push(cur.join(' ')); cur = []; }
    });
    return out;
  }

  // Shows the questions when this story still needs them, then calls done({ right, of, blocks }).
  // Returns false (and does nothing) when there is nothing to ask.
  function storyQuiz(app, story, done) {
    const qs = window.STORY_QUESTIONS[story.id];
    const seen = WF.state.quiz || (WF.state.quiz = {});
    if (!qs || seen[story.id]) return false;
    let n = 0, right = 0;
    const passage = h('div', { class: 'passage quiz-story' });
    const panel = h('div', { class: 'quiz-panel', 'aria-live': 'polite' });
    const spans = sentences(story.text).map((s) => h('span', { class: 'quiz-sentence' }, s));
    passage.append(...spans.flatMap((s) => [s, ' ']));
    app.appendChild(h('div', { class: 'quiz-screen' }, h('h2', null, story.title), h('div', { class: 'quiz-cols' }, passage, panel)));

    function ask() {
      const [question, ...answers] = qs[n], find = n === 2;
      let tries = 0, locked = false;
      const fb = h('div', { class: 'quiz-feedback' }, find ? '👆 Tap it in the story.' : 'Not sure? Look back in the story.');
      const pick = (el, ok) => {
        if (locked || el.classList.contains('dim')) return;
        if (!ok) {
          tries++;
          el.classList.add('dim');
          WF.beep('bad');
          fb.textContent = find ? 'Not that one. Read the next one.' : 'Good try! Look back in the story.';
          return;
        }
        locked = true;
        if (!tries) right++;
        el.classList.add('right');
        WF.beep('good');
        fb.textContent = tries ? 'You found it!' : '⭐ Right first time!';
        panel.appendChild(h('button', { class: 'btn quiz-next', onclick: () => { n++; if (n < qs.length) ask(); else end(); } }, n < 2 ? 'Next' : 'Show my score'));
      };
      spans.forEach((s) => {
        s.classList.remove('dim', 'right');
        s.classList.toggle('pickable', find);
        s.onclick = find ? () => pick(s, answers.some((a) => s.textContent.includes(a))) : null;
      });
      panel.replaceChildren(
        h('div', { class: 'quiz-count' }, `Question ${n + 1} of ${qs.length} · no timer`),
        h('div', { class: 'quiz-q' }, h('span', null, question),
          h('button', { class: 'speak-btn', 'aria-label': 'Hear the question', onclick: () => WF.sayLine('question.' + story.id + '.' + n) }, '🔊')),
        find ? '' : h('div', { class: 'quiz-options' }, shuffle(answers).map((a) => {
          const b = h('button', { class: 'quiz-option', onclick: () => pick(b, a === answers[0]) }, a);
          return b;
        })), fb);
    }
    function end() {
      const blocks = right * 2 + (right === qs.length ? 4 : 0);
      seen[story.id] = { right, of: qs.length, t: Date.now() };
      if (blocks) WF.earn(blocks); else WF.save();
      WF.clear();
      done({ right, of: qs.length, blocks });
    }
    ask();
    return true;
  }
  // True stories: meet the key words before the timed read. Tap a card to hear
  // Michael say the word and what it means. Returns false if there are none.
  function wordsFirst(app, story, start, back) {
    if (!story.words?.length) return false;
    app.appendChild(h('div', { class: 'quiz-screen words-first' },
      h('h2', null, story.title),
      h('div', { class: 'words-lead' }, 'Words to know first. Tap one to hear it.'),
      h('div', { class: 'words-cards' }, story.words.map(([word, meaning], i) => {
        const card = h('button', { class: 'word-card', onclick: () => { card.classList.add('heard'); WF.sayLine('gloss.' + story.id + '.' + i); } },
          h('b', null, word), h('span', null, meaning));
        return card;
      })),
      h('div', { class: 'words-actions' },
        h('button', { class: 'btn secondary', onclick: back }, 'Back'),
        h('button', { class: 'btn words-go', onclick: start }, 'Read it'))));
    return true;
  }
  X.wordsFirst = wordsFirst;
  X.storyQuiz = storyQuiz;
  X.storySentences = sentences;   // for tests
})();
