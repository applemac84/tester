# Issue 1 art: A String of Trouble

Made from `docs/comics/issue1.js` by `comics/art-brief.cjs`. Change the script, then run it again.

## Every picture
- **Square, 1024 × 1024 WebP** (the last, wide panel 1536 × 1536), saved as `docs/comics/1/<panel>.webp`. Aim for under 2 MB for the whole issue.
- **One square fits both ways of holding the iPad.** Side by side in landscape, the game trims about 5% off each side. Stacked in portrait, it shows only the band from about 30% to 91% of the height. Keep faces and the key action inside the box given for each panel.
- **Words go on top of the picture:** across the top in landscape, and on the half away from the character in portrait. Keep those areas simple.
- **No words, letters, bubbles or sound effects in the picture.** The game draws them so he can tap each word.
- **Never show an answer.** The notes say what to leave out.
- **Match** Skybreaker in `docs/giant/covers.webp` and Rivet in `docs/giant/issue.webp`. Draw Rivet in his classic orange. The game adds the player's own pet where a spot is listed.
- **Looks:** cinematic = a wide, lit scene. Classic = ink, flat colour and dots, calm behind the words. Living = action that breaks the frame. For those, a transparent `<panel>-front.webp` may also be added. It sits over the frame, 7% bigger on every side.

## Switching a picture on
Add the panel's id to `ready` in the script (and to `front` for a front layer), list the file in `docs/sw.js`, and raise its version. Panels without art keep their stand-in, so they can arrive one at a time. `cover` is also an id: portrait, 720 × 1000, with room for the title along the bottom.

## Panels
| Panel | Look | Draw | Faces and key action | Keep clear for his pet | Words on top |
| --- | --- | --- | --- | --- | --- |
| 1a | cinematic | Wide view of the floating islands and castle of the Sky Kingdom on a bright day. One huge dark shadow with straight edges falls across the islands. Do not show what makes the shadow. | x 58–92%, y 45–85% | no | Caption: It was a sunny day in the Sky Kingdom. Then everything went dark. |
| 1b | classic | Close on Rivet, eyes wide and mouth a small round O, staring up past the top of the frame. Shadow over half of his face. | x 8–42%, y 45–85% | 80%, 84%, 20% wide | Rivet: Look up! Something big is coming! |
| 2a | living | Skybreaker (same red and cream kite as the giant cover) bursts down through the clouds with lightning behind him. His ribbons and one wing tip break out of the frame. | x 58–92%, y 45–85% | no | Caption: A giant kite came down from the clouds.<br>SFX KRAKOOM! |
| 2b | classic | Skybreaker leans in, very close and very proud. Plain blue sky, no clouds moving, nothing that shows where the wind is. | x 8–42%, y 45–85% | no | Skybreaker: I took all the wind, and I hid it! Now I rule the skies! Ha ha ha! |
| 3a | cinematic | The village square. Flags hang straight down, a pinwheel droops, a windmill stands still. Quiet and a little sad. | x 58–92%, y 45–85% | no | Caption: Now the wind was gone. Flags hung down. The big windmill stopped. |
| 3b | classic | Mrs. Bun, a round, cheerful baker in the same blocky style as Rivet, holds up an empty flour sack. Empty bread shelves behind her. Her oven is not shown. | x 8–42%, y 45–85% | no | Mrs. Bun: My windmill makes the flour. No flour, no bread! Oh, what a day! |
| 4a | classic | Rivet, fist up and cape flying, ready to help. Plain burst background. | x 8–42%, y 45–85% | 80%, 84%, 20% wide | Rivet: Don’t worry, Mrs. Bun! Did you see where he hid the wind? |
| 4b | classic | Mrs. Bun points off to the side, out of the frame. Do not draw the tower, the bridge, the well or the bag here. That would give away the next question. | x 8–42%, y 45–85% | no | Mrs. Bun: He flew past the tower. He went over the bridge. Then he dropped a blue bag down the old well. |
| 5a | cinematic | Looking down into a deep stone well. At the bottom a fat blue bag glows and bulges. A long red string runs from it up and out of the frame. | x 58–92%, y 45–85% | no | Caption: Down in the well, the blue bag puffed and jumped! A long red string came out of the top. |
| 5b | classic | Skybreaker, high up, suddenly worried. Sweat drops. The red string hangs from his tail and out of the frame. | x 8–42%, y 45–85% | no | Skybreaker: Hey! Do not pull that string! It makes me spin, and I get dizzy! |
| 6a | living | Rivet heaves on the red string with both hands, feet dug in. The string runs out through the top of the frame. | x 8–42%, y 45–85% | 82%, 86%, 18% wide | Caption: So Rivet pulled the string. He pulled it hard!<br>SFX WHIRRR! |
| 6b | living | Skybreaker spins like a top, eyes as spirals, ribbons whipping out past the frame. | x 58–92%, y 45–85% | no | Skybreaker: Whoa! Everything is spinning! Why are there six of you? |
| 7a | living | Hay flies everywhere. Only Skybreaker’s tail and one ribbon stick out of the cart. Hay breaks the frame. | x 58–92%, y 45–85% | no | Caption: Skybreaker fell out of the sky and into a cart of hay.<br>SFX BONK! |
| 7b | classic | Skybreaker sits in the hay, small and sad, looking at the ground. Soft evening light. | x 8–42%, y 45–85% | no | Skybreaker: I’m sorry. When there is no wind, I fall down. So I took it all, just for me. |

