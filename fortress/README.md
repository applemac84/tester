# Block Fortress

[Word Forge](https://applemac84.github.io/tester/) opens the 3D house from **My House**. The game loads the renderer in a frame and supplies the existing purchases, finishes and block balance. It checks and saves each purchase itself. No import is required. If WebGL 2 fails, the simpler house opens with the same purchases and balance.

Discoveries award trophies. Dragon colours are included with the dragon. Favourites, dragon colour, trophies and lighting are stored under `fortress` in the normal game backup. The house does not change the robot's loot pet.

## Pet Cove

With the moat built, press Pet Cove or tap the left island. Tap a plus to build and confirm the price. Each plot accepts any owned house or Vault pet, including armoured forms. Use the All, Vault, Armoured and House filters when selecting a resident. The game checks Vault ownership against the collection, and moving a pet costs no blocks or copies. A pet can stay with Rivet while living in one Cove spot. House IDs (p_frog) and Vault IDs (pet:frog) are distinct. Open Pets and choose a spot to move a pet, rename it or play again. Pick an occupied spot to swap residents. The dock automatically fills spare places. Three dock spots plus ten habitats can host thirteen pets at once. The dragon can visit while retaining its flight at HQ. Vault equipment is independent.

The game stores validated assignments as `fortress.residents`, keyed by plot ID. Nicknames are device-only display text. Six flags use the best level results at 1, 5, 10, 20, 30 and 47 Perfect levels. The original crystal discovery still works. Prices live in the cove array in `docs/house.js`.

For test builds, open the separate demo with `?cove` for a starter island or `?cove&full` for a furnished example. Each uses its own demo save. Standalone copies of the built demo named `Pet-Cove-Builder.html` and `Pet-Cove-Showcase.html` select those modes too. The live house cannot use these demo controls.

Drag with one finger to orbit and tilt, slide two fingers to pan, or pinch to zoom. Focus frames individual landmarks. The arrows tilt and the home icon resets the view. The camera hides controls for a screenshot. Tap again to show them.

Run `node fortress/cove-test.cjs` from the repository root with Playwright Core installed. Set COVE_SHOTS to an existing directory to capture example views.

## Separate demo

[The prototype](https://applemac84.github.io/tester/fortress/) has its own save. Its purchases and blocks stay in the demo.

**Build my own** starts with demo blocks. The shop uses the complete Word Forge house catalogue, including starter finishes, original item IDs, prices and prerequisites. The Moat opens the outer islands. **Preview** restores the free showcase stages. Both modes share a demo balance. Neither spends reading rewards.

**View in 3D** shows owned collectibles for a category or room. Tap a model to put it on display at HQ. One favourite from each category appears at a time. The dragon, coaster, race car, rocket, books, bed and computer have permanent spots once purchased.

## Try a saved house in the demo

Open the menu, tap **Copy my house**, then **From this iPad**. The prototype reads the local Word Forge save only on request. If the game and the browser have separate storage, use **Copy backup** on the game’s parent screen, then **Paste backup** in this menu. The backup stays on the device.

The prototype merges purchases into the demo and adopts the selected finishes. The match count refers to the source house. Existing demo purchases stay available. Unknown IDs stop the copy. The import never writes to the game key or transfers the bank, reading log, loot or other progress. The prototype stores its own progress under `word-forge.hq-demo.1`. **Reset demo** only resets the demo.

## Rebuild

Run `npm ci`, `node check.cjs` and `node build.cjs` from this folder. The builder takes the catalogue directly from `../docs/house.js`. Commit both generated files in `../docs/fortress/` and bump the version in `../docs/sw.js`. The game uses `house.html`, and the demo uses `index.html`. Both include Three.js, the font and licence notices.

With Playwright Core available to Node, run `node integration.cjs` for local tests, `node integration.cjs --upgrade` for the version 20 to 21 transition with Git history available, or `node integration.cjs --published` to check the published game. The default browser is Edge. Set `BROWSER_CHANNEL` to use another installed Chromium channel. The tests use synthetic saves in an isolated browser context.
