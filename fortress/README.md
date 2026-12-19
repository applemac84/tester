# Block Fortress preview

The standalone page lives at [tester/fortress/](https://applemac84.github.io/tester/fortress/). It never reads or writes the Word Forge save. The preview and custom build share a single demo block balance under `word-forge.hq-demo.1`.

**Build my own** starts on an empty island. Buy Walls, then a Roof or Door. Build includes the 18 structural parts from the reading game. A subset of its finishes, furniture, pets and rides have 3D models. The Moat also opens the outer islands. **Preview** restores the six free showcase stages without selling anything. Add 500 demo blocks from the build menu to try expensive upgrades. New discoveries and dragon colours are demo features. There are no real reading rewards in the preview.

## Rebuild

From this folder run `npm ci`, `node check.cjs`, then `node build.cjs`. The builder takes item data from `../docs/house.js` at build time. Commit the rebuilt `../docs/fortress/index.html` alongside source changes. The page includes the font, WebGL 2 renderer and licence notices.
