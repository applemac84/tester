/*
  SILLY OR SENSIBLE: sentence bank
  t  the sentence
  s  true = silly, false = makes sense
  w  the word (or list of words) that makes it silly; null = the whole thing is silly
  Sensible ones include "tricky but true" facts that sound wrong.
  Edit freely, then bump VERSION in sw.js.
*/
window.SILLY = [
  // makes sense
  { t: "The cat sat on the mat and took a nap.", s: false },
  { t: "We wore our coats because it was cold outside.", s: false },
  { t: "The boat floated on the calm lake.", s: false },
  { t: "She turned on the light when it got dark.", s: false },
  { t: "A bird built a nest high up in the tree.", s: false },
  { t: "I ate my soup with a spoon at lunch.", s: false },
  { t: "The dog wagged its tail when we came home.", s: false },
  { t: "We planted seeds in the garden in the spring.", s: false },
  { t: "The knight rode his horse to the castle.", s: false },
  { t: "The farmer fed the cows and the sheep.", s: false },
  { t: "Rain fell from the grey clouds all day.", s: false },
  { t: "He kicked the ball into the goal.", s: false },
  { t: "The moon was bright in the night sky.", s: false },
  { t: "Mom put the milk in the fridge to keep it cold.", s: false },
  { t: "The kids built a big snowman in the yard.", s: false },
  { t: "We read a book about a brave rabbit.", s: false },
  // tricky, but true
  { t: "A whale is much bigger than a goat.", s: false },
  { t: "Some frogs live high up in trees.", s: false },
  { t: "A turtle carries its shell on its back.", s: false },
  { t: "Penguins are birds, but they cannot fly.", s: false },
  { t: "The sun is a star, even though it looks big.", s: false },
  { t: "A spider has eight legs, and an ant has six.", s: false },
  { t: "Bats sleep in the day and fly at night.", s: false },
  { t: "An owl can turn its head to look behind it.", s: false },
  { t: "A baby goat is called a kid.", s: false },
  { t: "Bees make honey from flowers.", s: false },
  { t: "Some fish make their own light deep in the sea.", s: false },
  { t: "Snow can fall even when the sun is out.", s: false },

  // silly: one word is wrong
  { t: "I brush my teeth with a spoon every night.", s: true, w: "spoon" },
  { t: "We wore our coats because it was hot outside.", s: true, w: "hot" },
  { t: "She turned on the light when it got sunny.", s: true, w: "sunny" },
  { t: "A bird built a nest high up in the soup.", s: true, w: "soup" },
  { t: "I ate my soup with a fork at lunch.", s: true, w: "fork" },
  { t: "The dog wagged its tail when the cake came home.", s: true, w: "cake" },
  { t: "We planted seeds in the bathtub in the spring.", s: true, w: "bathtub" },
  { t: "The knight rode his goldfish to the castle.", s: true, w: "goldfish" },
  { t: "The farmer fed the cows and the clouds.", s: true, w: "clouds" },
  { t: "He kicked the ball into the moon.", s: true, w: "moon" },
  { t: "The sun was bright in the middle of the night.", s: true, w: "night" },
  { t: "Mom put the milk in the oven to keep it cold.", s: true, w: "oven" },
  { t: "The kids built a big snowman out of pancakes.", s: true, w: "pancakes" },
  { t: "Dad cut the bread with a pillow.", s: true, w: "pillow" },
  { t: "The cat barked at the mailman.", s: true, w: "barked" },
  { t: "We ate breakfast at bedtime.", s: true, w: "bedtime" },
  { t: "She drank a big glass of cold rocks.", s: true, w: "rocks" },
  { t: "The snowman melted in the freezer.", s: true, w: "freezer" },
  { t: "The owl said moo from the top of the barn.", s: true, w: "moo" },
  { t: "He used a towel to get wet after his bath.", s: true, w: "wet" },
  { t: "I looked at the clock to see what colour it was.", s: true, w: "colour" },
  // silly, but tricky
  { t: "A whale is much smaller than a goat.", s: true, w: "smaller" },
  { t: "An ant has eight legs, just like a spider.", s: true, w: "eight" },
  { t: "Penguins fly high over the trees every morning.", s: true, w: ["fly", "high"] },
  { t: "My little brother is older than me.", s: true, w: "older" },
  { t: "The tree was so tall that it was shorter than me.", s: true, w: "shorter" },
  { t: "We put on our swimsuits to go skiing in the snow.", s: true, w: "swimsuits" },
  { t: "The boat floated across the dry sand.", s: true, w: ["dry", "sand"] },
  { t: "Bats sleep at night and fly in the day.", s: true, w: ["night", "day"] },
  // completely silly
  { t: "A goat in sunglasses drove a bus to the moon.", s: true, w: null },
  { t: "My pet rock won first place in the dance contest.", s: true, w: null },
  { t: "The pizza did a backflip and landed on the cat.", s: true, w: null },
  { t: "A dragon ordered a milkshake at the library.", s: true, w: null },
  { t: "The toaster sang a song to the sleepy frog.", s: true, w: null },
  { t: "Ten ducks in tiny hats raced a snail and lost.", s: true, w: null },
  { t: "My favourite ice cream flavour is gravel.", s: true, w: "gravel" }
];
