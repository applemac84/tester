# Word Forge backups

The main save remains in localStorage under `wordforge.v1`. The game calls `ForgeCloud.changed` only after a successful write. The cloud preference is deliberately separate from the save and clipboard export. It carries the parent UID and last accepted cloud revision. Sign-in persistence is managed by the Firebase SDK.

The public Firebase Web configuration lives in `docs/firebase-config.js`. Never commit a parent email, password, service account or private key. The deployed Firestore rules hold the verified parent email. Keep those rules private and do not replace them with Firebase test mode.

The client uses email/password sign-in with verified email and a Firestore Lite transaction. `backup/index` contains head, history and server updated time. Each immutable `snapshots/{id}` has payload, daily and server creation time. The transaction checks the previous head and updates the index, creates the new snapshot and prunes old snapshots together. Database rules require verified parent access and protect daily snapshots for 30 days. No list access is needed. A pass issued before the email was verified is refused, so the game refreshes it once and tries again (v72). Backups are for recovery, not multi-device syncing.

## Rebuild and test

From the repository root run `npm ci --prefix backups` and `npm run build --prefix backups` when changing the client. The local bundle allows offline startup and loads only after a parent opts in or opens setup. The tests use Playwright Core with Microsoft Edge by default, or set BROWSER_CHANNEL for another installed browser.

- `node backups/integration.cjs` exercises local save, consent, offline retries, conflict handling, history, restore and undo with a simulated account.
- `node backups/sdk.cjs` checks the shipped Firebase SDK against intercepted Firestore responses.

No test needs a parent password or an existing save. Bump the service worker version when publishing changes.
