# Sky Jungle

The Word Forge parent page owns the save and awards every live prize. The iframe displays a snapshot. Rebuild it from this directory with `node build.cjs --live` after installing the Fortress dependencies. The separate published demo is a standalone snapshot. Running the builder without --live targets that demo. Changes to companions.js also require rebuilding the house with `node build.cjs` from fortress.

## Collection

- There are 32 skins, 42 base pets, 42 armoured forms, 15 auras and 141 boss cards. The Vault and Block Fortress share the Crystal Depths, Neon Overdrive and The Forgotten Wilds portraits in `../fortress/portraits.js`.
- Chest odds by rarity and duplicate blocks stay the same. Chests contain base pets, non-starter skins and shiny cards. Only a boss win gives a regular card.
- Three copies unlock a free evolution. Keep every original. One or two missing copies can be covered with stars after the first pet is found.
- Each three extra copies and each five boss victories earn a star independently. Forge a missing chest item for one star. Spending requires a second tap. The available balance is derived from lifetime counts minus starsUsed.
- Claim Mythic cards after three victories over the same boss or collecting its regular and shiny cards. Collect both skins and all three base pets in a set to claim its Mythic aura. The other eight auras use the number of opened chests.
- Existing copies, opened chests and wins count immediately. Opening the collection does not spend anything. Claim buttons add rewards through the same save guard as chests.
- Block Fortress shows the equipped skin, pet, aura and pinned boss card. Its shop pets remain separate.

## Checks

Run `node integration.cjs --upgrade` with playwright-core available and Edge installed. The test uses a temporary browser profile and compares the v23 save before and after upgrading. Run `node integration.cjs --published` for an isolated check on GitHub Pages.
