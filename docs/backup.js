// The game always saves locally first. Firebase is optional and parent-only.
(() => {
  'use strict';
  const PREF = 'wordforge.cloud.v1';
  // Set when backups that were on stop for any reason except signing out, so
  // the parent screen and the gear keep saying so until they are turned on again.
  const STOPPED = 'wordforge.cloud.stopped';
  const DAY = 86400000;
  let game, client, loading, panel, note = '', history, timer, pending, flight;
  let busy = false, epoch = 0, retry = 15000, previous = '';
  let binding = null;
  const config = window.FORGE_FIREBASE;
  const title = 'Automatic cloud backup';
  const msg = text => { note = text; if (panel?.isConnected) panel.querySelector('[role=status]').textContent = text; };
  const saved = () => localStorage.getItem(game.key);
  const date = ms => new Date(ms).toLocaleString();
  const active = () => binding && client?.user()?.uid === binding.uid && client.user().emailVerified;

  // Keep recent changes and the first snapshot of each day. Use server time
  // from the previous commit to decide which protected days may be retired.
  function retention(items) {
    const keep = [], drop = [];
    const latest = items[0]?.time || 0;
    const today = Math.floor(Date.now() / DAY);
    const daily = !latest || today > Math.floor(latest / DAY);
    items.forEach((item, i) => {
      if (i < 9 || (item.daily && item.time >= latest - 31 * DAY)) keep.push(item);
      else drop.push(item);
    });
    if (keep.length >= 50) throw Error('Check backup timestamps');
    return { daily, keep, drop };
  }
  function payload(raw) {
    let data;
    try { data = game.parseBackup(raw); } catch { throw {code:'bad-save'}; }
    delete data.settings.playerName;
    delete data.settings.voiceURI;
    delete data.settings.voiceName;
    data.micTest = [];
    data.log = data.log.map(({heard, ...result}) => result);
    const json = JSON.stringify(data);
    if (new TextEncoder().encode(json).length > 1000000) throw Object.assign(Error(), {code:'large'});
    return json;
  }
  async function open() {
    if (client) return client;
    if (!loading) loading = (async () => {
      if (!window.openForgeFirebase) await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'firebase-client.js'; script.onload = resolve; script.onerror = reject;
        document.head.appendChild(script);
      });
      client = await window.openForgeFirebase(config);
      return client;
    })().finally(() => { loading = null; });
    return loading;
  }
  function stopped() {
    try { return JSON.parse(localStorage.getItem(STOPPED)); } catch { return null; }
  }
  function pause(reason = 'A restore or reset paused them.') {
    try {
      if (!reason) localStorage.removeItem(STOPPED);
      else if (localStorage.getItem(PREF)) localStorage.setItem(STOPPED, JSON.stringify({ time: Date.now(), reason }));
    } catch {}
    epoch++;
    clearTimeout(timer);
    binding = null; pending = null; previous = ''; history = null;
    localStorage.removeItem(PREF);
    msg('Automatic backup is off. Existing cloud copies are unchanged.');
  }
  function schedule(ms = 8000) {
    clearTimeout(timer);
    timer = setTimeout(flush, ms);
  }
  function changed(raw) {
    if (!binding || pending === raw) return;
    const first = !pending;
    pending = raw;
    if (first) {
      if (!navigator.onLine) msg('Offline. Changes saved here will retry when online.');
      schedule();
    }
  }
  const errors = {
    'auth/invalid-email':'Enter your parent email.',
    'auth/email-already-in-use':'Account already exists. Sign in or reset the password.',
    'auth/weak-password':'Choose a longer password.',
    'auth/invalid-credential':'Check your email and game password.',
    'auth/too-many-requests':'Too many attempts. Please try again later.',
    'permission-denied':'This account cannot access the backups. Check the email shown below, or sign out and sign in again.',
    'changed-head':'Another device backed up progress. Review the available copies before continuing.',
    'bad-index':'The cloud history could not be verified. No backup was replaced.',
    'bad-save':'Progress could not be validated. Cloud copies were left alone. Keep a manual copy in Data.',
    'large':'Save too large for cloud backup. Use Copy backup below.',
    'cancelled':'Backup paused. Check for another open game tab.',
    'local':'Local storage unavailable. Make a manual copy in Data.',
    'signed-out':'Sign in with the verified parent account to resume backups.'
  };
  const errorText = e => errors[e?.code] || 'Could not reach Firebase. Check your connection and try again.';
  function stop(e) {
    try { pause(errorText(e)); } catch {}
    msg(errorText(e));
    render();
  }
  async function flush(force = false) {
    if (flight) return flight;
    if (!pending || !binding) return;
    if (!navigator.onLine) { msg('Offline. Changes saved here will retry when online.'); return; }
    const start = epoch, base = binding, raw = pending;
    const current = () => start === epoch && active() && localStorage.getItem(PREF) === JSON.stringify(base);
    flight = (async () => {
      try {
        await open();
        if (epoch !== start) return;
        if (!active()) throw {code:'signed-out'};
        if (!current() || saved() !== raw) {
          if (pending !== raw && current()) return;
          throw {code:'cancelled'};
        }
        const json = payload(raw);
        if (!force && json === previous) { if (pending === raw) pending = null; return; }
        msg('Saving a cloud copy…');
        const id = await client.write(base.head, json, game.preview(JSON.parse(json)), current);
        if (!current()) return;
        const next = {uid:base.uid, head:id, time:Date.now()};
        try { localStorage.setItem(PREF, JSON.stringify(next)); } catch { throw {code:'local'}; }
        binding = next;
        previous = json;
        history = null;
        if (pending === raw) pending = null;
        retry = 15000;
        msg('Last cloud backup · ' + date(next.time));
        render();
      } catch (e) {
        if (epoch !== start) return;
        if (errors[e?.code]) stop(e);
        else {
          msg('Cloud backup pending. Automatic retry is on. Your game is saved here.');
          retry = Math.min(300000, retry * 2);
        }
      }
    })();
    try { await flight; } finally {
      flight = null;
      if (pending && binding) schedule(pending === raw ? retry : 8000);
    }
  }
  function connect(api) {
    game = api;
    if (!config) return;
    try {
      const pref = JSON.parse(localStorage.getItem(PREF));
      if (pref?.uid && (pref.head === null || typeof pref.head === 'string')) {
        // A missing or unreadable local save must never replace a good cloud save.
        game.parseBackup(saved());
        binding = pref;
        note = pref.time ? 'Last cloud backup · ' + date(pref.time) : 'First cloud backup pending.';
      }
    } catch { stop({code:'local'}); }
    window.addEventListener('online', () => schedule(500));
    window.addEventListener('storage', e => {
      if (binding && (e.key === PREF || e.key === game.key || e.key === null)) {
        epoch++; binding = null; pending = null;
        msg('Another tab changed this save. Reopen the game before playing.'); render();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (pending && navigator.onLine) flush();
    });
    window.addEventListener('pagehide', () => flush());
  }
  async function refresh() {
    try { history = await client.history(); }
    catch (e) {
      if (e?.code !== 'permission-denied') throw e;
      // The email may have been verified after this sign-in: get a fresh pass and try once more.
      await client.refresh();
      history = await client.history();
    }
    msg(history.length ? 'Latest cloud copy · ' + date(history[0].time) : 'No cloud copies yet. Start with the device that has your progress.');
  }
  async function enable(head) {
    const raw = saved();
    const summary = game.preview(game.parseBackup(raw));
    if (!confirm('Use this device for automatic backups?\n\nThis device\n' + summary +
      (head ? '\n\nLatest cloud copy\n' + head.summary + '\n\nThe earlier copy will stay in backup history.' : ''))) return;
    localStorage.removeItem(PREF);
    const next = {uid:client.user().uid, head:head?.id || null, time:0};
    localStorage.setItem(PREF, JSON.stringify(next));
    localStorage.removeItem(STOPPED);
    epoch++; binding = next; pending = raw;
    await flush(true);
  }
  function render() {
    if (!panel) return;
    const {h} = window.WordForge;
    const actions = h('div', {class:'row', style:'justify-content:flex-start;flex-wrap:wrap;gap:10px'});
    const status = h('p', {role:'status','aria-live':'polite'}, note || 'Backups are off. Your progress is saved on this device.');
    panel.replaceChildren(h('h3', null, title), status);
    const button = (text, fn, main = false) => h('button', {
      class:'btn small' + (main ? '' : ' secondary'), disabled:busy,
      onclick: async () => {
        if (busy) return;
        busy = true;
        const current = panel;
        current.querySelectorAll('button').forEach(b => b.disabled = true);
        try { await fn(); }
        catch (e) { msg(errorText(e)); }
        finally { busy = false; render(); }
      }
    }, text);
    const off = !binding && stopped();
    if (off && !note.includes(off.reason)) {
      panel.append(h('p', {class:'cloud-stopped', style:'color:#ffd166;font-weight:700'},
        '⚠️ Automatic backups stopped on ' + date(off.time) + '. ' + off.reason + ' Turn them on again to keep backing up.'));
    }
    const user = client?.user();
    if (user?.email) panel.append(h('p', {class:'cloud-user'}, 'Signed in as ' + user.email));
    if (binding && !client) {
      panel.append(h('p', null, 'Automatic backups are turned on for this device.'));
    }
    if (!client) {
      actions.append(button(binding ? 'Manage cloud backups' : 'Set up or restore', async () => {
        msg('Connecting…');
        await open();
        if (client.user()?.emailVerified) await refresh();
        else msg('Sign in with your parent email and a separate game password.');
      },true));
    } else if (!user) {
      const input = (type, label, auto) => h('input', {type, autocomplete:auto, placeholder:label,
        'aria-label':label, autocapitalize:'off', spellcheck:'false',
        style:'width:min(100%,460px);display:block;box-sizing:border-box;padding:13px;margin:10px 0;font-size:18px;border-radius:12px;color:#12214a;background:white'});
      const email = input('email', 'Parent email', 'username');
      const password = input('password', 'Game password', 'current-password');
      panel.append(email, password);
      actions.append(button('Sign in', async () => {
        await client.signIn(email.value.trim(), password.value);
        if (client.user().emailVerified) await refresh();
        else msg('Check your email to verify the account.');
      },true), button('Create parent account', async () => {
        if (!email.value.trim() || password.value.length < 10) {
          msg('Enter a parent email and a separate game password of at least 10 characters.'); return;
        }
        await client.register(email.value.trim(), password.value);
        msg('Open the verification link in your email, then come back here.');
      }),button('Forgot password', async () => {
        if (!email.value.trim()) { msg('Enter the parent email first.'); return; }
        await client.reset(email.value.trim()); msg('Check your email for a password reset link.');
      }));
    } else if (!user.emailVerified) {
      actions.append(button('I verified my email', async () => {
        await client.refresh();
        if (client.user().emailVerified) await refresh();
        else msg('Open the verification link first.');
      },true),button('Resend verification', async () => {
        await client.resend(); msg('Check your email.');
      }));
    } else {
      if (binding) actions.append(button('Back up now', async () => {
        if (flight) await flight;
        if (binding) { pending = saved(); await flush(true); }
      },true));
      actions.append(button('View cloud copies', refresh));
      if (history && !binding) actions.append(button('Turn on automatic backups', () => enable(history[0]),true));
      if (history?.length) {
        const list = h('select', {'aria-label':'Cloud copy',class:'voice-select',style:'width:100%;margin:10px 0;font-size:17px'},
          history.map((item,i) => h('option',{value:i},date(item.time) + ' · ' + item.summary)));
        const choices = history;
        panel.append(list,button('Review and restore', async () => {
          const choice = choices[Number(list.value)];
          const json = await client.read(choice.id);
          if (game.restoreBackup(json, true)) {
            msg('Restored on this device. Review cloud copies before turning backups back on.');
            await refresh();
          }
        }));
      }
    }
    if (user) actions.append(button('Sign out', async () => {
      pause(null); await client.signOut(); msg('Signed out. Cloud backups are off.');
    }));
    panel.append(actions, h('p',null,'Backs up progress, rewards, reading results, secret codes and settings to Firebase. Player name, speech transcripts and recordings stay here. Use one device at a time. A restore or reset pauses uploads.'));
  }
  function card() {
    if (!config) return null;
    panel = window.WordForge.h('div', {class:'card', id:'cloud-backup'});
    render();
    return panel;
  }
  window.ForgeCloud = {connect, changed, pause, card, retention, stopped: () => !binding && !!stopped()};
})();
