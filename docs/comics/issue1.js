/*
  HERO CHRONICLES, ISSUE 1: A STRING OF TROUBLE. Words, questions and art spec in one place;
  the reader is ../comics.js. All words are live text, never part of a picture.

  Each panel: id, look ('cinematic' | 'classic' | 'living'), text, art (what to draw) and
  side (where the main character stands, so the text can take the other half in portrait).
  text kinds: cap = caption box, say = speech bubble (who), sfx = comic sound (may break the frame).
  Finished art: save comics/1/<id>.webp, add the id to `ready`. Optional comics/1/<id>-front.webp
  (transparent, drawn over the frame) goes in `front`. Until then `mock` draws a stand-in.
  pet: [x%, y%, size%] = a clear spot where the game draws the player's own pet.
  A question's first answer is the right one. Each wrong one has a funny result to read.
*/
(window.COMICS || (window.COMICS = [])).push({
  id: 'string', no: 1, title: 'A String of Trouble', villain: 'Skybreaker', burst: '#e74822', ready: ['1a', '1b', '2a', '2b', '3a', '3b', '4a', '4b', '5a', '5b', '6a', '6b', '7a', '7b', '8a', '8b', '9a', '9b', '10a', 'cover', 'map1'], front: [],
  pages: [
    { id: 'p1', panels: [
      { id: '1a', look: 'cinematic', side: 'right', text: [{ cap: 'It was a sunny day in the Sky Kingdom. Then everything went dark.' }],
        art: 'Wide view of the floating islands and castle of the Sky Kingdom on a bright day. One huge dark shadow with straight edges falls across the islands. Do not show what makes the shadow.', mock: [['🏰', 72, 74, 34], ['🏝️', 26, 84, 24]] },
      { id: '1b', look: 'classic', side: 'left', pet: [80, 84, 20], text: [{ who: 'Rivet', say: 'Look up! Something big is coming!' }],
        art: 'Close on Rivet, eyes wide and mouth a small round O, staring up past the top of the frame. Shadow over half of his face.', mock: [['rivet0', 34, 70, 58]] }] },
    { id: 'p2', panels: [
      { id: '2a', look: 'living', side: 'right', text: [{ cap: 'A giant kite came down from the clouds.' }, { sfx: 'KRAKOOM!' }],
        art: 'Skybreaker (same red and cream kite as the giant cover) bursts down through the clouds with lightning behind him. His ribbons and one wing tip break out of the frame.', mock: [['villain', 60, 68, 66]] },
      { id: '2b', look: 'classic', side: 'left', text: [{ who: 'Skybreaker', say: 'I took all the wind, and I hid it! Now I rule the skies! Ha ha ha!' }],
        art: 'Skybreaker leans in, very close and very proud. Plain blue sky, no clouds moving, nothing that shows where the wind is.', mock: [['villain', 42, 72, 78]] }] },
    { id: 'p3', panels: [
      { id: '3a', look: 'cinematic', side: 'right', text: [{ cap: 'Now the wind was gone. Flags hung down. The big windmill stopped.' }],
        art: 'The village square. Flags hang straight down, a pinwheel droops, a windmill stands still. Quiet and a little sad.', mock: [['🏡', 72, 76, 32], ['🚩', 36, 78, 18]] },
      { id: '3b', look: 'classic', side: 'left', text: [{ who: 'Mrs. Bun', say: 'My windmill makes the flour. No flour, no bread! Oh, what a day!' }],
        art: 'Mrs. Bun, a round, cheerful baker in the same blocky style as Rivet, holds up an empty flour sack. Empty bread shelves behind her. Her oven is not shown.', mock: [['👩‍🍳', 32, 74, 46]] }] },
    { ask: 'q1', q: "Why can't Mrs. Bun make bread?", back: 'p3', a: ['Her windmill has stopped.', 'Skybreaker ate her bread.', 'Her oven is too hot.'],
      wrong: { 1: 'Skybreaker shakes his head. "I only took the wind! I did not even get one bun."', 2: 'The oven is cold. A cat is asleep inside it.' } },
    { id: 'p4', panels: [
      { id: '4a', look: 'classic', side: 'left', pet: [80, 84, 20], text: [{ who: 'Rivet', say: 'Don’t worry, Mrs. Bun! Did you see where he hid the wind?' }],
        art: 'Rivet, fist up and cape flying, ready to help. Plain burst background.', mock: [['rivet1', 36, 72, 58]] },
      { id: '4b', look: 'classic', side: 'left', text: [{ who: 'Mrs. Bun', say: 'He flew past the tower. He went over the bridge. Then he dropped a blue bag down the old well.' }],
        art: 'Mrs. Bun points off to the side, out of the frame. Do not draw the tower, the bridge, the well or the bag here. That would give away the next question.', mock: [['👩‍🍳', 32, 78, 40]] }] },
    { ask: 'q2', q: 'Where is the wind? Tap the place.', back: 'p4', map: 'map1',
      art: 'Map of the village from above with four clear places, all the same size and brightness: a tower, a bridge, a well and the windmill. No bag, no kite, no arrows, no words.',
      a: ['well', 'tower', 'bridge', 'windmill'], spots: { well: ['🪣', 50, 76], tower: ['🗼', 16, 36], bridge: ['🌉', 82, 66], windmill: ['🏡', 58, 26] },
      wrong: { 1: 'A bird looks out of the tower. "No wind here," it says. "Just me and my nap."', 2: 'A goat lives under the bridge. "Go away," it says. "I am eating a sock."', 3: 'The windmill is still stopped. There is no wind in here.' } },
    { id: 'p5', panels: [
      { id: '5a', look: 'cinematic', side: 'right', text: [{ cap: 'Down in the well, the blue bag puffed and jumped! A long red string came out of the top.' }],
        art: 'Looking down into a deep stone well. At the bottom a fat blue bag glows and bulges. A long red string runs from it up and out of the frame.', mock: [['🪣', 64, 74, 34], ['🎒', 64, 52, 18]] },
      { id: '5b', look: 'classic', side: 'left', text: [{ who: 'Skybreaker', say: 'Hey! Do not pull that string! It makes me spin, and I get dizzy!' }],
        art: 'Skybreaker, high up, suddenly worried. Sweat drops. The red string hangs from his tail and out of the frame.', mock: [['villain', 42, 76, 62]] }] },
    { ask: 'q3', q: 'How can Rivet stop Skybreaker?', back: 'p5', a: ['Pull the red string.', 'Yell at the clouds.', 'Fill up the well with water.'],
      wrong: { 1: 'Rivet yells at a cloud. The cloud yells back. That did not help.', 2: 'Now the bag is wet, and so is Rivet. Skybreaker laughs at his wet socks.' } },
    { id: 'p6', panels: [
      { id: '6a', look: 'living', side: 'left', pet: [82, 86, 18], text: [{ cap: 'So Rivet pulled the string. He pulled it hard!' }, { sfx: 'WHIRRR!' }],
        art: 'Rivet heaves on the red string with both hands, feet dug in. The string runs out through the top of the frame.', mock: [['rivet1', 36, 72, 58]] },
      { id: '6b', look: 'living', side: 'right', text: [{ who: 'Skybreaker', say: 'Whoa! Everything is spinning! Why are there six of you?' }],
        art: 'Skybreaker spins like a top, eyes as spirals, ribbons whipping out past the frame.', mock: [['villain', 58, 72, 62, 150]] }] },
    { id: 'p7', panels: [
      { id: '7a', look: 'living', side: 'right', text: [{ cap: 'Skybreaker fell out of the sky and into a cart of hay.' }, { sfx: 'BONK!' }],
        art: 'Hay flies everywhere. Only Skybreaker’s tail and one ribbon stick out of the cart. Hay breaks the frame.', mock: [['🛒', 62, 78, 34], ['villain', 62, 62, 34, 200]] },
      { id: '7b', look: 'classic', side: 'left', text: [{ who: 'Skybreaker', say: 'I’m sorry. When there is no wind, I fall down. So I took it all, just for me.' }],
        art: 'Skybreaker sits in the hay, small and sad, looking at the ground. Soft evening light.', mock: [['villain', 38, 78, 48]] }] },
    { ask: 'q4', q: 'Why did Skybreaker take the wind?', back: 'p7', a: ['He wanted to stay up in the sky.', 'He wanted Mrs. Bun to be sad.', 'He wanted to sell it.'],
      wrong: { 1: 'Skybreaker shakes his head. "I like Mrs. Bun! Her buns are the best."', 2: 'Sell it? Skybreaker does not even have pockets.' } }
  ],
  choice: { q: 'What should Rivet do next? You pick!', open: 'Open the bag right now!', job: 'Give Skybreaker a job.' },
  ends: {
    open: { name: 'The Big Whoosh', panels: [
      { id: '8a', look: 'living', side: 'left', text: [{ cap: 'Rivet opened the bag. All the wind came out at once!' }, { sfx: 'WHOOSH!' }],
        art: 'The blue bag bursts open and wind blasts out in every direction. Rivet is blown backward, laughing. Leaves and buns break the frame.', mock: [['rivet2', 40, 72, 58]] },
      { id: '8b', look: 'classic', side: 'right', text: [{ cap: 'The windmill spun so fast that buns flew all over town. One landed on Skybreaker.' }, { who: 'Skybreaker', say: 'Nice! Now I have a hat!' }],
        art: 'Buns rain down on the village. Skybreaker, flying happily, wears one bun on his top corner like a hat.', mock: [['villain', 62, 80, 42], ['🍞', 64, 58, 14]] }] },
    job: { name: 'The Scary Helper', panels: [
      { id: '9a', look: 'classic', side: 'left', pet: [80, 86, 18], text: [{ who: 'Rivet', say: 'Come and help us! You can hold the bag and let out a little wind each day.' }],
        art: 'Rivet holds out a hand to Skybreaker’s ribbon. Friendly, warm light.', mock: [['rivet2', 36, 76, 52]] },
      { id: '9b', look: 'cinematic', side: 'right', text: [{ cap: 'Now Skybreaker turns the windmill. Mrs. Bun pays him in buns.' }, { who: 'Skybreaker', say: 'But I am still very scary.' }],
        art: 'Sunset. The windmill turns. Skybreaker, in a tiny baker’s hat, blows a gentle stream of wind from the bag and eats a bun.', mock: [['villain', 62, 80, 42], ['🏡', 26, 84, 22]] }] }
  },
  last: { id: 'last', panels: [
    { id: '10a', look: 'cinematic', side: 'right', wide: true, text: [{ cap: 'Far away in space, something very big began to sneeze.' }, { who: '???', say: 'Ah... ah... AH...' }],
      art: 'Deep space. Planets lean away from a huge dark shape with two glowing eyes squeezed shut, about to sneeze. Only hint at Void Emperor.', mock: [['🪐', 30, 76, 20], ['🌑', 68, 72, 40]] }] },
  next: 'Next issue: The Day Space Sneezed'
});
