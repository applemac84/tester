/*
  SHORT PASSAGES: two per level, two or three sentences each, untimed. One takes the
  place of a building task when he is reading strongly (adapt.js decides).
  t  the passage     q  one question     a  answers, the right one first
  Every word needs a recording: run node check-word-audio.cjs after editing.
*/
window.PASSAGES = {
  a_e: [
    { t: "A snake sat by the gate with a plate of cake. The snake did not want to share. Then an ape came and ate it all!", q: "Who ate the cake?", a: ["the ape", "the snake", "the cook"] },
    { t: "We made a cave out of old boxes. It was safe and dark, so we put a lamp in it. Then we played a game until it got late.", q: "What was the cave made of?", a: ["old boxes", "stone", "snow"] }],
  i_e: [
    { t: "Five mice went for a ride on my bike. They went down the wide slide and hid behind a pine tree. I had to use cheese to get them back.", q: "How did the mice come back?", a: ["with cheese", "with a bell", "with a net"] },
    { t: "The kite went up in a fine line. Then the wind died, and the kite took a dive into the lake. It was time to get wet.", q: "Why did the kite fall?", a: ["The wind stopped.", "The line broke.", "A bird bit it."] }],
  o_e: [
    { t: "A mole woke up and poked his nose out of the hole. He smelled smoke. It was only his mom, who had burned the toast.", q: "What made the smoke?", a: ["burned toast", "a camp fire", "a stove on fire"] },
    { t: "The dog hid his bone under a stone. Then he forgot which stone it was. By lunch, he had dug nine holes and found one old flute.", q: "Why did the dog dig so many holes?", a: ["He forgot where the bone was.", "He liked the mud.", "He was looking for a flute."] }],
  ai: [
    { t: "The train had to wait because a snail was on the rail. The snail did not rush. It took all day, and the mail came late.", q: "Why was the mail late?", a: ["A snail was on the rail.", "It rained all day.", "The train ran out of gas."] },
    { t: "On a rainy day, we made clay dogs. My dog had a long tail, but the tail fell off. Now I say he is a pig.", q: "What went wrong with the clay dog?", a: ["Its tail fell off.", "It got wet in the rain.", "It broke in half."] }],
  ee: [
    { t: "The queen could not sleep. Each time she shut her eyes, a sheep walked by and said hello. She asked the sheep to leave, but there were sixteen more.", q: "What kept the queen awake?", a: ["the sheep", "a bad dream", "the heat"] },
    { t: "We ate lunch at the beach. A bird took a seat next to me and stared at my peach. I gave it one green bean, and it was not pleased.", q: "What did the bird want?", a: ["the peach", "the green bean", "a place to sleep"] }],
  oa: [
    { t: "A goat got on the boat and ate my coat. Then it ate the map. Now we float around, and nobody knows which way is home.", q: "Why are they lost?", a: ["The goat ate the map.", "The boat has a hole.", "It is too dark to see."] },
    { t: "Snow fell all night, so the road was gone. We dug a low hole in the snow and made a fort. A toad moved in before we did.", q: "Who used the fort first?", a: ["a toad", "the kids", "a goat"] }],
  igh: [
    { t: "Late at night, a bright light went by my window. I felt a slight fright. It was just my dad, looking for a snack with a flashlight.", q: "What was the bright light?", a: ["Dad's flashlight", "the moon", "a car"] },
    { t: "The bat takes flight at night. It flies high and finds bugs without using much light. By sunrise, it is back home and hanging upside down.", q: "When does the bat look for food?", a: ["at night", "at lunch", "at sunrise"] }],
  kn: [
    { t: "The knight knelt down to tie a knot in his shoe. His knees creaked, and his armour got stuck. He had to eat his lunch down there.", q: "Why did the knight stay on the ground?", a: ["His armour got stuck.", "He was asleep.", "He lost his shoe."] },
    { t: "I know how to wrap a gift, but I got it wrong. I wrapped my wrist to the box. Mom wrote a note that said, \"He comes with it.\"", q: "What was the funny mistake?", a: ["He wrapped his own wrist.", "He forgot the gift.", "He wrote on the box."] }],
  two1: [
    { t: "We had a picnic at sunset. A rabbit hopped into the basket and got stuck between a cupcake and a muffin. It did not look sad about it.", q: "Where did the rabbit get stuck?", a: ["in the basket", "in a tent", "under a napkin"] },
    { t: "The kitten lost a button from its little jacket. It looked in the cabin, the bathtub, and the garden. The button was in its own pocket.", q: "Where was the button?", a: ["in the kitten's pocket", "in the bathtub", "in the garden"] }],
  ar: [
    { t: "The farmer sat on the porch in the dark. A storm was coming, and the horses were scared. She parked the cart in front of the barn door to keep it shut.", q: "Why did she park the cart by the barn?", a: ["to keep the door shut", "to sell it", "to feed the horses"] },
    { t: "A shark swam up to the shore and asked for corn. Nobody in the yard knew what to say. The shark said, \"With a fork, please.\"", q: "What did the shark want to eat?", a: ["corn", "fish", "a fork"] }],
  er: [
    { t: "The nurse had a bird on her shirt. It would not get off, no matter how hard she turned. At last she gave it a tiny hat and let it work there.", q: "What did the nurse do in the end?", a: ["She let the bird work there.", "She took off her shirt.", "She called for help."] },
    { t: "My little sister dug in the dirt and found a purple worm. It was her first pet. She made it a skirt out of a fern leaf.", q: "What was the skirt made from?", a: ["a leaf", "a shirt", "paper"] }],
  oo: [
    { t: "The crew flew to the moon to eat soup. They forgot to bring spoons. Few things are messier than soup that floats around the room.", q: "What did the crew forget?", a: ["spoons", "soup", "boots"] },
    { t: "A goose got into the school pool. The coach blew her whistle, but the goose just grew louder. Now it has its own towel and a locker.", q: "What happened to the goose?", a: ["It got to stay.", "It was sent home.", "It fell asleep."] }],
  ou: [
    { t: "A brown cow stood in the middle of town. The crowd shouted and clapped, but she would not move. She was waiting for the bus.", q: "Why did the cow stay there?", a: ["She was waiting for the bus.", "She was lost.", "She was scared of the crowd."] },
    { t: "A mouse built a house under our couch. It had a tiny flower pot and a round door. The mouse frowned when I asked about the rent.", q: "Where did the mouse live?", a: ["under the couch", "in the wall", "behind the stove"] }],
  oi: [
    { t: "The boy found a coin in the soil and joined it to a chain. It made a loud noise when he ran. The cat did not enjoy it at all.", q: "How did the cat feel about the noise?", a: ["The cat hated it.", "The cat loved it.", "The cat did not hear it."] },
    { t: "Dad put oil in the pan and tried to boil an egg in it. That was not a good choice. We had toast wrapped in foil for dinner.", q: "What did Dad do wrong?", a: ["He tried to boil an egg in oil.", "He burned the toast.", "He dropped the pan."] }],
  two2: [
    { t: "Sixteen starfish held a football game on the seashore. Nobody could run, so the game went on until moonlight. The score was zero to zero.", q: "Why was the score so low?", a: ["Nobody could run.", "The ball was lost.", "It rained too hard."] },
    { t: "The snowman wore a raincoat to the market. He bought popcorn and a teapot, but he skipped the hot tea. He had his reasons.", q: "Why did the snowman skip the tea?", a: ["Hot tea would melt him.", "He had no money.", "The teapot was broken."] }],
  aw: [
    { t: "At dawn, a hawk saw a fawn asleep on the lawn. The hawk paused, yawned, and flew away. Even hawks need more sleep some days.", q: "What did the hawk do after it paused?", a: ["It yawned and left.", "It woke the fawn.", "It landed on the lawn."] },
    { t: "It was my fault that sauce got on the ceiling. I tried to drink it with a straw, and then I laughed. We hauled out the tall ladder to clean it.", q: "How did sauce get on the ceiling?", a: ["Someone laughed while drinking it.", "The jar blew up.", "A dog jumped on the table."] }],
  air: [
    { t: "A bear sat down in the barber's chair and pointed at his hair. The barber took great care not to stare. She gave him a trim and a free pear.", q: "Why did the bear go there?", a: ["to get his hair cut", "to eat a pear", "to scare the barber"] },
    { t: "I had one pair of socks to wear, and my sister took one of them. That is not fair. So now we each hop up the stairs on one warm foot.", q: "How many socks does each kid have?", a: ["one", "two", "none"] }],
  soft: [
    { t: "Two mice ran a race through the city for a slice of cheese. The first one tripped at a fence. The second one got lost in a cinema and saw a nice film.", q: "Why did the second mouse lose?", a: ["It got lost in a cinema.", "It tripped at a fence.", "It ate too much rice."] },
    { t: "A giant tried on a gym shirt, but it was not huge enough. He could only fit one thumb in it. Now he calls it his thumb jacket.", q: "What does the giant use the shirt for?", a: ["his thumb", "his head", "a tent"] }],
  le: [
    { t: "A little turtle wobbled to the middle of the table. It wanted the apple, but it got tangled in the tablecloth. Down came the apple, the candle, and the kettle.", q: "What was the turtle trying to get?", a: ["the apple", "the candle", "the kettle"] },
    { t: "I had to solve a riddle to open the bottle. It said, \"What gets wetter the more it dries?\" I giggled, because the answer was a simple towel.", q: "What was the answer to the riddle?", a: ["a towel", "a bottle", "a puddle"] }],
  ed: [
    { t: "Grandma baked a pie and rested it by the window. A raccoon grabbed it and walked off. She yelled, then laughed, because she had mixed up the salt and the sugar.", q: "Why did Grandma laugh?", a: ["The pie would taste awful.", "The raccoon fell down.", "She had another pie."] },
    { t: "We painted the fence and planted a sign that said, \"Wet paint.\" My brother touched it anyway. He looked at his green hand and acted surprised.", q: "What did the brother do?", a: ["He touched the wet paint.", "He painted the sign.", "He jumped the fence."] }],
  ing: [
    { t: "Dad was sleeping on the couch and snoring loudly. The dog started howling along. Soon the whole street was looking out the windows.", q: "Why were people looking out?", a: ["They heard the noise.", "They saw a fire.", "They smelled cooking."] },
    { t: "I was running late, so I tried eating toast while tying my shoes. Now my shoe is sticky, and my toast has a lace in it. Tomorrow I am waking up sooner.", q: "What will he do next time?", a: ["get up earlier", "skip his shoes", "make more toast"] }],
  ly: [
    { t: "The snail moved slowly but proudly to the finish line. A faster snail had already won. She waited kindly with a much bigger snack for both of them.", q: "What did the faster snail do?", a: ["She waited with a snack.", "She raced again.", "She went home sadly."] },
    { t: "My robot speaks too loudly at the library. I asked it to talk more softly. It quickly whispered, \"SORRY,\" and three books fell off the shelf.", q: "Did the robot learn to be quiet?", a: ["No, it was still too loud.", "Yes, it was perfectly quiet.", "It stopped talking."] }],
  three: [
    { t: "An elephant opened a hamburger stand. The line was very long, but he only sold one. He kept sitting on the tomatoes.", q: "Why did he sell only one?", a: ["He sat on the tomatoes.", "No one was hungry.", "He ran out of bread."] },
    { t: "A kangaroo took my umbrella and hopped to the waterfall. She held it up and got soaked anyway. Umbrellas do not work sideways.", q: "Why did the kangaroo get wet?", a: ["She held it the wrong way.", "The umbrella had a hole.", "She fell into the water."] }],
  y: [
    { t: "The shy puppy would not go outside on a stormy day. I dried its messy fur and gave it a funny hat. Now it only goes out if the hat comes too.", q: "What does the puppy need to go outside?", a: ["its hat", "a sunny day", "some candy"] },
    { t: "A spy tried to hide in a candy store. It was a clever plan, but he got hungry. The clerk found him by the pile of empty wrappers.", q: "How was the spy caught?", a: ["by his candy wrappers", "by his loud cry", "by his footprints"] }],
  ue: [
    { t: "The detective found one clue, a trail of blue glue. It led to a bruised suitcase full of fruit. Nobody had robbed the bank after all.", q: "What was in the suitcase?", a: ["fruit", "money", "glue"] },
    { t: "On our cruise, the captain spilled juice on his white suit. He said it was true art and that it had great value. We all bought a ticket to see it.", q: "What did the captain do about the stain?", a: ["He called it art.", "He washed his suit.", "He blamed the crew."] }],
  unre: [
    { t: "I had to unpack my bag, refill my bottle, and repack it all. Then Mom said the trip was next week. I was unhappy, but I was ready.", q: "Why was he unhappy?", a: ["He packed too early.", "He lost his bag.", "The trip was over."] },
    { t: "The magician tried to untie a knot with one hand. He could not undo it. He had to reread his own book, in front of the whole crowd.", q: "Why did he read his book?", a: ["to learn how to untie the knot", "to rest his hand", "to tell a story"] }],
  ful: [
    { t: "Be careful with the helpful robot. If you say you are thirsty, it brings a glass of water. If you say you are boiling, it brings the fire hose.", q: "What is the problem with the robot?", a: ["It takes words too exactly.", "It is always asleep.", "It is afraid of water."] },
    { t: "The fearless mouse had a hopeless plan. She would ask the cat, politely, to give back the cheese. The cat was so surprised that he did.", q: "Did the plan work?", a: ["Yes, the cat gave it back.", "No, the cat chased her.", "No, the cheese was gone."] }],
  tion: [
    { t: "Our train stopped at the wrong station on vacation. Dad said it was part of the adventure. Mom gave him directions and a look of caution.", q: "What went wrong?", a: ["They were at the wrong station.", "They missed the train.", "They forgot their bags."] },
    { t: "The wizard mixed a potion to make himself taller. He did not pay attention to the last instruction. Now only his ears are tall.", q: "Why did the potion go wrong?", a: ["He missed an instruction.", "He used too much water.", "Someone else drank it."] }],
  ture: [
    { t: "In the future, furniture may clean itself. My chair would need a holiday. There is a mixture of crumbs in it that should be studied by science.", q: "What does this tell you about the chair?", a: ["It is very dirty.", "It is brand new.", "It can talk."] },
    { t: "We went on a nature walk to take a picture of an owl. The creature sat still like a sculpture. After an hour, we found out that it was a sculpture.", q: "Why did the owl never move?", a: ["It was not a real owl.", "It was asleep.", "It was scared of them."] }],
  ph: [
    { t: "The dolphin won a trophy for making the crowd laugh. She took one photo with it and then dropped it in the pool. She had enough trophies already.", q: "Why did she drop the trophy?", a: ["She had plenty of them.", "It was too rough.", "She was angry."] },
    { t: "My nephew called the zoo on his phone and asked for an elephant. They said it was tough to deliver one. He asked if a small one would fit in a truck.", q: "What did the nephew want?", a: ["an elephant", "a truck", "a photo"] }],
  four: [
    { t: "An alligator got into the elevator and pushed every button. Nobody said a word. Everybody took the stairs from the second floor.", q: "Why did people take the stairs?", a: ["They were scared of the alligator.", "The elevator was broken.", "The stairs were faster."] },
    { t: "The caterpillar ate a whole watermelon in one afternoon. Then it tried to climb a leaf. The leaf had other plans.", q: "What most likely happened to the leaf?", a: ["It bent or broke.", "It grew bigger.", "It turned red."] }],
  ea2: [
    { t: "The weather was heavy and grey, so I wore my feather hat. The wind spread the feathers all over the meadow. Now a dozen birds follow me home.", q: "Why did the feathers come off?", a: ["The wind blew them away.", "The birds took them.", "The rain washed them off."] },
    { t: "I had bread in one hand and thread in the other. I was ready to make lunch and fix my sweater. Instead, I sewed my sandwich shut.", q: "What was the mistake?", a: ["He sewed up his lunch.", "He ate the thread.", "He burned the bread."] }],
  silent: [
    { t: "A lamb learned to climb the castle wall. The guards stood at the top and listened to it hum. They gave it a comb, a crumb of cake, and a very small sword.", q: "How did the guards treat the lamb?", a: ["They were kind to it.", "They chased it away.", "They did not see it."] },
    { t: "Do not whistle when you walk past the thistles. The bees think it is a song and fasten themselves to your hat. Stay calm, and talk about something dull.", q: "What makes the bees come?", a: ["whistling", "walking", "talking"] }],
  ou2: [
    { t: "My young cousin wanted double soup. He got into trouble when he poured it in his boots. He said it kept his feet warm for the whole country trip.", q: "Why did he pour soup in his boots?", a: ["to warm his feet", "to hide it", "to feed the dog"] },
    { t: "A group of tourists had one coupon for free toucan rides. Toucans are quite small. The tourists should have read it more carefully.", q: "What was wrong with the coupon?", a: ["Toucans are too small to ride.", "It was out of date.", "It was for a boat."] }],
  dismis: [
    { t: "My dog and I disagree about baths. I say he needs one, and he disappears. Yesterday I discovered him in the dryer, pretending to be a towel.", q: "How does the dog feel about baths?", a: ["He dislikes them.", "He enjoys them.", "He does not mind them."] },
    { t: "I misread the recipe and used a cup of salt. It was an honest mistake. Even the raccoon looked at the cake with distrust.", q: "What was the mistake?", a: ["using too much salt", "losing the recipe", "feeding a raccoon"] }],
  ment: [
    { t: "The robot made a statement to the class. It said that kindness was its favourite feeling. Then it gave the teacher a payment of nine paper clips.", q: "What did the robot give the teacher?", a: ["paper clips", "money", "a book"] },
    { t: "There was a moment of darkness when the lights went out. Then came great excitement, because Grandpa had put on his glowing underwear by mistake.", q: "Why was everyone excited?", a: ["They saw Grandpa's glowing underwear.", "The movie started.", "The lights came back on."] }],
  sion: [
    { t: "The spies had a secret mission. They had to turn off a very loud television. The decision was simple, but the remote was under a sleeping bear.", q: "What made the mission hard?", a: ["The remote was under a bear.", "The television was too big.", "It was too dark to see."] },
    { t: "There was a collision in the kitchen between a pie and my uncle. The explosion of blueberries reached the ceiling. My uncle said it was worth it.", q: "What did the pie hit?", a: ["my uncle", "the oven", "the cat"] }],
  able: [
    { t: "The invisible man bought a comfortable coat. Now everybody can see where he is, which is terrible for hide and seek. He still says the coat is washable.", q: "Why is the coat a problem for him?", a: ["People can see where he is.", "It is too small.", "It is not washable."] },
    { t: "Is this cookie edible? It is not breakable, and the dog will not go near it. My sister says it is possible to use it as a hockey puck.", q: "What is the cookie like?", a: ["very hard", "very soft", "very sweet"] }],
  homo: [
    { t: "Their dog is over there, next to the flower pots. He has a white flour moustache. I think I know who got into the kitchen.", q: "What did the dog get into?", a: ["the flour", "the garden", "the paint"] },
    { t: "Two bears went to the meeting too early. They could hear music, but nobody was here yet. So they ate all the meat and wrote a sorry note.", q: "What did the bears do while they waited?", a: ["They ate the meat.", "They played music.", "They went back to bed."] }],
  open: [
    { t: "The robot wanted to be a music teacher. Its students were silent, because they were tulips. It gave every one of them a perfect mark.", q: "Why were the students silent?", a: ["They were flowers.", "They were afraid.", "They were asleep."] },
    { t: "The pilot found a spider on the open map. The spider would not move, so the pilot flew around it. They landed in the wrong country, but the spider was happy.", q: "Why did they land in the wrong place?", a: ["The spider was on the map.", "The plane ran out of fuel.", "There was a storm."] }],
  orar: [
    { t: "The doctor looked in the mirror and saw a visitor behind her. It was a sailor with a hiccup problem. She said \"boo,\" and he was cured for a dollar.", q: "How did the doctor fix the hiccups?", a: ["She scared him.", "She gave him sugar.", "She sent him away."] },
    { t: "The tractor had a solar motor, so it only worked on sunny days. One cloudy morning, the farmer sang to it for an hour. The tractor did not care for the song.", q: "Why did the tractor not start?", a: ["There was no sun.", "It was out of gas.", "The motor was missing."] }],
  stack: [
    { t: "I carefully carried twelve eggs across the kitchen. My cat waited peacefully by the door, right where I could not see her. Carelessness had nothing to do with it.", q: "What most likely happened next?", a: ["He tripped over the cat.", "He cooked the eggs.", "The cat ate lunch."] },
    { t: "The knight fearlessly opened the dragon's door. The dragon was playfully painting its claws. It hopefully held out a second brush.", q: "What did the dragon want?", a: ["someone to paint with", "a fight with the knight", "to be left alone"] }],
  presub: [
    { t: "I overslept and missed the subway. I had to walk to school in my dad's overcoat. It dragged so much snow that I arrived with a snowman.", q: "Why did he have to walk?", a: ["He missed the subway.", "The subway was full.", "He lost his coat."] },
    { t: "The crew of the submarine forgot to preheat the oven. Dinner was cold, and the captain was not overjoyed. They ate frozen pizza at the bottom of the sea.", q: "Why was dinner cold?", a: ["The oven was not turned on early.", "The sea got into the oven.", "The captain liked it that way."] }],
  roots: [
    { t: "I took a photograph through a telescope and found a tiny face on the moon. I sent it to a television station. They said there was a bug on my lens.", q: "What was the face really?", a: ["a bug", "a crater", "an alien"] },
    { t: "The plane was on autopilot, so the pilot signed autographs. Then the autopilot asked for one too. Its name was Kevin, with two Ks.", q: "Who asked for the last autograph?", a: ["the autopilot", "a passenger", "the pilot's mom"] }],
  ous: [
    { t: "The famous chef made an enormous pancake. A curious crowd came to see it flipped. The first flip was glorious, and the second one landed on the crowd.", q: "What happened on the second flip?", a: ["The pancake fell on people.", "It landed in the pan.", "It stuck to the ceiling."] },
    { t: "I was nervous about the mysterious noise in the basement. I took a broom and a very serious face. It was only my brother, practising his monstrous laugh.", q: "What made the noise?", a: ["his brother", "a monster", "a broken pipe"] }],
  ough: [
    { t: "I thought I had caught a huge fish, although it did not pull very hard. I brought it up slowly. It was a boot, and it had a smaller boot inside.", q: "What was on the line?", a: ["a boot", "a huge fish", "some weeds"] },
    { t: "My daughter bought pizza dough and taught the dog to spin it. It went through the window and down the street. We ought to have closed that window.", q: "Where did the dough go?", a: ["out the window", "onto the dog", "into the oven"] }],
  five: [
    { t: "The hippopotamus applied to university. Her personality was excellent, but she did not fit through the door. They held the examination outside, in the pond.", q: "Why was the exam outside?", a: ["She could not fit inside.", "It was a hot day.", "The school was closed."] },
    { t: "Our refrigerator has a wild imagination. It hums at night and makes ice nobody asked for. Last week the electricity went out, and it told us it was meditating.", q: "What really made the refrigerator stop?", a: ["There was no electricity.", "It was empty.", "Somebody broke it."] }]
};