### Ending: The Big Whoosh
| Panel | Look | Draw | Faces and key action | Keep clear for his pet | Words on top |
| --- | --- | --- | --- | --- | --- |
| 8a | living | The blue bag bursts open and wind blasts out in every direction. Rivet is blown backward, laughing. Leaves and buns break the frame. | x 8–42%, y 45–85% | no | Caption: Rivet opened the bag. All the wind came out at once!<br>SFX WHOOSH! |
| 8b | classic | Buns rain down on the village. Skybreaker, flying happily, wears one bun on his top corner like a hat. | x 58–92%, y 45–85% | no | Caption: The windmill spun so fast that buns flew all over town. One landed on Skybreaker.<br>Skybreaker: Nice! Now I have a hat! |

### Ending: The Scary Helper
| Panel | Look | Draw | Faces and key action | Keep clear for his pet | Words on top |
| --- | --- | --- | --- | --- | --- |
| 9a | classic | Rivet holds out a hand to Skybreaker’s ribbon. Friendly, warm light. | x 8–42%, y 45–85% | 80%, 86%, 18% wide | Rivet: Come and help us! You can hold the bag and let out a little wind each day. |
| 9b | cinematic | Sunset. The windmill turns. Skybreaker, in a tiny baker’s hat, blows a gentle stream of wind from the bag and eats a bun. | x 58–92%, y 45–85% | no | Caption: Now Skybreaker turns the windmill. Mrs. Bun pays him in buns.<br>Skybreaker: But I am still very scary. |

### Last page
| Panel | Look | Draw | Faces and key action | Keep clear for his pet | Words on top |
| --- | --- | --- | --- | --- | --- |
| 10a | cinematic | Deep space. Planets lean away from a huge dark shape with two glowing eyes squeezed shut, about to sneeze. Only hint at Void Emperor. | x 45–85%, y 45–85% | no | Caption: Far away in space, something very big began to sneeze.<br>???: Ah... ah... AH... |

## map1.webp, 1600 × 1000
Map of the village from above with four clear places, all the same size and brightness: a tower, a bridge, a well and the windmill. No bag, no kite, no arrows, no words.

He taps the picture, so each place must be centred here, in a clear circle 20% wide: well 50%, 76% · tower 16%, 36% · bridge 82%, 66% · windmill 58%, 26%..
