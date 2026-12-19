# Block Fortress preview

[Open the prototype](https://applemac84.github.io/tester/fortress/). The reading game still uses the original house.

**Build my own** starts with demo blocks. The shop uses the complete Word Forge house catalogue, including starter finishes, original item IDs, prices and prerequisites. The Moat opens the outer islands. **Preview** restores the free showcase stages. Both modes share a demo balance. Neither spends reading rewards.

**View in 3D** shows owned collectibles for a category or room. Tap a model to put it on display at HQ. One favourite from each category appears at a time. The dragon, coaster, race car, rocket, books, bed and computer have permanent spots once purchased.

## Check a saved house

Open the menu, tap **Copy my house**, then **From this iPad**. The prototype reads the local Word Forge save only on request. If the game and the browser have separate storage, use **Copy backup** on the game’s parent screen, then **Paste backup** in this menu. The backup stays on the device.

The prototype merges purchases into the demo and adopts the selected finishes. The match count refers to the source house. Existing demo purchases stay available. Unknown IDs stop the copy. The import never writes to the game key or transfers the bank, reading log, loot or other progress. The prototype stores its own progress under `word-forge.hq-demo.1`. **Reset demo** only resets the demo.

## Rebuild

Run `npm ci`, `node check.cjs` and `node build.cjs` from this folder. The builder takes the catalogue directly from `../docs/house.js`. Commit the regenerated `../docs/fortress/index.html` with source changes. The bundle includes Three.js, the font and licence notices.
