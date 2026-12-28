// Isolate the official SDK in a lazy-loaded bundle. No credentials in the save.
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification,
  sendPasswordResetEmail, reload
} from 'firebase/auth';
import { getFirestore, doc, collection, getDoc, serverTimestamp, runTransaction } from 'firebase/firestore/lite';

window.openForgeFirebase = async config => {
  const app = initializeApp(config, 'word-forge-backups');
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  const db = getFirestore(app);
  const index = doc(db, 'backup/index');
  const snapshots = collection(db, 'snapshots');
  await auth.authStateReady();

  const fail = code => { throw Object.assign(Error(code), { code }); };
  function unpack(snap) {
    if (!snap.exists()) return [];
    const { head, history, updated } = snap.data();
    if (!Array.isArray(history) || !head || history[0]?.id !== head || !updated ||
        !history.every(item => /^[A-Za-z0-9_-]+$/.test(item.id))) fail('bad-index');
    // The timestamp of the newest snapshot is the server time of the same commit.
    return history.map((item, i) => i ? item : { ...item, time: updated.toMillis() });
  }

  return {
    user: () => auth.currentUser,
    signIn: (email, password) => signInWithEmailAndPassword(auth, email, password),
    async register(email, password) {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(user);
    },
    resend: () => sendEmailVerification(auth.currentUser),
    reset: email => sendPasswordResetEmail(auth, email),
    async refresh() {
      await reload(auth.currentUser);
      await auth.currentUser.getIdToken(true);
    },
    signOut: () => signOut(auth),
    history: async () => unpack(await getDoc(index)),
    async read(id) {
      const snap = await getDoc(doc(snapshots, id));
      if (!snap.exists()) fail('missing-snapshot');
      return snap.data().payload;
    },
    async write(expected, payload, summary, current) {
      const target = doc(snapshots);
      return runTransaction(db, async tx => {
        const history = unpack(await tx.get(index));
        if ((history[0]?.id || null) !== expected) fail('changed-head');
        if (!current()) fail('cancelled');
        const { daily, keep, drop } = window.ForgeCloud.retention(history);
        const entry = { id: target.id, daily, summary };
        tx.set(target, { payload, daily, created: serverTimestamp() });
        tx.set(index, { head: target.id, history: [entry, ...keep], updated: serverTimestamp() });
        for (const old of drop) tx.delete(doc(snapshots, old.id));
        return target.id;
      });
    }
  };
};
