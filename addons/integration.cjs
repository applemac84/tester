// Add-on checks: secret codes, Silly or Sensible, streak shields, the reading-session
// bonus, Word Dash, Speed Reads (ghost, too-fast guard, charts), the teacher report and action breaks.
// Run from this folder: node integration.cjs   (BROWSER_CHANNEL=chromium where Edge is missing)
// Takes about four minutes; the Word Dash round runs its full 90 seconds.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path'), http = require('node:http')
const docs = path.resolve(__dirname, '../docs')
const KEY = 'wordforge.v1'
const types = { js: 'text/javascript', html: 'text/html', css: 'text/css', png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg', woff2: 'font/woff2', json: 'application/json' }
const server = http.createServer((req, res) => {
  const relative = decodeURIComponent(req.url.split('?')[0].slice(1)) || 'index.html'
  const f = path.resolve(docs, relative)
  if (!f.startsWith(docs + path.sep) || !fs.statSync(f, { throwIfNoEntry: false })?.isFile()) { res.writeHead(404); res.end(); return }
  res.setHeader('content-type', types[path.extname(f).slice(1)] || 'application/octet-stream')
  // The review test needs to know which task is on screen
  if (relative === 'game.js') return res.end(fs.readFileSync(f, 'utf8').replace('stage.dataset.kind = t.type;', 'window.currentTask = t; stage.dataset.kind = t.type;').replace('  function taskMemory(', '  window.testBoss = bossFight; window.testSignal = taskSignal; window.testPlan = planLevel; window.testStory = taskStory; window.testSort = taskSort;\n  window.testCamp = showCamp;\n  window.testFinish = finishLevel;\n  window.testMemory = (i, word) => { playLevel(i); const st = document.querySelector(".stage"); st.dataset.kind = "memory"; st.innerHTML = ""; taskMemory(st, { word, level: DATA.levels[i] }, () => {}); };\n  function taskMemory(').replace('      current = raw;', '      current = window.bossWord = raw;').replace('window.ForgeCloud?.connect({', 'window.testParse = parseBackup; window.ForgeCloud?.connect({'))
  res.end(fs.readFileSync(f))
})
const pad = n => String(n).padStart(2, '0')
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const daysAgo = (n, h = 16) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 0, 0, 0); return d }
const weekKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dayKey(d) }
const LEVELS = ['a_e', 'i_e', 'o_e', 'ai', 'ee', 'oa', 'igh', 'kn', 'two1', 'ar', 'er', 'oo', 'ou', 'oi', 'two2', 'aw', 'air', 'soft', 'le', 'ed', 'ing', 'ly', 'three']
function save({ settings = {}, ...extra } = {}, finished = 8) {
  const completed = {}, bossWins = {}
  LEVELS.slice(0, finished).forEach(id => { completed[id] = 1; bossWins[id] = 1 })
  return { v: 2, completed, bossWins, bank: 100, earned: 500, owned: [], equipped: {}, bossBest: {}, reads: {}, hints: {}, log: [], micTest: [],
    lootIntro: true, nextLegend: false, opened: 5, chests: { wood: 0, silver: 0, gold: 0 }, collection: { 'skin:classic': 1 },
    // Everyday words have their own section below; other sections play the level without them
    custom: {}, settings: { mode: 'together', sessionMinutes: 0, everyday: false, levelStories: false, ...settings }, ...extra }
}

// Name sections to run only those, e.g. node integration.cjs dash,reads (they can run side by side)
const only = process.argv[2]?.split(',')
const want = name => !only || only.includes(name)

;(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = 'http://127.0.0.1:' + server.address().port + '/'
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge', headless: true,
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  async function open(data) {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' })
    const p = await context.newPage()
    p.errors = []; p.on('pageerror', e => p.errors.push(e.message))
    await p.addInitScript(([k, s]) => {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak(u) { setTimeout(() => u.onend && u.onend(), 10) }, cancel() {}, getVoices() { return [] } } })
      window.SpeechSynthesisUtterance = function (t) { this.text = t }
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(s))
    }, [KEY, data])
    await p.goto(url)
    await p.waitForFunction(() => window.WordForge && document.querySelector('.sky-home'))
    p.read = async () => JSON.parse(await p.evaluate(k => localStorage.getItem(k), KEY))
    p.done = async () => { assert.deepEqual(p.errors, []); await context.close() }
    return p
  }
  try {
    // ---- Secret codes: near miss, unknown code, punctuation-proof unlock, single use ----
    if (want('codes')) {
      const p = await open(save())
      await p.evaluate(() => window.WordForge.showParent())
      await p.fill('input[placeholder="e.g. GOLD COIN"]', 'Gold Coin')
      for (const s of await p.$$('select')) if ((await s.innerText()).includes('Gold Chest')) await s.selectOption('gold')
      await p.click('text=Add code')
      assert.match(await p.innerText('.code-item'), /GOLD COIN/)
      await p.evaluate(() => window.WordForge.showQuests())
      const attempt = async c => {
        await p.fill('.code-input', c); await p.click('.code-card .claim-btn', { force: true }); await p.waitForTimeout(300)
        return (await p.$('.code-modal')) ? 'UNLOCKED' : (await p.innerText('.code-feedback')).trim()
      }
      assert.match(await attempt('gold kOIN'), /One letter is different/)
      assert.match(await attempt('bananas'), /isn't working/)
      const before = (await p.read()).chests.gold
      assert.equal(await attempt('gold-coin!'), 'UNLOCKED')
      const after = await p.read()
      assert.equal(after.chests.gold, before + 1)
      assert(after.codes.find(c => c.code === 'GOLD COIN').used)
      await p.evaluate(() => { document.querySelector('.code-modal')?.remove(); window.WordForge.showQuests() })
      assert.match(await attempt('GOLD COIN'), /already used/)
      await p.done()
      console.log('Secret codes passed')
    }

    // ---- Silly or Sensible: a full round, including "which word makes it silly?" ----
    if (want('silly')) {
      const p = await open(save())
      await p.click('.sky-link:has-text("Arcade")', { force: true })
      await p.click('.arcade-game.silly')
      for (let n = 0; n < 60 && !(await p.$('.silly-results')); n++) {
        if (await p.$('.silly-btn')) {
          const text = (await p.innerText('.silly-sentence')).replace(/\s+/g, ' ').trim()
          const silly = await p.evaluate(t => window.SILLY.find(x => x.t === t)?.s, text)
          assert.notEqual(silly, undefined, 'Sentence not found: ' + text)
          await p.click(silly ? '.silly-btn.silly' : '.silly-btn.sense')
        } else if (await p.evaluate(() => document.querySelector('.silly-prompt')?.textContent.includes('Which word'))) {
          const text = (await p.innerText('.silly-sentence')).replace(/\s+/g, ' ').trim()
          const words = await p.evaluate(t => [].concat(window.SILLY.find(x => x.t === t).w), text)
          for (const s of await p.$$('.silly-sentence .w')) {
            if (words.includes((await s.innerText()).toLowerCase().replace(/[^a-z0-9]/g, ''))) { await s.click(); break }
          }
          await p.waitForTimeout(1800)
        } else await p.click('.silly-buttons .btn')
        await p.waitForTimeout(150)
      }
      assert(await p.$('.silly-results'), 'Silly or Sensible round did not finish')
      const s = await p.read()
      assert.equal(s.silly.played, 1)
      assert(s.silly.best >= 8, 'All 8 answers were right')
      // Sentences just seen wait: the next round has none of them.
      assert.equal(s.silly.seen.length, 8)
      const next = await p.evaluate(() => { window.WordForgeExtras.playSilly(); return document.querySelector('.silly-sentence').innerText.replace(/\s+/g, ' ').trim() })
      assert(!(await p.evaluate(ids => ids.map(k => window.SILLY[k].t), s.silly.seen)).includes(next), 'Repeated straight away')
      await p.done()
      console.log('Silly or Sensible passed')
    }

    // ---- Streak shields: one missed day is covered; a long break restarts but keeps the best ----
    if (want('shields')) for (const [last, count, shields, best] of [[dayKey(daysAgo(2)), 6, 0, 6], [dayKey(daysAgo(4)), 1, 1, 5]]) {
      const p = await open(save({ streak: { count: 5, best: 5, last }, shields: 1, shieldWeek: weekKey() }))
      await p.evaluate(() => window.WordForge.track('build'))
      await p.waitForTimeout(500)
      const s = await p.read()
      assert.equal(s.streak.count, count); assert.equal(s.shields, shields); assert.equal(s.streak.best, best)
      await p.done()
    }
    if (want('shields')) console.log('Streak shields passed')

    // ---- Reading-session bonus (target shortened to 4 seconds): a Silver Chest at the next break ----
    if (want('session')) {
      const p = await open(save({ settings: { mode: 'together', sessionMinutes: 4 / 60 } }))
      await p.click('.sky-play', { force: true })
      for (let n = 0; n < 8; n++) { await p.mouse.click(30, 700); await p.waitForTimeout(800) }
      assert.equal(await p.$('.code-modal'), null, 'The bonus must wait for a break')
      await p.click('[aria-label="Home"]', { force: true })
      await p.waitForSelector('.code-modal')
      const s = await p.read()
      assert.equal(s.chests.silver, 1)
      assert(s.session.awarded)
      await p.done()
      console.log('Reading-session bonus passed')
    }

    // ---- Word Dash: a full 90-second round, a wrong tap, the stuck-for-6-seconds glow, blocks capped ----
    if (want('dash')) {
      const p = await open(save({}, 9))
      await p.evaluate(() => { const say = window.WordForge.say; window.asked = []; window.WordForge.say = (t, r) => { window.asked.push(t); return say(t, r) } })
      await p.evaluate(() => window.WordForgeExtras.showArcade())
      await p.click('.arcade-game.dash')
      await p.click('.dash-go')
      await p.waitForTimeout(2500)
      const started = Date.now()
      let built = 0, wrongTapped = false, glowed = false
      while (!(await p.$('.dash-results')) && Date.now() - started < 100000) {
        const chunks = await p.evaluate(() => {
          const w = window.asked.at(-1)
          for (const lv of window.GAME_DATA.levels) for (const f of lv.forge) if (f.replace(/[-|]/g, '') === w) return f.split(/[-|]/)
          return null
        })
        if (!chunks || built >= 12) { await p.waitForTimeout(500); continue }
        if (built === 3 && !wrongTapped) {
          wrongTapped = await p.evaluate(need => { const t = [...document.querySelectorAll('.dash-tiles .tile:not(.used)')].find(x => x.textContent !== need); t?.click(); return !!t }, chunks[0])
          assert.equal((await p.innerText('.dash-combo').catch(() => '')).includes('COMBO'), false)
        }
        if (built === 5 && !glowed) { await p.waitForTimeout(6500); glowed = !!(await p.$('.dash-tiles .tile.glow')); assert(glowed, 'No help glow after 6 seconds') }
        for (const c of chunks) {
          await p.evaluate(c => [...document.querySelectorAll('.dash-tiles .tile:not(.used)')].find(x => x.textContent === c)?.click(), c)
          await p.waitForTimeout(60)
        }
        built++
        await p.waitForTimeout(520)
      }
      assert(await p.$('.dash-results'), 'Word Dash round did not finish')
      const s = await p.read()
      assert.equal(s.dash.played, 1)
      assert(s.dash.best > 0)
      assert(s.bank - 100 <= 25, 'Word Dash pays at most 20 blocks (+5 for a best)')
      await p.done()
      console.log('Word Dash passed (' + built + ' words built)')
    }

    // ---- Speed Reads, charts and the teacher report ----
    if (want('reads')) {
      const reads = {}, sessionLog = {}
      const ids = ['lake', 'rain', 'snow', 'picnic', 'knight', 'farm']
      let k = 0
      for (let day = 20; day >= 1; day -= 2) {
        const id = ids[k++ % ids.length], base = 55 + (20 - day)
        reads[id] ||= { best: 0, runs: [] }
        for (let r = 0; r < 3; r++) {
          const wpm = base + r * 4
          reads[id].runs.unshift({ t: +daysAgo(day, 16 + r), wpm, sec: Math.round(50 * 60 / wpm), miss: r ? 0 : 1 })
          reads[id].best = Math.max(reads[id].best, wpm)
        }
        sessionLog[dayKey(daysAgo(day))] = 12 + (day % 5)
      }
      const p = await open(save({ reads, sessionLog, hints: { night: 3, knight: 2 }, silly: { best: 9, played: 4 }, dash: { best: 22, bestWords: 15, played: 3 },
        streak: { count: 4, best: 9, last: dayKey(daysAgo(1)) } }, 23))
      await p.click('.sky-link:has-text("Stories")', { force: true })
      // A story read before: the ghost races above the text, which stays still
      await p.click('.story-card:has-text("Lake Day")')
      await p.click('text=▶ Go!')
      await p.waitForTimeout(1500)
      assert(await p.$('.ghost-bar'), 'No ghost bar on a repeat read')
      const before = await p.$eval('.passage', e => [getComputedStyle(e).fontSize, e.getBoundingClientRect().top])
      await p.waitForTimeout(2000)
      assert.deepEqual(await p.$eval('.passage', e => [getComputedStyle(e).fontSize, e.getBoundingClientRect().top]), before, 'Text moved while reading')
      // A read that is impossibly fast is not saved
      await p.click('text=✅ Done!')
      await p.click('text=Show my score')
      assert.match(await p.innerText('#app'), /super fast/i)
      assert.equal(JSON.stringify((await p.read()).reads.lake), JSON.stringify(reads.lake))
      // Charts dialog
      await p.evaluate(() => window.WordForge.showHome())
      await p.click('.sky-link:has-text("Stories")', { force: true })
      await p.click('[aria-label="My stars and charts"], button:has-text("My stars and charts")')
      await p.waitForTimeout(400)
      assert.match(await p.innerText('body'), /You went from \d+ to \d+ words a minute/)
      // Word Dash quests count
      const quests = await p.evaluate(() => {
        const st = window.WordForge.state
        st.daily.quests = [{ ev: 'dash', goal: 1, prog: 0, claimed: false, text: 'Play a round of Word Dash' }, { ev: 'dash15', goal: 1, prog: 0, claimed: false, text: 'Score 15+' }]
        window.WordForge.track(['dash', 'dash15'])
        return st.daily.quests.map(q => q.prog)
      })
      assert.deepEqual(quests, [1, 1])
      // Teacher report
      await p.evaluate(() => window.WordForge.showParent())
      await p.click('text=📄 Open report')
      await p.waitForSelector('.rp-tiles')
      const levels = await p.evaluate(() => window.WordForge.levels.length)
      assert.match((await p.innerText('.rp-tiles')).replace(/\s+/g, ' '), new RegExp('23 / ' + levels + ' phonics levels'))
      assert.match(await p.innerText('.rp-words'), /night/)
      await p.done()
      console.log('Speed Reads, charts, quests and teacher report passed')
    }

    // ---- Home screen, today's path, and the Arcade's five paid rounds ----
    if (want('arcade')) {
      const p = await open(save({}, 23))
      assert.deepEqual(await p.$$eval('.sky-link', x => x.map(e => e.innerText.trim())), ['Adventure', 'Stories', 'Arcade', 'My House'])
      const steps = () => p.$$eval('.sky-step', x => x.map(e => (e.classList.contains('done') ? 'done' : e.classList.contains('now') ? 'now' : '-')).join(' '))
      const home = () => p.evaluate(() => window.WordForge.showHome())
      assert.equal(await steps(), 'now - - -')
      await p.click('.sky-play', { force: true }); await p.waitForSelector('.slots')          // 1. a level
      await p.evaluate(() => window.WordForgeExtras.pathStep('level')); await home()
      assert.equal(await steps(), 'done now - -')
      await p.click('.sky-play', { force: true }); await p.waitForSelector('.story-card')     // 2. a story
      await p.evaluate(() => window.WordForgeExtras.pathStep('story')); await home()
      await p.click('.sky-play', { force: true }); await p.waitForSelector('.arcade')         // 3. an Arcade game
      assert.equal(await p.locator('.arcade-game').count(), 5)
      const before = await p.read()
      await p.evaluate(() => { window.WordForgeExtras.actionSeconds = 1 })
      await p.click('.arcade-game.run'); await p.waitForSelector('.act-results', { timeout: 15000 })
      await p.click('.act-results .btn.secondary'); await p.waitForSelector('.arcade')        // Done goes back to the Arcade
      let s = await p.read()
      assert.equal(s.chests.silver, before.chests.silver + 1); assert(s.path.chest)
      await home(); assert.equal(await steps(), 'done done done done')
      await p.click('.sky-play', { force: true }); await p.waitForSelector('.slots')          // then his next level
      // Repeating a step never pays the chest twice
      await p.evaluate(() => ['level', 'story', 'game'].forEach(window.WordForgeExtras.pathStep))
      assert.equal((await p.read()).chests.silver, s.chests.silver)
      // Rounds 1-5 pay blocks, round 6 is for fun, and a new day starts again
      assert.deepEqual(await p.evaluate(() => { window.WordForge.state.arcade = null; return [1, 2, 3, 4, 5, 6].map(() => window.WordForgeExtras.arcadePay(9)) }), [9, 9, 9, 9, 9, 0])
      await p.evaluate(() => { window.WordForge.state.arcade.day = '2020-01-01'; window.WordForge.state.path.day = '2020-01-01' })
      assert.equal(await p.evaluate(() => window.WordForgeExtras.arcadePay(9)), 9)
      await home(); assert.equal(await steps(), 'now - - -')
      await p.done()
      console.log("Home screen, today's path and Arcade passed")
    }

    // ---- Giant bosses: asleep until a chapter is beaten, saved health, repairs, rewards ----
    if (want('giant')) {
      const p = await open(save({}, 14))                                       // Sky Islands beaten, Star Quest one short
      assert.match(await p.innerText('.sky-giant'), /GIANT BOSS/)
      await p.evaluate(() => window.WordForge.showAdventure({ focus: 9 }))
      await p.click('.giant-map'); assert(!(await p.$('.giant-intro')), 'A sleeping giant must not fight')
      await p.evaluate(() => { const say = window.WordForge.say; window.WordForge.say = w => { window.heard = w; return say(w) }; window.WordForgeExtras.showGiant('sky') })
      await p.click('.giant-go')
      // Give one right answer (or press Keep going)
      const answer = () => p.evaluate(() => {
        const keep = document.querySelector('.giant-banner .btn'); if (keep) return keep.click()
        const w = window.heard, t = [...document.querySelectorAll('.giant-target')], L = window.WordForge.levels
        if (document.querySelector('.giant-sentence')) { // several sentences share the same choices, so match the sentence itself
          const shown = document.querySelector('.giant-sentence').textContent
          const q = L.flatMap(l => l.signals).find(s => s.text.split('___').every(part => shown.includes(part)))
          return t.find(x => x.textContent === q.options[0])?.click()
        }
        if (t.length) return t.find(x => x.textContent === w)?.click()
        const boxes = document.querySelectorAll('.slot-box').length, n = document.querySelectorAll('.slot-box.full').length
        const raw = L.flatMap(l => l.forge).find(r => r.replace(/[-|]/g, '') === w && r.split(/[-|]/).length === boxes)
        if (raw) [...document.querySelectorAll('.tile:not(.used)')].find(x => x.textContent === raw.split(/[-|]/)[n])?.click()
      })
      const until = async (test, ms = 60000) => { const end = Date.now() + ms; while (!(await test())) { assert(Date.now() < end, 'Giant fight got stuck'); await answer(); await p.waitForTimeout(40) } }
      const giant = async () => (await p.read()).giants?.sky || {}
      await until(async () => (await giant()).hp <= 780)                       // a few hits, one of them a power strike
      const hurt = (await giant()).hp
      await p.click('.giant-top .icon-btn'); await p.waitForSelector('.sky-home')
      await p.evaluate(() => window.WordForgeExtras.showGiant('sky'))
      assert.match(await p.innerText('.giant-facts'), new RegExp(hurt + ' left'))   // leaving keeps its health low
      await p.click('.giant-go'); await p.waitForSelector('.giant-area .speak-btn')
      // Let it attack until Rivet needs repairs: health is not lost, and it never heals
      await p.evaluate(() => { window.WordForgeExtras.giantSpeed = 60 })
      await p.waitForSelector('.giant-banner.repair', { timeout: 20000 })
      await p.evaluate(() => { window.WordForgeExtras.giantSpeed = 0.01 })
      assert.equal((await giant()).hp, hurt); assert.equal((await giant()).repairs, 1)
      const before = await p.read()
      await until(async () => !!(await p.$('.giant-won')), 90000)
      let s = await p.read()
      assert.equal(s.chests.gold, before.chests.gold + 1); assert.equal(s.bank, before.bank + 50); assert.equal(s.giants.sky.wins, 1); assert.equal(s.giants.sky.hp, undefined)
      await p.evaluate(() => window.WordForge.showHome()); assert(!(await p.$('.sky-giant')), 'A beaten giant leaves the home screen')
      await p.done()
      console.log('Giant bosses passed')
    }

    // ---- Story questions and the 95% rule for a new best ----
    if (want('quiz')) {
      const run = (wpm, miss) => ({ t: +daysAgo(3), wpm, miss, sec: 50 })
      const p = await open(save({ reads: { lake: { best: 50, runs: [run(50, 0)] } } }, 23))
      // Read a story with a pretend clock, and mark the first few words as missed
      const readIt = async (title, seconds, misses) => {
        await p.evaluate(() => window.WordForge.showHome())
        await p.click('.sky-link:has-text("Stories")', { force: true })
        await p.click(`.story-card:has-text("${title}")`)
        await p.evaluate(sec => {
          const now = Date.now, t = now()
          Date.now = () => t; document.querySelector('.read-actions .btn:not(.secondary)').click()
          Date.now = () => t + sec * 1000; document.querySelector('.read-actions .good-btn').click()
          Date.now = now
        }, seconds)
        for (let i = 0; i < misses; i++) await p.click(`.rw.tap >> nth=${i}`)
        await p.click('text=Show my score')
      }
      // Every story has a sound question set: three answers each, and one proof sentence per answer
      const bad = await p.evaluate(() => window.GAME_DATA.stories.flatMap(s => {
        const q = window.STORY_QUESTIONS[s.id], S = window.WordForgeExtras.storySentences(s.text), out = []
        if (q?.length !== 3) return [s.id + ': needs 3 questions']
        q.slice(0, 2).forEach(x => { if (new Set(x).size !== 4) out.push(s.id + ': ' + x[0]) })
        q[2].slice(1).forEach(a => { if (S.filter(t => t.includes(a)).length !== 1) out.push(s.id + ': proof "' + a + '"') })
        ;(s.words || []).forEach((_, i) => { if (!window.AUDIO_FILES['gloss.' + s.id + '.' + i]) out.push(s.id + ': no word recording ' + i) })
        q.forEach((_, i) => { if (!window.AUDIO_FILES['question.' + s.id + '.' + i]) out.push(s.id + ': no recording ' + i) })
        return out
      }))
      assert.deepEqual(bad, [])
      const before = await p.read()
      await readIt('Lake Day', 47, 1)                       // faster, 98% right: a real new best
      await p.waitForSelector('.quiz-screen')
      let s = await p.read()
      assert(s.reads.lake.best > 50, 'The score must be saved before the questions')
      assert.equal(s.chests.wood, before.chests.wood + 1)
      const bank = s.bank
      await p.click('.quiz-option:text-is("Pete")')         // one wrong pick, then the right one
      await p.click('.quiz-option:text-is("Kate")'); await p.click('.quiz-next')
      await p.click('.quiz-option:text-is("It was a hot day.")'); await p.click('.quiz-next')
      await p.click('.quiz-sentence:has-text("What a fine day")'); await p.click('.quiz-next')
      await p.waitForSelector('.big-score')
      assert.match(await p.innerText('.sr-quiz'), /2 of 3 right first time · \+4 blocks/)
      s = await p.read()
      assert.equal(s.bank, bank + 4); assert.equal(s.quiz.lake.right, 2)
      assert(s.path.story, 'A finished story must count toward today\'s path')
      const best = s.reads.lake.best
      await readIt('Lake Day', 25, 6)                       // much faster, but 6 words missed
      await p.waitForSelector('.big-score')                 // and no repeat questions
      assert.match(await p.innerText('#app'), /95% of the words right/)
      const rushed = await p.read()
      assert.equal(rushed.reads.lake.best, best); assert.equal(rushed.chests.wood, s.chests.wood)
      // A true story: words to know first, then the read itself
      await p.evaluate(() => window.WordForge.showHome())
      await p.click('.sky-link:has-text("Stories")', { force: true })
      await p.click('.sr-tab:has-text("Fact Finders")')
      await p.click('.story-card:has-text("How Diamonds Are Found")')
      assert.equal(await p.locator('.word-card').count(), 3)
      await p.click('.word-card >> nth=0'); await p.waitForSelector('.word-card.heard')
      await p.click('.words-go')
      assert.match(await p.innerText('.passage'), /No pickaxe needed/)
      await p.done()
      console.log('Story questions, the 95% rule and true stories passed')
    }

    // ---- Story scores: stars in any order, pay for the first three reads, fast reads, removing a read ----
    if (want('scores')) {
      const day = n => +daysAgo(n), seen = { right: 3, of: 3, t: day(3) }
      const p = await open(save({ quiz: { lake: seen, rain: seen, snow: seen } }, 23))
      const len = await p.evaluate(() => Object.fromEntries(window.GAME_DATA.stories.map(s => [s.title, s.text.trim().split(/\s+/).length])))
      const readAt = async (title, wpm) => {
        await p.evaluate(() => window.WordForge.showHome()); await p.click('.sky-link:has-text("Stories")', { force: true })
        await p.click(`.story-card:has-text("${title}")`)
        await p.evaluate(sec => { const now = Date.now, t = now(); Date.now = () => t; document.querySelector('.read-actions .btn:not(.secondary)').click()
          Date.now = () => t + sec * 1000; document.querySelector('.read-actions .good-btn').click(); Date.now = now }, len[title] * 60 / wpm)
        await p.click('text=Show my score')
      }
      const stars = () => p.locator('.sr-result .sr-star:not(.empty)').count(), bank = async () => (await p.read()).bank
      let b = await bank()
      await readAt('Lake Day', 70); assert.equal(await stars(), 1); assert.equal(await bank(), b + 10); b += 10
      await readAt('Lake Day', 120); assert.equal(await stars(), 2)                            // his best beaten: a star at once
      assert.match(await p.innerText('.sr-reward'), /\+21 blocks\s+\+\s+Wood Chest/); assert.equal(await bank(), b + 21); b += 21
      await p.evaluate(() => window.WordForge.showHome()); await p.click('.sky-link:has-text("Stories")', { force: true })
      assert.match(await p.innerText('.sr-next'), /20 .* \+ Silver Chest/)
      await readAt('Lake Day', 110); assert.equal(await stars(), 3)
      assert.match(await p.innerText('.sr-reward'), /\+20 blocks\s+\+\s+Silver Chest/); assert.equal((await p.read()).chests.silver, 1); b += 20
      await readAt('Lake Day', 105); assert.equal(await bank(), b + 4); assert.equal((await p.read()).chests.silver, 1)
      // Much faster than ever: ask first, and save nothing if it was someone else
      const before = await p.read()
      await readAt('Lake Day', 230); assert.match(await p.innerText('.read-screen'), /230 words a minute[\s\S]*his best was 120/)
      assert.deepEqual((await p.read()).reads, before.reads)
      for (const [width, height] of [[1194, 834], [834, 1194], [390, 844]]) { await p.setViewportSize({ width, height })
        assert(await p.evaluate(() => [...document.querySelectorAll('.read-screen *')].every(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 })), 'Fast screen ' + width)
        if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/fast' + width + '.png' }) }
      await p.setViewportSize({ width: 1194, height: 834 })
      await p.click('text=Someone else read it'); await p.waitForSelector('.sr-library'); assert.deepEqual((await p.read()).reads, before.reads)
      await readAt('Lake Day', 230); await p.click('text=Yes, he read it all'); await p.waitForSelector('.big-score'); assert.equal((await p.read()).reads.lake.best, 230)
      // A grown-up's read that got in: 3 stars, then taken out. Stars stay, the best and the ghost go back.
      await p.evaluate(t => { window.WordForge.state.reads = { rain: { best: 240, readCount: 3, accurateBest: true, runs: [{ t: t + 2, wpm: 240, sec: 12, miss: 0 }, { t: t + 1, wpm: 110, sec: 25, miss: 0 }, { t, wpm: 75, sec: 39, miss: 0 }] },
        snow: { best: 200, runs: [{ t, wpm: 200, sec: 15, miss: 0 }] } }; window.WordForge.save(); window.WordForge.showParent() }, day(3))
      const row = t => p.locator('tr', { hasText: t }).last()
      assert.match(await row('Rainy Porch').innerText(), /75\s+240/)
      const x = row('Rainy Porch').locator('.chip-x').last(); await x.click(); assert.match(await x.innerText(), /Not his\?/); assert.equal((await p.read()).reads.rain.best, 240)
      if (process.env.SHOTS) { await x.scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.SHOTS + '/reads.png' }) }
      await x.click(); let s = await p.read()
      assert.equal(s.reads.rain.best, 110); assert.equal(s.reads.rain.readCount, 2); assert.equal(s.reads.rain.runs[0].sec, 25); assert.equal(s.reads.rain.kept, 3)
      assert.match(await row('Rainy Porch').innerText(), /75\s+110/)
      const only = row('Snow Boat').locator('.chip-x'); await only.click(); await only.click(); assert.match(await row('Snow Boat').innerText(), /No reads left/)
      await readAt('Rainy Porch', 112); assert.equal(await stars(), 3); assert.match(await p.innerText('.sr-result h2'), /New best/)
      await readAt('Snow Boat', 80); s = await p.read(); assert.equal(s.reads.snow.best, 80); assert.equal(s.reads.snow.first, 80)
      const rules = await p.evaluate(() => { const S = window.StoryScore, runs = (...w) => w.map((wpm, i) => ({ t: 100 - i, wpm, sec: 30, miss: 0 }))
        const long = { best: 130, readCount: 30, accurateBest: true, first: 60, runs: runs(...Array(20).fill(100)) }; S.remove(long, 90, 50)
        return [S.odd({ best: 71 }, 124), S.odd({ best: 77 }, 119), S.odd({ best: 119 }, 243), S.odd(null, 170), S.odd(null, 120), long.best, long.readCount, long.first, S.first({ readCount: 30, runs: runs(1, 2) }), S.first({ runs: runs(90, 70) })] })
      assert.deepEqual(rules, [false, false, true, true, false, 130, 29, 60, null, 70])
      const bad = await p.evaluate(raw => { const s = JSON.parse(raw), ok = k => { const x = structuredClone(s); Object.assign(x.reads.rain, k); try { window.testParse(JSON.stringify(x)); return true } catch { return false } }; return [ok({}), ok({ kept: 9 }), ok({ first: 'x' })] }, JSON.stringify(s))
      assert.deepEqual(bad, [true, false, false])
      await p.evaluate(() => window.WordForgeExtras.showReport()); assert.match(await p.innerText('.rp-paper'), /New stories and practised stories[\s\S]*Rainy Porch\s+75\s+112/)
      await p.done()
      console.log('Story scores passed')
    }

    // ---- Michael, not the iPad voice, for word-part hints and Silly or Sensible words ----
    if (want('voice')) {
      const p = await open(save())
      await p.evaluate(() => { window.spoken = []; const s = window.speechSynthesis; const speak = s.speak; s.speak = u => { window.spoken.push(u.text); speak(u) } })
      const samples = await p.evaluate(() => {
        const raws = window.GAME_DATA.levels.flatMap(l => l.forge).filter(w => w.includes('|'))
        const parts = raws.filter((_, i) => i % 97 === 0).map(w => w.split('|').map(x => x.replace(/-/g, '')).join('... '))
        return parts.concat(['fridge', 'frogs', 'carries'])
      })
      await p.waitForFunction(list => list.every(w => window.wordAudio?.get(w.toLowerCase())), samples, { timeout: 60000 })
      for (const w of samples) { await p.evaluate(w => window.WordForge.say(w, 0.6), w); await p.waitForTimeout(150) }
      assert.deepEqual(await p.evaluate(() => window.spoken), [], 'The iPad voice spoke instead of Michael')
      await p.done()
      console.log('Word-part hints and Silly or Sensible words use Michael (' + samples.length + ' samples)')
    }

    // ---- Action breaks: each game on its own, then one inside a level ----
    if (want('action')) {
      const p = await open(save({}, 5))
      await p.evaluate(() => { window.WordForgeExtras.actionSeconds = 6 })
      for (const type of ['run', 'grid', 'cross']) {
        await p.evaluate(t => window.WordForgeExtras.playAction(t), type)
        await p.waitForSelector('.act-game', { timeout: 6000 })
        // the instructions sit above the game area, not underneath it
        const field = await p.$eval('.act-field', e => e.getBoundingClientRect().top)
        const head = await p.$eval('.act-prompt', e => e.getBoundingClientRect().bottom)
        assert(head <= field + 1, type + ': instructions overlap the game area')
        await p.waitForSelector('.act-results', { timeout: 15000 })
      }
      assert.deepEqual(Object.keys((await p.read()).action).sort(), ['cross', 'grid', 'run'])
      // Every level: listening rounds never offer a sound-alike, and a pattern grid always has 8 right words
      const fair = await p.evaluate(() => {
        const problems = []
        window.WordForge.levels.forEach((lv, i) => {
          const W = window.WordForgeExtras.actionWords(i)
          if (W.rule && W.rule.yes.length < 8) problems.push(lv.id + ': only ' + W.rule.yes.length + ' right words')
          for (const [a, b] of [['hear', 'here'], ['there', 'their'], ['two', 'too'], ['night', 'knight'], ['right', 'write'], ['meet', 'meat'], ['flower', 'flour'], ['sea', 'see']]) {
            for (let k = 0; k < 20; k++) if (W.decoys(a).includes(b)) { problems.push(lv.id + ': ' + a + ' offered with ' + b); break }
          }
        })
        return problems
      })
      assert.deepEqual(fair, [])
      // Glitch-bot moves must not replace the tiles, or a tap in progress is lost
      await p.evaluate(() => window.WordForgeExtras.playAction('grid'))
      const tile = await p.waitForSelector('.act-cell >> nth=7', { timeout: 6000 })
      const botsAt = () => p.$$eval('.act-cell', cs => cs.map((c, i) => c.querySelector('.act-bot') ? i : -1).filter(i => i >= 0).join())
      const first = await botsAt()
      await p.waitForFunction(was => [...document.querySelectorAll('.act-cell')].map((c, i) => c.querySelector('.act-bot') ? i : -1).filter(i => i >= 0).join() !== was, first, { timeout: 5500 })
      assert(await tile.evaluate(e => e.isConnected), 'Tiles were rebuilt when a glitch-bot moved')
      // In a level: halfway through, a get-ready card, the game, back to reading, then on to the boss
      await p.evaluate(() => { window.WordForge.state.settings.actionBreaks = true; window.WordForge.playLevel(0) })
      let sawCard = false, sawGame = false, steps = 0
      for (; steps < 200 && !(await p.$('.boss-go')); steps++) {
        if (await p.$('.act-card-title')) { sawCard ||= /Action break/.test(await p.innerText('.act-card-title').catch(() => '')); await p.waitForTimeout(300); continue }
        if (await p.$('.act-game')) { sawGame = true; await p.waitForTimeout(500); continue }
        if (await p.$('.slots')) await p.click('button:has-text("Hint")', { timeout: 1500 }).catch(() => {})
        else if (await p.$('text=✓ Got it')) await p.click('text=✓ Got it', { timeout: 1500 }).catch(() => {})
        else if (await p.$('.option')) { for (const o of await p.$$('.option')) { await o.click().catch(() => {}); await p.waitForTimeout(120); if (await p.$('.option.right')) break } }
        await p.waitForTimeout(200)
      }
      assert(sawCard && sawGame, 'No action break in the level')
      assert(await p.$('.boss-go'), 'The level did not continue to the boss after the action break')
      assert.equal((await p.read()).actionNext, 1)
      await p.done()
      console.log('Action breaks passed (three games on their own, and one inside a level)')
    }

    // ---- Session timer sees the reading screens of every chapter theme ----
    // ---- Words coming back: the 1, 3, 7 day schedule, then real levels with due words ----
    if (want('review')) {
      const p = await open(save({ hints: { cake: 3, made: 1, brought: 2 }, settings: { mode: 'together', adaptive: false, sessionMinutes: 0, actionBreaks: false } }, 10))
      const plan = await p.evaluate(() => {
        const R = window.WordReview, s = { hints: { cake: 3, made: 1, zake: 9 } }, at = w => s.review[w] && [s.review[w].step, s.review[w].due, !!s.review[w].done]
        R.seed(s, '2026-12-28')
        const seeded = Object.keys(s.review)
        R.miss(s, 'light', '2026-12-30'); const steps = [at('light')]
        R.pass(s, 'light', '2026-12-30'); steps.push(at('light')) // not due yet: no change
        R.pass(s, 'light', '2026-12-31'); steps.push(at('light'))
        R.miss(s, 'light', '2027-01-03'); steps.push(at('light')) // needed help again
        for (const d of ['2027-01-04', '2027-01-07', '2027-01-14']) { R.pass(s, 'light', d); steps.push(at('light')) }
        R.miss(s, 'suddenly', '2027-01-01'); R.miss(s, 'zake', '2027-01-01'); R.miss(s, 'the', '2027-01-01'); R.miss(s, 'churchill', '2027-01-01')
        return { seeded, steps, kept: Object.keys(s.review), learned: R.lists(s).learned, story: R.due(s, '2027-02-01', 9).find(x => x.word === 'suddenly') }
      })
      assert.deepEqual(plan.seeded, ['cake'], 'Starts from words that needed help twice, never made-up ones')
      assert.deepEqual(plan.steps, [[0, '2026-12-31', false], [0, '2026-12-31', false], [1, '2027-01-03', false], [0, '2027-01-04', false], [1, '2027-01-07', false], [2, '2027-01-14', false], [3, '2027-01-14', true]])
      assert.deepEqual(plan.kept.sort(), ['cake', 'light', 'suddenly'], 'No made-up, tiny or place names')
      assert.deepEqual(plan.learned, ['light'])
      assert.deepEqual(plan.story, { word: 'suddenly', plain: true, type: 'read' })

      // Plays one level. help: words to use a hint on. retry: words a grown-up asks to hear again.
      const play = async (index, { help = [], retry = [], wrong = {} } = {}) => {
        await p.evaluate(i => { window.currentTask = null; window.WordForge.state.places = {}; window.WordForge.playLevel(i) }, index)
        const seen = []
        for (let n = 0; n < 40; n++) {
          await p.waitForFunction(prev => window.currentTask && window.currentTask !== prev.t && document.querySelector('.stage')?.children.length || document.querySelector('.boss-screen, .victory, .level-done'), await p.evaluateHandle(() => ({ t: window.lastTask })), { timeout: 20000 })
          const t = await p.evaluate(() => { if (window.currentTask === window.lastTask) return null; window.lastTask = window.currentTask; const t = window.currentTask; return { type: t.type, word: t.word, plain: t.plain, answer: t.signal?.options[0] } })
          if (!t) break
          const word = t.word?.replace(/[-|]/g, '')
          seen.push({ ...t, word: word || t.answer })
          if (help.includes(word)) await p.locator('.stage button:has-text("Hint")').click({ force: true })
          if (t.type === 'signal') await p.locator('.option', { hasText: new RegExp('^' + t.answer + '$') }).click({ force: true })
          else if (t.type === 'read' || t.type === 'creature') {
            if (retry.includes(word)) await p.locator('.stage button:has-text("Try again")').click({ force: true })
            await p.locator('.stage button:has-text("Got it")').click({ force: true })
          } else {
            const target = t.word.split(/[-|]/)
            // Fill every box with the wrong blocks first, as many times as asked
            for (let k = 0; k < (wrong[word] || 0); k++) {
              for (let i = 0; i < target.length; i++) {
                if (await p.locator('.slot-box').nth(i).innerText()) continue
                const j = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent !== c), target[i])
                await p.locator('.tile').nth(j).click({ force: true })
              }
              await p.waitForFunction(() => /Fix the red blocks/.test(document.querySelector('.stage .feedback').textContent) && [...document.querySelectorAll('.slot-box')].some(x => !x.textContent))
            }
            for (let i = 0; i < target.length; i++) {
              if ((await p.locator('.slot-box').nth(i).innerText()) !== target[i] && t.type === 'chain') await p.locator('.slot-box').nth(i).click({ force: true })
            }
            for (let i = 0; i < target.length; i++) {
              if ((await p.locator('.slot-box').nth(i).innerText()) === target[i]) continue
              const k = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent === c), target[i])
              await p.locator('.tile').nth(k).click({ force: true })
            }
          }
          if (seen.length === await p.evaluate(() => document.querySelectorAll('.bridge .slot').length)) break
        }
        // The last word counts once Michael has finished saying it
        await p.waitForFunction(() => { const s = [...document.querySelectorAll('.bridge .slot')]; return s.every(x => x.classList.contains('filled')) }, null, { timeout: 15000 })
        return seen
      }
      // A level word that is also an everyday word is built first, then spelled from memory
      assert.deepEqual(await p.evaluate(() => [0, 1].map(step => window.WordReview.due({ review: { thought: { step, due: '2027-01-01' } } }, '2027-01-01', 1)[0].type)), ['forge', 'memory'])
      const today = dayKey(new Date()), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d) }
      // First level ever: the older hint counts start the schedule, and both words come straight back.
      let seen = await play(9)
      const total = seen.length
      for (const w of ['cake', 'brought']) assert.equal(seen.filter(t => t.word === w).length, 1, w + ' came back once')
      let r = (await p.read()).review
      assert.deepEqual([r.cake, r.brought], [{ step: 1, due: plus(3) }, { step: 1, due: plus(3) }])
      assert(!r.made, 'One old hint is not enough to join')
      // Nothing due: a normal level of the same length.
      seen = await play(9)
      assert(!seen.some(t => t.word === 'brought'), 'Not back before it is due')
      // Due again, with a story word and a fourth word that must wait its turn.
      await p.evaluate(([d, old]) => {
        const s = window.WordForge.state
        s.review = { cake: { step: 1, due: old }, suddenly: { step: 2, due: d }, brought: { step: 1, due: d }, light: { step: 2, due: d } }
        window.WordForge.save()
      }, [today, plus(-2)])
      seen = await play(5, { help: ['brought'], retry: ['cake'] })
      const back = seen.filter(t => ['cake', 'suddenly', 'brought', 'light'].includes(t.word) && t.type === 'read')
      assert.equal(back.length, 3, 'Three words at most')
      assert.deepEqual([...new Set(back.map(t => t.word))].sort(), ['cake', 'suddenly', 'brought'].sort())
      r = (await p.read()).review
      assert.deepEqual(r.cake, { step: 0, due: plus(1) }, 'Try again starts a word over')
      assert.deepEqual(r.brought, { step: 0, due: plus(1) }, 'A hint starts a word over')
      assert.equal(r.suddenly.done, today, 'The third clean visit is learned')
      assert.equal(r.light.step, 2, 'The fourth word waits')
      assert(Math.abs(seen.length - total) <= 2, 'Level length changed: ' + total + ' to ' + seen.length)
      // Built wrong: one slip repeats the visit tomorrow, two start it over, and neither counts as learned.
      await p.evaluate(d => {
        const s = window.WordForge.state
        s.review = { knight: { step: 0, due: d }, light: { step: 0, due: d }, cake: { step: 0, due: d } }
        window.WordForge.save()
      }, today)
      seen = await play(5, { wrong: { knight: 1, light: 2 } })
      r = (await p.read()).review
      assert(seen.filter(t => ['knight', 'light', 'cake'].includes(t.word)).every(t => t.type === 'forge'))
      assert.deepEqual(r, { ...r, knight: { step: 0, due: plus(1) }, light: { step: 0, due: plus(1) }, cake: { step: 1, due: plus(3) } }, 'Wrong builds counted as clean')
      const rule = await p.evaluate(() => {
        const R = window.WordReview, s = { review: { cake: { step: 2, due: '2027-01-01' }, light: { step: 2, due: '2027-01-05' } } }
        R.hold(s, 'cake', '2027-01-01'); R.hold(s, 'light', '2027-01-01'); R.hold(s, 'none', '2027-01-01')
        return s.review
      })
      assert.deepEqual(rule, { cake: { step: 2, due: '2027-01-02' }, light: { step: 2, due: '2027-01-05' } }, 'One slip keeps the stage')
      await p.evaluate(([d, t]) => { window.WordForge.state.review = { cake: { step: 0, due: t }, brought: { step: 0, due: t }, light: { step: 2, due: d }, suddenly: { step: 3, due: d, done: d } }; window.WordForge.save() }, [today, plus(1)])
      // Everything the save holds must pass the backup check, and the parent sees it.
      await p.evaluate(() => window.WordForge.showParent())
      const card = await p.innerText('#words-back')
      assert.match(card, /cake · 0\/3 · tomorrow/); assert.match(card, /light · 2\/3 · next level/); assert.match(card, /Learned: 1 · suddenly/)
      await p.evaluate(() => window.WordForgeExtras.showReport())
      const report = await p.innerText('.rp-paper')
      assert.match(report, /Learned through review: 1/); assert.match(report, /Still practising: 3/)
      await p.done()
      console.log('Words coming back passed (' + total + ' tasks a level)')
    }

    // ---- Adaptive difficulty: the rules, then real levels at each tier ----
    if (want('adapt')) {
      const p = await open(save({ settings: { mode: 'together', sessionMinutes: 0, actionBreaks: false } }, 47))
      const rules = await p.evaluate(() => {
        const A = window.Adapt, L = Object.fromEntries(window.WordForge.levels.map(l => [l.id, l])), out = {}
        const fresh = () => ({ settings: {} })
        const words = L.ai.forge.filter(w => A.skillOf(w, L.ai) === 'ai')
        const tries = (s, marks, checked = true) => { [...marks].forEach((m, i) => A.record(s, words[i % words.length], L.ai, m === '1', checked)); return s.adapt.skills.ai.tier }
        out.sounds = ['t-ea-m', 'b-r-ea-d', 's-n-ow', 'c-ow', 's-ou-p', 't-ou-ch'].map(w => A.skillOf(w))
        out.three = tries(fresh(), '111')
        out.ten = tries(fresh(), '1'.repeat(10))
        out.fifteen = tries(fresh(), '1'.repeat(15))
        out.oneSlip = tries(fresh(), '111110111111111')
        out.twoSlips = tries(fresh(), '111110111111110')
        out.rough = tries(fresh(), '11001')
        out.upThenRough = tries(fresh(), '1'.repeat(15) + '01101')
        out.floor = tries(fresh(), '0'.repeat(20))
        out.ticksOnly = tries(fresh(), '1'.repeat(30), false)
        let s = fresh(); for (let i = 0; i < 15; i++) A.record(s, 'r-ai-n', L.ai, true, true)
        out.sameWord = s.adapt.skills.ai.tier
        // A long strong record: one perfect round is enough for a new pattern, unless it has slipped before.
        s = fresh(); s.adapt = { skills: {}, last: '1'.repeat(40) }; out.strong = tries(s, '11111')
        s = fresh(); s.adapt = { skills: {}, last: '1'.repeat(40) }; out.strongFour = tries(s, '11110')
        s = fresh(); s.adapt = { skills: { ai: { tier: 1, now: [0, 0, 0], rounds: [], words: [], slow: true } }, last: '1'.repeat(40) }; out.strongSlow = tries(s, '11111')
        s = fresh(); tries(s, '1'.repeat(15)); s.settings.adaptive = false; out.off = A.tier(s, 'ai')
        // Blocks: never one that spells a word with the same sound, never one the word needs
        out.unfair = []
        for (const l of window.WordForge.levels) for (const w of l.forge) for (const t of [0, 1, 2]) {
          const b = A.spares(w, l.extraTiles, t), need = w.split(/[-|]/)
          if (!b.length || new Set(b).size !== b.length || b.some(x => need.includes(x)) || b.length > (t === 2 ? 4 : t ? 3 : 2) || A.fair(w, b).length !== b.length) out.unfair.push(w + t + b)
        }
        out.knight = [0, 1, 2].some(t => A.spares('kn-igh-t', ['n', 'r', 'k', 'w', 'e'], t).includes('n'))
        out.passages = window.WordForge.levels.filter(l => (window.PASSAGES[l.id] || []).length !== 2).map(l => l.id)
        return out
      })
      assert.deepEqual(rules, { sounds: ['ee', 'ea2', 'oa', 'ou', 'ou2.oo', 'ou2'], three: 1, ten: 1, fifteen: 2, oneSlip: 2, twoSlips: 1, rough: 0, upThenRough: 1, floor: 0,
        ticksOnly: 1, sameWord: 1, strong: 2, strongFour: 1, strongSlow: 1, off: 1, unfair: [], knight: false, passages: [] })

      // Plays level 4 (ai, ay). Returns what he saw and the blocks he earned.
      const play = async (tier, { settings = {}, review = {}, wrong = 0, pick = false } = {}) => {
        const before = await p.evaluate(([tier, settings, review]) => {
          const s = window.WordForge.state
          s.adapt = { skills: { ai: { tier, now: [0, 0, 0], rounds: [], words: [] } }, last: '' }
          Object.assign(s.settings, { adaptive: true }, settings); s.review = review
          // Words borrowed from other patterns wait behind this level's own
          s.recent = { ai: { words: window.WordForge.levels[3].forge.filter(w => !/ai|ay/.test(w)) } }
          window.lastTask = window.currentTask = null; window.WordForge.state.places = {}; window.WordForge.playLevel(3)
          return s.bank
        }, [tier, settings, review])
        const seen = []
        let slips = wrong
        for (;;) {
          await p.waitForFunction(() => window.currentTask && window.currentTask !== window.lastTask && document.querySelector('.stage')?.children.length, null, { timeout: 20000 })
          const t = await p.evaluate(() => { const t = window.lastTask = window.currentTask; return { type: t.type, word: t.word, back: t.back, answer: t.signal?.options[0] || t.passage?.a[0], pool: [...document.querySelectorAll('.pool .tile')].map(e => e.textContent) } })
          const target = (t.word || '').split(/[-|]/), slot = i => p.locator('.slot-box').nth(i)
          seen.push({ ...t, spare: t.pool.length - target.length })
          if (t.type === 'passage') {
            assert(!await p.$('.option'), 'The question waits until he has read')
            assert(!await p.$('.time-bar, .timer'), 'Passages are untimed')
            await p.click('text=I read it')
          }
          if (t.answer) {
            if (pick && t.type === 'passage') { await p.locator('.option').filter({ hasNotText: t.answer }).first().click(); await p.waitForSelector('text=Look back and find it') }
            await p.locator('.option').getByText(t.answer, { exact: true }).click({ force: true })
          } else if (t.type === 'read' || t.type === 'creature') {
            const again = slips > 0 && t.type === 'read' && slips--
            if (again) await p.locator('.stage button:has-text("Try again")').click({ force: true })
            await p.locator('.stage button:has-text("Got it")').click({ force: true })
          } else {
            if (t.type === 'chain') for (let i = 0; i < target.length; i++) if ((await slot(i).innerText()) !== target[i]) await slot(i).click({ force: true })
            for (let i = 0; i < target.length; i++) {
              if ((await slot(i).innerText()) === target[i]) continue
              const k = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent === c), target[i])
              await p.locator('.tile').nth(k).click({ force: true })
            }
          }
          const total = await p.evaluate(() => document.querySelectorAll('.bridge .slot').length)
          await p.waitForFunction(n => document.querySelectorAll('.bridge .slot.filled').length >= n, seen.length, { timeout: 15000 })
          if (seen.length === total) break
        }
        const s = await p.read()
        parseCheck.push(await p.evaluate(raw => { try { return !!window.testParse(raw).adapt.skills.ai } catch (e) { return e.message } }, JSON.stringify(s)))
        return { seen, gain: s.bank - before, state: s }
      }
      const parseCheck = []
      const today = dayKey(new Date()), due = { snow: { step: 0, due: today } }
      const steady = await play(1), stretch = await play(2, { review: due }), easy = await play(0, { review: due })
      const spare = (r, back) => [...new Set(r.seen.filter(t => t.type === 'forge' && !!t.back === back && /ai|ay/.test(t.word)).map(t => t.spare))]
      assert.deepEqual([spare(easy, false), spare(steady, false), spare(stretch, false)], [[2], [3], [4]], 'Spare blocks by tier')
      for (const r of [stretch, easy]) assert.deepEqual(r.seen.filter(t => t.back).map(t => [t.word.replace(/[-|]/g, ''), t.spare]), [['snow', 3]], 'A word coming back never changes')
      const count = (r, type) => r.seen.filter(t => t.type === type).length
      assert.deepEqual([count(easy, 'passage'), count(steady, 'passage'), count(stretch, 'passage')], [0, 0, 1])
      assert.equal(stretch.seen.length, easy.seen.length, 'Same length')
      const each = r => r.gain / r.seen.length
      assert(each(easy) === each(steady) && each(steady) === each(stretch), 'Blocks differ by tier: ' + [easy, steady, stretch].map(each))
      assert.equal(stretch.state.quiz && Object.keys(stretch.state.quiz).length || 0, 0)
      // Help at the first try counts, and a wrong answer in the passage only costs the no-hint bonus.
      const helped = await play(2, { wrong: 3 })
      assert.equal([...helped.state.adapt.last].filter(x => x === '0').length, 3, 'Try again counted as help: ' + JSON.stringify(helped.state.adapt))
      const picked = await play(2, { pick: true })
      assert.equal(count(picked, 'passage'), 1)
      assert.equal(picked.state.recent.ai.passage && picked.state.adapt.last.includes('0'), false, 'A passage answer is not spelling evidence')
      // Switched off: the normal level, whatever the tiers say.
      const off = await play(2, { settings: { adaptive: false } })
      assert.equal(count(off, 'passage'), 0); assert.deepEqual(spare(off, false), [3])
      assert(parseCheck.length === 6 && parseCheck.every(x => x === true), 'Backup check: ' + parseCheck)
      const refused = await p.evaluate(raw => [{ skills: [] }, { skills: {}, last: '12' }, { skills: { ai: { tier: 3, now: [0, 0, 0], rounds: [], words: [] } }, last: '' }, { skills: { ai: { tier: 1, now: [0, 0], rounds: [], words: [] } }, last: '' }]
        .map(adapt => { try { window.testParse(JSON.stringify({ ...JSON.parse(raw), adapt })); return false } catch { return true } }), JSON.stringify(await p.read()))
      assert.deepEqual(refused, [true, true, true, true], 'Damaged history is refused')
      // The parent sees the tiers and can switch them off; the save survives a restore check.
      await p.evaluate(() => { const s = window.WordForge.state; s.settings.adaptive = true; s.adapt = { skills: { ai: { tier: 2, now: [1, 2, 1], rounds: [[5, 5, 3]], words: ['rain'] }, ea2: { tier: 0, now: [0, 0, 0], rounds: [], words: [], slow: true }, two1: { tier: 1, now: [0, 0, 0], rounds: [], words: [] } }, last: '1101' }; window.WordForge.save(); window.WordForge.showParent() })
      const card = await p.innerText('#adaptive')
      assert.match(card, /Stretch: 1[\s\S]*ai, ay as in rain[\s\S]*Steady: 1[\s\S]*words like sunset[\s\S]*Extra practice: 1[\s\S]*ea = e as in bread/)
      await p.evaluate(() => window.WordForgeExtras.showReport())
      assert.match(await p.innerText('.rp-paper'), /strongly: 1\s+ai, ay as in rain[\s\S]*extra practice: 1\s+ea = e as in bread/)
      await p.evaluate(() => window.WordForge.showParent())
      await p.locator('#adaptive input').click({ force: true })
      assert.equal((await p.read()).settings.adaptive, false)
      await p.done()
      console.log('Adaptive difficulty passed')
    }

    // ---- Boss words: mostly the level just finished, older ones seldom, missed ones first ----
    if (want('bosswords')) {
      const hinted = { cake: 3, night: 2 }
      const p = await open(save({ hints: hinted }, 47))
      const r = await p.evaluate(() => {
        const B = window.BossWords, L = window.GAME_DATA.levels, w = x => x.replace(/[-|]/g, ''), bad = [], shares = {}
        for (let i = 0; i < L.length; i++) {
          const own = new Set(L[i].forge.map(w)), count = { own: 0, n: 0 }, g = B.groups(L, i), near = new Set(g.near.map(w))
          let nearN = 0
          for (let k = 0; k < 40; k++) {
            const q = B.queue(L, i).slice(0, 8)
            if (!own.has(w(q[0]))) bad.push([i + 1, 'first word'])
            for (let j = 1; j < q.length; j++) if (q[j] === q[j - 1]) bad.push([i + 1, 'twice in a row'])
            if (new Set(q).size < Math.min(8, own.size)) bad.push([i + 1, 'repeats'])
            for (const x of q) { count.n++; if (own.has(w(x))) count.own++; else if (near.has(w(x))) nearN++ }
          }
          shares[i + 1] = [count.own / count.n, nearN / count.n].map(x => Math.round(x * 100))
          const pace = B.pace(B.queue(L, i)); if (pace < 1 || pace > 2) bad.push([i + 1, 'pace', pace])
          if (B.queue(L, i).length !== 60) bad.push([i + 1, 'length'])
        }
        const helped = B.groups(L, 34, x => x === 'cake' || x === 'night').old.slice(0, 2).map(w).sort()
        const all = L.slice(39, 47).flatMap(lv => lv.forge.map(raw => ({ raw, lv }))), c = B.climb(all, 12), len = c.slice(0, 12).map(x => B.blocks(x.raw))
        return { bad, shares, helped, climb: [c.length === all.length, new Set(c).size === all.length, len.slice(0, 10).every((x, i) => !i || x >= len[i - 1]), Math.min(...len.slice(10)) >= all.map(x => B.blocks(x.raw)).sort((a, b) => b - a)[Math.ceil(all.length / 10) - 1]] }
      })
      assert.deepEqual(r.bad, []); assert.deepEqual(r.helped, ['cake', 'night']); assert.deepEqual(r.climb, [true, true, true, true])
      for (const [level, [own, near]] of Object.entries(r.shares)) if (level > 1) assert(level < 9 ? own >= 60 && own <= 80 && own + near === 100 : own >= 55 && own <= 70 && near >= 20 && near <= 30, 'Level ' + level + ': ' + own + '% own, ' + near + '% near')
      // A real fight late in the game: first word from the level, longer clock, and it can be won
      await p.evaluate(() => { window.testBoss(46) })
      await p.waitForSelector('.boss-slots', { timeout: 8000 })
      const clock = Number((await p.innerText('.time-text')).replace(/\D/g, ''))
      assert(clock > 80 && clock <= 120, 'Clock: ' + clock)
      const seen = []
      for (let k = 0; k < 14 && !(await p.$('.boss-pic.defeated')); k++) {
        const raw = await p.evaluate(() => window.bossWord)
        seen.push(raw)
        for (const c of raw.split(/[-|]/)) await p.evaluate(c => [...document.querySelectorAll('.boss-area .tile:not(.used)')].find(x => x.textContent === c).click(), c)
        await p.waitForTimeout(480)
      }
      assert(await p.$('.boss-pic.defeated') || await p.$('text=You beat'), 'The boss was not beaten')
      const own = await p.evaluate(s => s.filter(x => window.GAME_DATA.levels[46].forge.includes(x)).length, seen)
      assert(own / seen.length >= 0.5, own + ' of ' + seen.length + ' words from the level')
      await p.done()
      console.log('Boss words passed: level 35 is ' + r.shares[35].join('% own, ') + '% near')
    }

    // ---- Boss help: one new thing after each loss ----
    if (want('ladder')) {
      const p = await open(save({}, 47))
      const camp = rounds => p.evaluate(rounds => {
        window.WordForge.state.battles.a_e = { hp: 40, rounds, trained: 0, tricky: [] }; window.testCamp(0)
        return !!document.querySelector('.stage')?.innerText.includes('Power Up')
      }, rounds)
      assert.deepEqual([await camp(1), await camp(2), await camp(3), await camp(4)], [false, false, true, true])
      const read = () => p.evaluate(() => ({ hp: Number(document.querySelector('.hp-text').textContent.replace(/\D/g, '')), clock: Number(document.querySelector('.time-text')?.textContent.replace(/\D/g, '') || 0),
        tries: document.querySelector('.strikes').textContent, hint: document.querySelector('.boss-area').innerText.includes('Hint') }))
      const fight = async rounds => {
        await p.evaluate(rounds => { window.WordForge.state.battles.a_e = { hp: 40, rounds, trained: 0, tricky: [] }; window.testBoss(0) }, rounds)
        await p.waitForSelector('.boss-slots', { timeout: 8000 })
        const a = await read(), t = Date.now(); await p.waitForTimeout(7000)
        const b = await read(); return { ...a, rate: (b.hp - a.hp) / ((Date.now() - t) / 1000) }
      }
      const r = []; for (const n of [1, 2, 3, 4]) r.push(await fight(n))
      assert(r.every(x => x.hp <= 41), 'Damage is kept: ' + JSON.stringify(r))
      assert(Math.abs(r[0].rate - 1.2) < 0.3 && Math.abs(r[1].rate - 0.6) < 0.25 && Math.abs(r[2].rate - 0.6) < 0.25 && r[3].rate === 0, 'Healing: ' + r.map(x => x.rate.toFixed(2)))
      assert.deepEqual(r.map(x => [x.clock > 0, x.tries.includes('∞'), x.hint]), [[true, false, false], [true, false, false], [true, false, false], [false, true, true]])
      // Losing moves up one step and keeps the lowest health, even after the boss heals above it
      await p.evaluate(() => { window.WordForge.state.battles.a_e = { hp: 40, rounds: 1, trained: 0, tricky: [] }; window.testBoss(0) })
      await p.waitForSelector('.boss-slots', { timeout: 8000 }); await p.waitForTimeout(3000)
      for (let k = 0; k < 3; k++) await p.evaluate(() => { const need = window.bossWord.split(/[-|]/)[0]; [...document.querySelectorAll('.boss-area .tile:not(.used)')].find(x => x.textContent !== need).click() })
      await p.waitForSelector('text=Rematch!')
      const lost = (await p.read()).battles.a_e
      assert.deepEqual([lost.hp, lost.rounds, lost.trained], [40, 2, 0])
      await p.done()
      console.log('Boss help ladder passed: healing ' + r.map(x => x.rate.toFixed(1)).join(', ') + ' a second')
    }

    // ---- Leaving a level keeps his place: reload, backup, mistakes, blocks, action break ----
    if (want('place')) {
      const p = await open(save({ settings: { adaptive: false } }, 8)), id = LEVELS[8]
      // Finishes one step (slip: one wrong answer or a hint first)
      const step = async slip => {
        const was = await p.evaluate(() => document.querySelectorAll('.bridge .slot.filled').length)
        await p.waitForFunction(() => window.currentTask && window.currentTask !== window.lastTask && document.querySelector('.stage')?.children.length, null, { timeout: 15000 })
        const t = await p.evaluate(() => { const t = window.lastTask = window.currentTask; return { type: t.type, word: t.word, answer: t.signal?.options[0] } })
        if (t.type === 'signal') await p.locator('.option').getByText(t.answer, { exact: true }).click({ force: true })
        else if (t.type === 'read' || t.type === 'creature') await p.locator('.stage button:has-text("Got it")').click({ force: true })
        else {
          if (slip && t.type === 'forge') { await p.locator('.stage button:has-text("Hint")').click({ force: true }); slip = 'done' }
          const target = t.word.split(/[-|]/)
          for (let i = 0; i < target.length; i++) {
            const box = p.locator('.slot-box').nth(i), now = await box.innerText()
            if (now === target[i]) continue
            if (now) await box.click({ force: true })
            const k = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent === c), target[i])
            await p.locator('.tile').nth(k).click({ force: true })
          }
        }
        await p.waitForFunction(n => document.querySelectorAll('.bridge .slot.filled').length > n, was, { timeout: 9000 })
        return slip === 'done'
      }
      const list = () => p.evaluate(id => window.WordForge.state.places[id].tasks.map(t => [t.type, t.word, t.signal]), id)
      await p.click('.sky-play')
      await p.waitForSelector('.bridge'); assert.equal((await p.read()).places, undefined)   // nothing done, nothing to keep
      let slips = 0; for (let i = 0; i < 4; i++) slips += await step(!slips)
      const tasks = await list(), s1 = await p.read(), total = tasks.length
      assert.equal(s1.places[id].done, 4); assert.equal(s1.places[id].mistakes, slips); assert(slips === 1, 'One hint was used')
      assert.equal(s1.bank, 100 + s1.places[id].earned)
      await p.reload(); await p.waitForSelector('.sky-home')                                  // the iPad closed the game
      assert.match(await p.innerText('.sky-play'), /Keep going/)
      await p.click('.sky-play'); assert.match(await p.innerText('.stage'), new RegExp('Welcome back![\\s\\S]*4 of ' + total)); assert(!/Perfect so far/.test(await p.innerText('.stage')))
      await p.click('text=▶ Keep going')
      assert.equal(await p.locator('.bridge .slot.filled').count(), 4); assert.deepEqual(await list(), tasks)
      const shown = await p.evaluate(() => [window.currentTask.type, window.currentTask.word, window.currentTask.signal?.text]); assert.deepEqual(shown.map(x => x ?? null), tasks[4].map(x => x ?? null))
      await p.evaluate(() => { window.WordForgeExtras.actionBreak = o => { window.breaks = (window.breaks || 0) + 1; window.breakOpts = o } })
      while (await p.locator('.bridge .slot.filled').count() < Math.floor(total / 2)) await step()
      await p.waitForFunction(() => window.breaks === 1)
      await p.evaluate(() => window.breakOpts.gain(5)); const mid = await p.read()
      assert.equal(mid.bank, 100 + mid.places[id].earned); assert.equal(mid.places[id].action, true)
      await p.evaluate(() => { window.WordForge.showHome(); window.lastTask = window.currentTask = null; window.WordForge.playLevel(8) })
      await p.click('text=▶ Keep going')                                                       // the action game does not come round again
      await p.waitForFunction(() => window.currentTask); await p.waitForTimeout(900); assert.equal(await p.evaluate(() => window.breaks), 1)
      // A slip on an unfinished step counts when he comes back to it
      const was = (await p.read()).places[id]
      await p.evaluate(() => document.querySelector('.icon-btn[aria-label="Home"]').click()); assert.equal((await p.read()).places[id].slip, undefined)
      await p.evaluate(() => { window.lastTask = window.currentTask = null; window.WordForge.playLevel(8) }); await p.click('text=▶ Keep going')
      while (await p.locator('.bridge .slot.filled').count() < total) await step()
      await p.waitForSelector('.boss-go'); let end = await p.read()
      assert.equal(end.places[id], undefined); assert.equal(end.completed[id], 1); assert.match(await p.innerText('.stage'), /Just 1 mistake!/); assert(was.done < total)
      // Left on the last beat: straight to the finish. Start over: a new run. Old or changed runs are dropped.
      await p.evaluate(([id, t]) => { const s = window.WordForge.state; s.places = { [id]: { ...t, done: t.tasks.length } }; window.WordForge.playLevel(8) }, [id, was]); await p.waitForSelector('.boss-go')
      assert.equal((await p.read()).completed[id], 2)
      await p.evaluate(([id, t]) => { window.WordForge.state.places = { [id]: t }; window.WordForge.playLevel(8) }, [id, was]); await p.click('text=Start over')
      await p.waitForSelector('.bridge'); assert.equal(await p.locator('.bridge .slot.filled').count(), 0); assert.equal((await p.read()).places[id], undefined)
      const dropped = await p.evaluate(([id, t]) => { const s = window.WordForge.state, L = window.LevelPlace, level = window.WordForge.levels[8]
        const look = x => { s.places = { [id]: x }; return [!!L.get(s, level), L.latest(s, window.WordForge.levels)] }
        const out = [look(t), look({ ...t, t: Date.now() - 15 * 864e5 }), look({ ...t, tasks: t.tasks.map(x => x.signal ? { ...x, signal: 'Gone ___.' } : x) })]
        s.places = {}; for (let i = 0; i < 9; i++) L.keep(s, window.WordForge.levels[i], [{ type: 'read', word: 'a', level }], { done: 1, earned: 1, mistakes: 0 })
        out.push(Object.keys(s.places).length, !!s.places[window.WordForge.levels[8].id]); s.places = {}; return out }, [id, was])
      assert.deepEqual(dropped, [[true, 8], [false, -1], [false, -1], 6, true])
      const ok = await p.evaluate(([raw, id, t]) => { const ok = x => { try { return window.testParse(JSON.stringify({ ...JSON.parse(raw), places: x })) && true } catch { return false } }
        return [ok({ [id]: t }), ok({ [id]: { ...t, done: -1 } }), ok({ [id]: { ...t, tasks: 'x' } }), ok({ [id]: { ...t, tasks: [{ type: 3 }] } })] }, [JSON.stringify(mid), id, was])
      assert.deepEqual(ok, [true, false, false, false])
      for (const [width, height] of [[1194, 834], [834, 1194], [390, 844]]) {
        await p.setViewportSize({ width, height }); await p.evaluate(([id, t]) => { window.WordForge.state.places = { [id]: t }; window.WordForge.playLevel(8) }, [id, was])
        if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/place' + width + '.png' })
        assert(await p.evaluate(() => [...document.querySelectorAll('.stage > *, .stage .btn')].every(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight })), 'Welcome back fits ' + width)
      }
      await p.done()
      console.log('Saved place passed')
    }

    // ---- A lost boss fight: what he achieved, what is easier next, one-tap rematch ----
    if (want('close')) {
      const p = await open(save({}, 23))
      const look = (battle, lost) => p.evaluate(([b, t]) => { window.WordForge.state.battles.a_e = { trained: 0, tricky: ['l-a-k-e', 'sh-a-d-e'], rounds: 1, ...b }; window.testCamp(0, 5, t)
        return document.querySelector('.stage').innerText }, [battle, lost])
      const dmg = await p.evaluate(() => window.GAME_DATA.boss.damage)
      assert.match(await look({ hp: dmg * 2 }, { from: 40, built: 3, best: 1 }), /So close!\n[\s\S]*About 2 more words to beat/)
      assert.match(await look({ hp: dmg * 2, rounds: 2 }, { from: 40, built: 3, best: 1 }), /heals slower now/)
      assert.match(await look({ hp: dmg * 2, rounds: 3 }, { from: 40, built: 3, best: 1 }), /You can Power Up now![\s\S]*Power Up/)
      assert.match(await look({ hp: dmg * 2, rounds: 4 }, { from: 40, built: 3, best: 1 }), /Tap Hint for help/)
      assert.match(await look({ hp: dmg * 5 }, { from: dmg * 8, built: 4, best: 3 }), /Your best try yet!\n[\s\S]*You built 4 words. Your best before was 3/)
      assert.match(await look({ hp: dmg * 5 }, { from: dmg * 8, built: 3, best: 3 }), /You hurt [\s\S]*took off/)
      assert.match(await look({ hp: dmg * 5 }, { from: dmg * 5, built: 1, best: 3 }), /Good try!\n[\s\S]*You built 1 word\. /)
      assert.equal(await p.locator('.camp-word').count(), 2)
      await p.click('.camp-word'); assert.equal(await p.innerText('.camp-word'), 'l · a · k · e')
      for (const [width, height] of [[1194, 834], [834, 1194], [1024, 768], [390, 844]]) {
        await p.setViewportSize({ width, height }); await look({ hp: dmg * 2, rounds: 3 }, { from: 40, built: 3, best: 1 })
        if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/close' + width + '.png' })
        const off = await p.evaluate(() => [...document.querySelectorAll('.stage > *, .stage .btn')].map(e => [e.className, e.getBoundingClientRect()]).filter(([, r]) => r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight).map(([c, r]) => c + Math.round(r.bottom)))
        assert.deepEqual(off, [], 'Loss screen ' + width)
      }
      // A real fight: two words built, then lost. The rematch starts at once and keeps the damage.
      await p.setViewportSize({ width: 1194, height: 834 })
      await p.evaluate(() => { window.WordForge.state.battles = {}; window.testBoss(0) })
      const build = async right => { await p.waitForFunction(() => document.querySelector('.boss-slots') && window.bossWord !== window.bossLast, null, { timeout: 9000 })
        if (!right) return
        await p.evaluate(() => { window.bossLast = window.bossWord; for (const c of window.bossWord.split(/[-|]/)) [...document.querySelectorAll('.boss-area .tile:not(.used)')].find(x => x.textContent === c).click() }) }
      await build(true); await build(true); await build(false)
      for (let k = 0; k < 3; k++) await p.evaluate(() => { const need = window.bossWord.split(/[-|]/)[0]; [...document.querySelectorAll('.boss-area .tile:not(.used)')].find(x => x.textContent !== need).click() })
      await p.waitForSelector('text=Rematch!'); const b = (await p.read()).battles.a_e
      assert.equal(b.best, 2); assert.equal(b.rounds, 1); assert.match(await p.innerText('.stage'), /You built 2 words|So close!/)
      await p.click('text=Rematch!'); await p.waitForSelector('.boss-slots', { timeout: 8000 })
      assert(await p.evaluate(hp => Number(document.querySelector('.hp-text').textContent.replace(/\D/g, '')) <= hp + 2, b.hp))
      const bad = await p.evaluate(raw => { const s = JSON.parse(raw); s.battles.a_e.best = 'x'; try { window.testParse(JSON.stringify(s)); return false } catch { return true } }, JSON.stringify(await p.read())); assert(bad)
      await p.done()
      console.log('Loss screen passed')
    }

    // ---- A wrong word in a sentence: pause, hear it back, then choose again. And what gets counted. ----
    if (want('pause')) {
      const p = await open(save({ settings: { adaptive: false, actionBreaks: false } }, 23))
      await p.evaluate(() => { window.played = []; const get = window.wordAudio.get; window.wordAudio.get = k => { if (k.startsWith('try: ')) { window.played.push(k); window.tryClip = !!get(k) } return get(k) } })
      const ask = (level, n) => p.evaluate(([i, n]) => { const WF = window.WordForge; WF.state.places = {}; WF.playLevel(i); document.querySelector('.overlay .btn')?.click()
        const s = window.GAME_DATA.levels[i].signals[n], stage = document.querySelector('.stage'); stage.innerHTML = ''; stage.dataset.kind = 'signal'; window.doneSignal = 0
        window.testSignal(stage, { signal: s, level: window.GAME_DATA.levels[i] }, () => window.doneSignal++); window.ChapterPlay?.styleTask?.(stage); return s }, [level, n])
      const pick = w => p.locator('.option').getByText(w, { exact: true }).click({ force: true })
      const s = await ask(0, 0), [right, wrong, other] = s.options
      await p.waitForFunction(k => window.wordAudio.get(k), 'try: ' + s.text.replace('___', wrong), { timeout: 30000 })
      let t = Date.now(); await pick(wrong); await pick(other); await pick(right)                       // tapping on at once does nothing
      assert.equal(await p.locator('.option.dim').count(), 1); assert.equal(await p.locator('.option.right').count(), 0)
      assert.equal(await p.evaluate(() => [...document.querySelectorAll('.sentence span')].map(x => x.textContent).join(' ')), s.text.replace('___', wrong)); assert.match(await p.innerText('.feedback'), /Listen\. Does it make sense/)
      assert.equal(await p.evaluate(() => window.tryClip), true)
      for (const [width, height] of [[1194, 834], [390, 844]]) { await p.setViewportSize({ width, height }); if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/pause' + width + '.png' }) }
      await p.waitForSelector('text=Which word fits?', { timeout: 15000 }); assert(Date.now() - t >= 1200)
      assert.equal(await p.locator('.sentence .trying').count(), 0)
      let st = await p.read(); assert.deepEqual([st.log[0].word, st.log[0].chose, st.log[0].heard], [right, wrong, undefined]); assert(st.review[right], 'The word comes back another day')
      await pick(right); await p.waitForFunction(() => window.doneSignal === 1, null, { timeout: 15000 })
      // Sound-alikes: reading it aloud cannot help, so it points at the spelling and plays nothing
      const same = await p.evaluate(() => { const L = window.GAME_DATA.levels; for (let i = 0; i < L.length; i++) for (let n = 0; n < L[i].signals.length; n++) { const o = L[i].signals[n].options, w = o.slice(1).find(x => window.WordForgeExtras.soundsSame(x, o[0])); if (w) return [i, n, w] } })
      await ask(same[0], same[1]); await p.evaluate(() => { window.played = [] }); await pick(same[2])
      assert.match(await p.innerText('.feedback'), /sound the same/); assert.deepEqual(await p.evaluate(() => window.played), [])
      await p.waitForSelector('text=Which spelling fits?', { timeout: 6000 })
      // Leaving during the pause breaks nothing
      await ask(0, 0); await pick(wrong); await p.evaluate(() => window.WordForge.showHome()); await p.waitForTimeout(1500)

      // Counting: steps, seconds, time of day, boss fights
      const counts = await p.evaluate(() => {
        const T = window.Track, s = { session: { day: '2030-01-02', secs: 1300 }, log: [{ word: 'train', chose: 'tray' }, { word: 'x', heard: 'y' }] }
        T.step(s, '2030-01-02', 'read', true, 4000); T.step(s, '2030-01-02', 'read', false, 900000); T.step(s, '2030-01-01', 'signal', true, 6000)
        for (let i = 0; i < 130; i++) T.fight(s, { id: 'a_e', won: i % 2 === 0, try: 1, built: 3, hp: i % 2 ? 20 : 0, max: 100, secs: 40 })
        for (let i = 0; i < 100; i++) T.step(s, '2031-' + String(1 + Math.floor(i / 28)).padStart(2, '0') + '-' + String(1 + i % 28).padStart(2, '0'), 'forge', true, 1000)
        const before = Object.keys(s.stats.days).length, v = T.view(s)
        const s2 = {}; T.step(s2, '2030-01-02', 'read', true, 4000); T.step(s2, '2030-01-02', 'read', false, 900000)
        return { days: before, fights: s.stats.fights.length, first: [v.firsts, v.firstWins, v.lost, v.near], picks: v.picks.length, read: s2.stats.days['2030-01-02'].read, ok: T.valid(s.stats),
          bad: [T.valid([]), T.valid({ days: { a: {} } }), T.valid({ fights: [{ id: 1 }] }), T.valid({ days: { a: { at: [[0, 0], [0, 0], [0, 0], [0, 0]], read: [1, 'x', 2] } } })] }
      })
      assert.deepEqual(counts, { days: 90, fights: 120, first: [20, 10, 20, 20], picks: 1, read: [2, 1, 94], ok: true, bad: [false, false, false, false] })
      // A real level and a real lost fight
      await p.evaluate(() => { const WF = window.WordForge; delete WF.state.stats; WF.state.places = {}; WF.state.battles = {}; WF.save(); window.testBoss(0) })
      await p.waitForSelector('.boss-slots', { timeout: 9000 })
      for (let k = 0; k < 3; k++) await p.evaluate(() => { const need = window.bossWord.split(/[-|]/)[0]; [...document.querySelectorAll('.boss-area .tile:not(.used)')].find(x => x.textContent !== need).click() })
      await p.waitForSelector('text=Rematch!'); st = await p.read()
      const f = st.stats.fights[0]; assert.deepEqual([st.stats.fights.length, f.id, f.won, f.try, f.built, f.hp, f.max, f.why, f.wrong], [1, 'a_e', false, 1, 0, 100, 100, 'strikes', 3])
      // A wrong build and a hint are kept with the word and the blocks he tried
      const built = await p.evaluate(async () => { const WF = window.WordForge, wait = ms => new Promise(r => setTimeout(r, ms)); WF.state.places = {}; WF.state.settings.everyday = false; WF.playLevel(0); document.querySelector('.overlay .btn')?.click()
        const t = window.currentTask, need = t.word.split(/[-|]/), tile = c => [...document.querySelectorAll('.pool .tile:not(.used)')].find(x => x.textContent === c)
        const bad = [...document.querySelectorAll('.pool .tile')].map(x => x.textContent).find(c => !need.includes(c)), put = [bad, ...need.slice(1)]
        for (const c of put) tile(c).click(); await wait(900); [...document.querySelectorAll('.stage .btn')].find(b => b.textContent.includes('Hint')).click(); tile(need[0]).click(); for (let i = 0; i < 60 && !WF.state.stats.misses; i++) await wait(100)
        const m = WF.state.stats.misses?.[0]; window.Track.miss(WF.state, 'sort', 'mansion', ['zhun']); return [m?.w === need.join(''), m?.k, m?.put[0] === put.join('-'), m?.put.length, m?.hints, window.Track.valid(WF.state.stats), window.Track.valid({ misses: [{ t: 1, w: 'x', k: 'forge', put: [5] }] })] })
      assert.deepEqual(built, [true, 'forge', true, 1, 1, true, false])
      await p.evaluate(() => { const s = window.WordForge.state; for (let i = 0; i < 12; i++) { s.session = { ...s.session, day: window.WordForge.dayKey(), secs: i * 120 }; window.Track.step(s, window.WordForge.dayKey(), i % 2 ? 'signal' : 'forge', i < 9, 5000) } window.WordForge.save(); window.WordForge.showParent() })
      const card = await p.innerText('#going'); assert.match(card, /0 of the last 1/); assert.match(card, /Sentences\s+6/); assert.match(card, new RegExp(`${wrong} for ${right}`)); assert.match(card, /0–10 min \d+%/); assert.match(card, /1 used up the strikes/); assert.match(card, /help building: \w+ \(tried /); assert.match(card, /mansion \(said zhun\)/)
      if (process.env.SHOTS) { await p.setViewportSize({ width: 1194, height: 834 }); await p.locator('#going').screenshot({ path: process.env.SHOTS + '/going.png' }) }
      assert.deepEqual(await p.evaluate(raw => { const x = window.testParse(raw); return [x.stats.fights.length, x.log[0].chose] }, JSON.stringify(await p.read())), [1, st.log[0].chose])
      await p.done()
      console.log('Sentence pause and counts passed')
    }

    // ---- A short story in every level, read twice, and shun or zhun ----
    if (want('levelstory')) {
      const p = await open(save({ settings: { adaptive: true, actionBreaks: false, levelStories: true } }, 47))
      const plans = await p.evaluate(() => {
        const WF = window.WordForge, out = []
        WF.levels.forEach((l, i) => { const all = ['on', 'off'].map(k => { WF.state.settings.levelStories = k === 'on'; WF.state.places = {}; return window.testPlan(i) })
          const [on, off] = all, at = on.map((t, n) => t.type === 'story' ? n : -1).filter(n => n >= 0)
          const split = on.some((t, n) => t.type !== 'chain' && on[n - 1]?.type === 'chain' && on[n + 1]?.type === 'chain')
          out.push({ id: l.id, at, n: on.length, same: on.filter(t => !['chain', 'sort'].includes(t.type)).length, off: off.filter(t => !['chain', 'sort'].includes(t.type)).length, split, parts: at.map(n => on[n].part), sort: on.filter(t => t.type === 'sort').length, swap: on.some(t => t.canSwap) }) })
        WF.state.settings.levelStories = true; return out })
      for (const r of plans) { assert.deepEqual(r.parts, [1, 2], r.id); assert.equal(r.at[1], r.n - 1, r.id + ': the second read comes last'); assert(r.at[0] >= 2 && r.at[0] <= r.n * 0.6, r.id + JSON.stringify(r)); assert(r.same < r.off, r.id + ' got longer' + JSON.stringify(r)); assert(!r.split && r.swap, r.id + JSON.stringify(r)); assert.equal(r.sort, r.id === 'sion' ? 1 : 0, r.id) }
      const text = await p.evaluate(() => window.WordForge.levels.map(l => { const m = window.MINI_STORIES[l.id], n = m.t.split(/\s+/).length; return n < 40 || n > 75 || m.a.length !== 3 || new Set(m.a).size !== 3 ? l.id : '' }).filter(Boolean)); assert.deepEqual(text, [])
      // Play the story steps: first read, question, second read
      const level = await p.evaluate(() => window.WordForge.levels[3])
      const tap = t => p.locator('.stage .btn', { hasText: t }).click()
      const run = part => p.evaluate(part => { const WF = window.WordForge; WF.state.places = {}; if (!document.querySelector('.stage')) { WF.playLevel(3); document.querySelector('.overlay .btn')?.click() }
        const st = document.querySelector('.stage'); st.dataset.kind = 'story'; window.doneStory = null; window.testStory(st, { part, level: WF.levels[3] }, x => { window.doneStory = x }) }, part)
      const read = async sec => { await tap('Start reading'); const box = await p.locator('.level-story').boundingBox(); await p.evaluate(s => { window.realNow ||= Date.now; const t = window.realNow.call(Date); Date.now = () => t + s * 1000 }, sec); await p.waitForTimeout(700)
        assert.deepEqual(await p.locator('.level-story').boundingBox(), box, 'The words must not move'); await tap('Done'); await p.evaluate(() => { Date.now = window.realNow }) }
      const len = await p.evaluate(() => window.LevelStory.count(window.MINI_STORIES.ai.t))
      await run(1); await read(5); assert.match(await p.innerText('.stage'), /super fast/); assert.equal((await p.read()).minis?.ai, undefined)
      await read(50); await p.locator('.level-story .w', { hasText: /^train/ }).first().click(); await tap('Next')
      let s = await p.read(); assert.deepEqual([s.minis.ai.runs[0].sec, s.minis.ai.runs[0].miss, s.minis.ai.first, s.minis.ai.best], [50, 1, Math.round((len - 1) / 50 * 60), Math.round((len - 1) / 50 * 60)]); assert(s.review.train)
      const story = await p.evaluate(() => window.MINI_STORIES.ai)
      // The story is put away for the question, and one tap brings it back
      assert.equal(await p.locator('.level-story').isVisible(), false); await p.locator('.option').getByText(story.a[1], { exact: true }).click(); await p.waitForSelector('text=Look back and find it')
      assert.equal(await p.locator('.look-back.glow').count(), 1); await p.locator('.look-back').click(); assert.equal(await p.locator('.level-story').isVisible(), true)
      for (const [width, height] of [[1194, 834], [834, 1194], [1024, 768], [390, 844]]) { await p.setViewportSize({ width, height })
        if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/look' + width + '.png' })
        const off = await p.evaluate(() => { const c = document.querySelector('.stage').getBoundingClientRect(); return [...document.querySelectorAll('.stage .option,.stage .look-back,.level-story .w')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > Math.min(innerHeight, c.bottom) + 1 || r.top < c.top - 1 }).length })
        assert.equal(off, 0, 'Look back fits ' + width) }
      await p.setViewportSize({ width: 1194, height: 834 }); await p.locator('.look-back').click(); assert.equal(await p.locator('.level-story').isVisible(), false)
      await p.locator('.option').getByText(story.a[0], { exact: true }).click(); await p.waitForFunction(() => window.doneStory === 6)
      await run(2); assert.match(await p.innerText('.stage'), /Last time: 50 seconds/); await read(40); await tap('Next')
      assert.match(await p.innerText('.stage'), /New best!\s+50\s*→\s*40\s*seconds\s+10 seconds faster/); assert.equal(await p.locator('.sr-star:not(.empty)').count(), 2)
      await tap('Next'); assert.equal(await p.evaluate(() => window.doneStory), 10)
      // Read twice: playing the level again brings one read, at the end, against his best time
      const replay = await p.evaluate(() => { const WF = window.WordForge; WF.state.places = {}; const a = window.testPlan(3), b = window.testPlan(4); return [a, b].map(t => t.map((x, i) => x.type === 'story' ? [x.part, !!x.again, i === t.length - 1] : 0).filter(Boolean)) })
      assert.deepEqual(replay, [[[2, true, true]], [[1, false, false], [2, false, true]]])
      await run(2); await read(45); await tap('Next'); assert.match(await p.innerText('.stage'), /Great reading!/); assert.equal(await p.locator('.sr-star:not(.empty)').count(), 3)
      await run(2); await read(Math.ceil(len / 240 * 60)); assert.match(await p.innerText('.stage'), /Did he read every word\?/); await tap('Read it again'); assert.equal((await p.read()).minis.ai.runs.length, 3)
      for (const [width, height] of [[1194, 834], [834, 1194], [1024, 768], [390, 844]]) { await p.setViewportSize({ width, height })
        const off = await p.evaluate(() => { const st = document.querySelector('.stage'), bad = [], o = { quiet() {}, back() {}, slip() {}, style() {} }, was = window.WordForge.state.minis
          for (const l of window.WordForge.levels) { window.WordForge.state.minis = {}; window.LevelStory.run(st, { level: l, part: 1 }, () => {}, o); const c = st.getBoundingClientRect()
            for (const e of st.querySelectorAll('.w,.btn,.tap-note')) { const r = e.getBoundingClientRect(); if (r.bottom > Math.min(c.bottom, innerHeight) + 1 || r.top < c.top - 1 || r.right > innerWidth + 1) { bad.push(l.id); break } } }
          window.WordForge.state.minis = was; return bad })
        assert.deepEqual(off, [], 'Story fits ' + width) }
      await p.setViewportSize({ width: 1194, height: 834 })
      // Leaving at the question or the result never costs another read
      const leave = await p.evaluate(async () => {
        const WF = window.WordForge, out = [], text = () => document.querySelector('.stage').innerText, wait = ms => new Promise(r => setTimeout(r, ms)), press = t => [...document.querySelectorAll('.stage .btn')].find(b => b.textContent.includes(t)).click(), now = Date.now
        const was = structuredClone(WF.state.minis)
        for (const part of [1, 2]) {
          WF.state.minis = {}; WF.state.places = {}; WF.showHome(); WF.playLevel(6); const made = window.testPlan(6), at = made.findIndex(t => t.type === 'story' && t.part === part)
          window.LevelPlace.keep(WF.state, WF.levels[6], made, { done: at, earned: 0, mistakes: 0, action: true })
          if (part === 2) WF.state.minis.oi = WF.state.minis[WF.levels[6].id] = { best: 60, runs: [{ t: 1, wpm: 60, sec: 60, miss: 0 }] }
          const resume = () => { WF.showHome(); WF.playLevel(6); press('Keep going') }
          resume(); press('Start reading'); await wait(650); Date.now = () => now.call(Date) + 49400; press('Done'); Date.now = now; press('Next')
          const before = WF.state.minis[WF.levels[6].id].runs.length
          const seen = text().split('\n')[0]; resume(); out.push([seen === text().split('\n')[0], !text().includes('Start reading'), WF.state.minis[WF.levels[6].id].runs.length === before, JSON.parse(localStorage['wordforge.v1']).places[WF.levels[6].id].tasks[at].read.sec])
        }
        WF.state.minis = was; WF.state.places = {}; WF.save(); return out })
      assert.deepEqual(leave, [[true, true, true, 50], [true, true, true, 50]])
      // Parent screen, report, backup
      await p.evaluate(() => window.WordForge.showParent()); const row = p.locator('tr', { hasText: story.title }).last(); assert.match(await row.innerText(), new RegExp(Math.round((len - 1) / 50 * 60) + '\\s+' + Math.round(len / 40 * 60)))
      await row.locator('.chip-x').last().click(); await row.locator('.chip-x').last().click(); assert.equal((await p.read()).minis.ai.runs.length, 2)
      await p.evaluate(() => window.WordForgeExtras.showReport()); assert.match(await p.innerText('.rp-paper'), new RegExp(story.title + ' \\(in a level\\)'))
      const ok = await p.evaluate(raw => { const t = m => { try { window.testParse(JSON.stringify({ ...JSON.parse(raw), minis: m })); return true } catch { return false } }; return [t(JSON.parse(raw).minis), t({ ai: { best: 'x', runs: [] } }), t([])] }, JSON.stringify(await p.read())); assert.deepEqual(ok, [true, false, false])
      await p.evaluate(() => { window.WordForge.showHome() })

      // Shun or zhun: later levels only while it needs practice
      const sion = await p.evaluate(() => { const WF = window.WordForge, A = window.Adapt, at = WF.levels.findIndex(l => l.id === 'sion'), id = A.skillOf('v-i|sion', WF.levels[at]), has = i => { WF.state.places = {}; return window.testPlan(i).some(t => t.type === 'sort') }
        WF.state.adapt = { skills: { [id]: { tier: 0, now: [0, 0, 0], rounds: [], words: [] } }, last: '' }; const weak = [has(at - 1), has(at), has(at + 2), has(46)]; WF.state.adapt.skills[id].tier = 1; weak.push(has(at + 2)); window.sionAt = at; return weak })
      assert.deepEqual(sion, [false, true, true, true, false])
      await p.evaluate(() => { const WF = window.WordForge; WF.state.places = {}; WF.playLevel(window.sionAt); document.querySelector('.overlay .btn')?.click(); const st = document.querySelector('.stage'); st.dataset.kind = 'sort'; window.doneSort = false; window.testSort(st, { words: ['m-a-n|sion', 'f-u|sion'] }, () => { window.doneSort = true }) })
      assert.equal(await p.innerText('.big-word'), 'mansion'); await p.locator('.option', { hasText: 'zhun' }).click(); await p.waitForSelector('text=Say it slowly', { timeout: 8000 })
      if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/sort.png' })
      await p.locator('.option', { hasText: 'shun' }).click(); await p.waitForFunction(() => document.querySelector('.big-word').textContent === 'fusion', null, { timeout: 8000 })
      await p.locator('.option', { hasText: 'zhun' }).click(); await p.waitForFunction(() => window.doneSort, null, { timeout: 8000 })
      s = await p.read(); assert.equal(Object.values(s.adapt.skills).reduce((n, k) => n + k.now[1], 0), 2); assert(s.review.mansion && !s.review.fusion)
      await p.done()
      console.log('Level stories and shun or zhun passed')
    }

    // ---- Comics: a whole issue, both endings, wrong answers, leaving and coming back ----
    if (want('comics')) {
      const p = await open(save({ pet: 'kitten', settings: { adaptive: false, actionBreaks: false } }, 23))
      const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/cx-' + n + '.png' }) }
      const tap = async t => { await p.waitForTimeout(480); await p.locator('.cx-screen .btn:visible', { hasText: t }).first().click() }
      const answer = async a => { if (await p.locator('.cx-map').count()) await p.locator(`.cx-spot[aria-label="${a}"]`).click(); else await p.locator('.cx-option').getByText(a, { exact: true }).click() }
      const sizes = [[1194, 834], [834, 1194], [1024, 768], [768, 1024], [390, 844]]
      // Every word inside its panel, no text on text, nothing cut off
      const fits = name => p.evaluate(name => {
        const bad = [], inside = (e, box) => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1 && r.top >= b.top - 1 && r.bottom <= b.bottom + 1 }
        document.querySelectorAll('.cx-panel').forEach(c => c.querySelectorAll('.w,.cx-say,.cx-cap').forEach(w => { if (!inside(w, c)) bad.push(c.dataset.panel + ' ' + w.textContent.slice(0, 20)) }))
        const screen = document.querySelector('.cx-screen'); if (screen.scrollHeight > screen.clientHeight + 1) bad.push('scrolls ' + screen.scrollHeight)
        document.querySelectorAll('.cx-board .w,.cx-option,.cx-spot,.cx-foot .btn').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.top < 0 || r.left < 0)) bad.push('off ' + e.textContent.slice(0, 20)) })
        return bad.length ? [name, ...bad.slice(0, 4)] : null }, name)
      const check = async n => {
        // Check the actual illustrated backgrounds before capturing the first layout.
        await p.locator('.cx-art, .cx-cover, .cx-map').evaluateAll(els => Promise.all(els.map(async el => {
          const url = getComputedStyle(el).backgroundImage.match(/url\("([^"]+)"\)/)?.[1]
          if (el.classList.contains('mock') || !url) throw Error('Missing artwork on ' + el.className)
          const img = new Image()
          img.src = url
          await img.decode()
        })))
        await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
        const bad = []; for (const [width, height] of sizes) { await p.setViewportSize({ width, height }); const r = await fits(n + ' ' + width); if (r) bad.push(r); if ([1194, 834, 390].includes(width)) await shot(n + '-' + width) } await p.setViewportSize({ width: 1194, height: 834 }); return bad }

      const script = await p.evaluate(() => { const C = window.COMICS[0], n = s => s.trim().split(/\s+/).length, sum = ps => ps.reduce((a, x) => a + x.text.reduce((b, t) => b + n(t.cap || t.say || ''), 0), 0), main = C.pages.filter(x => x.panels).reduce((a, x) => a + sum(x.panels), 0)
        const all = [...C.pages.filter(x => x.panels), ...Object.values(C.ends), C.last].flatMap(x => x.panels)
        return { words: Object.values(C.ends).map(e => main + sum(e.panels) + sum(C.last.panels)), ids: new Set(all.map(x => x.id)).size === all.length, spec: all.every(x => x.art && ['left', 'right'].includes(x.side) && ['cinematic', 'classic', 'living'].includes(x.look)),
          asks: C.pages.filter(x => x.ask).map(q => q.a.slice(1).every((_, i) => q.wrong[i + 1]) && !!C.pages.find(x => x.id === q.back)) } })
      assert(script.words.every(n => n >= 200 && n <= 250), JSON.stringify(script)); assert(script.ids && script.spec); assert.deepEqual(script.asks, [true, true, true, true])
      // Hidden from the player until a grown-up turns it on
      await p.evaluate(() => window.WordForge.showReads()); assert.equal(await p.locator('.sr-comics').count(), 0)
      await p.evaluate(() => window.WordForge.showParent()); await p.locator('#comics-card input').check({ force: true }); await p.evaluate(() => window.WordForge.showReads())
      // The button sits beside the star count, not stretched across the header
      const [comicBtn, starBtn] = [await p.locator('.sr-comics').boundingBox(), await p.locator('.sr-progress').boundingBox()]
      assert(comicBtn.width < 180 && comicBtn.height >= 48 && comicBtn.x + comicBtn.width <= starBtn.x && Math.abs(comicBtn.y - starBtn.y) < 4, 'Comics button ' + JSON.stringify([comicBtn, starBtn]))
      await p.locator('.sr-comics').click(); const off = await check('shelf'); const bank = (await p.read()).bank
      await tap('Read it')
      assert.equal(await p.locator('.cx-panel:visible').count(), 1); assert.equal(await p.getByText('Hear it').isVisible(), false)
      await p.evaluate(() => { window.heard = []; window.WordForge.say = w => window.heard.push(w) })
      let right = 0
      const pages = async until => { for (;;) {
        if (await p.locator(until).count()) return
        if (await p.locator('.cx-page').count()) { const id = await p.locator('.cx-panel').first().getAttribute('data-panel'); while (await p.locator('.cx-panel.hidden').count()) await tap('Next'); off.push(...await check(id)); await tap('Turn the page') }
      } }
      await pages('.cx-ask'); off.push(...await check('q1'))
      const q = await p.evaluate(() => window.COMICS[0].pages.filter(x => x.ask).map(x => x.a))
      // A wrong pick: read what happened, no second guess, look back, then only the others are left
      await answer(q[0][1]); await answer(q[0][0]); assert.equal(await p.locator('.cx-option.right').count(), 0); off.push(...await check('wrong'))
      await tap('Look back'); assert.equal(await p.locator('.cx-panel:visible').count(), 2); await tap('Back to the question')
      assert.equal(await p.locator('.cx-option.dim').count(), 1); await answer(q[0][0]); await tap('Keep reading')
      await pages('.cx-ask'); off.push(...await check('map'))
      // Leaving and coming back lands on the same step
      await p.locator('.cx-home').click(); await tap('Keep reading'); assert.equal(await p.locator('.cx-map').count(), 1)
      await answer(q[1][0]); await tap('Keep reading'); await pages('.cx-ask'); await answer(q[2][0]); await tap('Keep reading'); await pages('.cx-ask'); await answer(q[3][0]); await tap('Keep reading')
      await p.waitForSelector('.cx-option.pick'); off.push(...await check('choice')); await p.locator('.cx-option.pick').first().click(); await pages('.cx-end'); off.push(...await check('end'))
      let s = await p.read(), r = s.comics.string
      assert.deepEqual([r.reads, r.ends, r.at, s.bank - bank, r.ans.q1.wrong, r.ans.q1.pick, r.ans.q2.wrong], [1, ['open'], 0, 15 + 3 * 2, 1, [q[0][1]], 0]); assert(r.secs > 0)
      await tap('other ending'); assert.equal(await p.locator('.cx-option.pick small').count(), 1); await p.locator('.cx-option.pick').nth(1).click(); await pages('.cx-end')
      s = await p.read(); assert.deepEqual([s.comics.string.reads, s.comics.string.ends, s.bank - bank], [1, ['open', 'job'], 31]); assert.equal(await p.getByText('other ending').count(), 0)
      // Picking an ending again pays nothing; a word he taps is said and counted
      await tap('Comics'); await tap('Pick an ending'); await p.locator('.cx-option.pick').first().click(); await p.waitForTimeout(100)
      await p.locator('.cx-panel .w', { hasText: 'bag' }).first().click(); await pages('.cx-end'); s = await p.read(); assert.deepEqual([s.bank - bank, s.comics.string.reads, s.comics.string.taps.bag], [31, 1, 1])
      await p.evaluate(() => window.WordForge.showParent()); const card = await p.innerText('#comics-card'); assert.match(card, /right first time: 3 of 4/); assert.match(card, /First picked: /); assert.match(card, /bag/)
      const ok = await p.evaluate(raw => { const t = m => { try { window.testParse(JSON.stringify({ ...JSON.parse(raw), comics: m })); return true } catch { return false } }; const c = JSON.parse(raw).comics; return [t(c), t({ string: { ...c.string, ends: 5 } }), t({ string: { ...c.string, taps: { a: 'x' } } })] }, JSON.stringify(await p.read()))
      assert.deepEqual(ok, [true, false, false]); assert.deepEqual(off, [], JSON.stringify(off))
      await p.done()
      console.log('Comics passed')
    }

    // ---- Level badges: mistakes counted once per step, best kept, Perfect on the map ----
    if (want('medals')) {
      const p = await open(save({ settings: { adaptive: false, actionBreaks: false } }, 47))
      const rules = await p.evaluate(() => {
        const M = window.Medals, s = {}, f = n => { const r = M.finish(s, 'x', n); return r && [r.n ?? null, r.better ?? null, r.note] }
        return [f(6), f(3), f(2), f(1), f(2), f(1), f(3), f(0), f(0), f(1), f(undefined), s.medals.x]
      })
      assert.deepEqual(rules, [null, [null, null, '3 mistakes. Get down to 2 for a badge!'], [2, true, 'New badge! Can you get it perfect?'], [1, true, 'New badge! Can you get it perfect?'],
        [2, false, 'Your best: 1 mistake'], [1, false, ''], null, [0, true, 'It’s on your map now!'], [0, false, ''], [1, false, 'Your best: Perfect'], null, 0])
      // Plays the level, making the given slips on the first steps that allow each one
      const play = async slips => {
        slips = [...slips]
        await p.evaluate(() => { window.lastTask = window.currentTask = null; window.WordForge.state.places = {}; window.WordForge.playLevel(1) })
        for (let n = 1; ; n++) {
          await p.waitForFunction(() => window.currentTask && window.currentTask !== window.lastTask && document.querySelector('.stage')?.children.length, null, { timeout: 20000 })
          const t = await p.evaluate(() => { const t = window.lastTask = window.currentTask; return { type: t.type, word: t.word, answer: t.signal?.options[0] } })
          const target = (t.word || '').split(/[-|]/), slot = i => p.locator('.slot-box').nth(i)
          const use = k => { const i = slips.indexOf(k); if (i >= 0) slips.splice(i, 1); return i >= 0 }
          if (t.type === 'signal') {
            // Two wrong picks on one step are still one mistake
            if (use('pick')) for (let k = 0; k < 2; k++) {
              await p.locator('.option:not(.dim)').filter({ hasNotText: new RegExp('^' + t.answer + '$') }).first().click({ force: true })
              await p.waitForSelector('.options:not(.held)', { timeout: 15000 }) // the sentence is read back first
            }
            await p.locator('.option').getByText(t.answer, { exact: true }).click({ force: true })
          } else if (t.type === 'read' || t.type === 'creature') {
            if (t.type === 'read' && use('again')) await p.locator('.stage button:has-text("Try again")').click({ force: true })
            await p.locator('.stage button:has-text("Got it")').click({ force: true })
          } else {
            if (t.type === 'forge' && use('hint')) await p.locator('.stage button:has-text("Hint")').click({ force: true })
            for (let i = 0; i < target.length; i++) {
              const now = await slot(i).innerText()
              if (now === target[i]) continue
              if (now) await slot(i).click({ force: true })
              const k = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent === c), target[i])
              await p.locator('.tile').nth(k).click({ force: true })
            }
          }
          const total = await p.evaluate(() => document.querySelectorAll('.bridge .slot').length)
          await p.waitForFunction(n => document.querySelectorAll('.bridge .slot.filled').length >= n || document.querySelector('.boss-go'), n, { timeout: 15000 })
          if (n === total) break
        }
        assert.deepEqual(slips, [], 'Every slip was made')
        await p.waitForSelector('.boss-go')
      }
      const id = LEVELS[1], text = sel => p.innerText(sel)
      await play(['pick', 'again', 'hint'])
      assert.match(await text('.stage'), /3 mistakes\. Get down to 2/); assert(!('medals' in await p.read()) || !(id in (await p.read()).medals))
      await play(['pick', 'hint'])
      assert.match(await text('.medal-row'), /Only 2 mistakes!/); assert.equal((await p.read()).medals[id], 2)
      await p.evaluate(() => window.WordForge.showAdventure({ focus: 1 }))
      assert.equal(await p.locator('.am-stars .medal.m2').count(), 1); assert.equal(await p.locator('.am-perfect').count(), 0)
      await play([])
      assert.match(await text('.medal-row.perfect'), /Perfect level![\s\S]*on your map/); assert.equal((await p.read()).medals[id], 0)
      // The end-of-level screen fits with the badge, in every theme and size
      for (const [width, height] of [[1194, 834], [834, 1194], [1024, 768], [768, 1024], [390, 844]]) {
        await p.setViewportSize({ width, height })
        const off = await p.evaluate(() => {
          const out = []
          for (const i of [0, 9, 17, 25, 33, 41]) for (const camp of [false, true]) {
            const s = window.WordForge.state, id = window.GAME_DATA.levels[i].id
            s.medals = {}; s.battles = camp ? { [id]: { hp: 3, rounds: 3, trained: 1 } } : {}
            window.testFinish(i, 60, 0)
            const row = document.querySelector('.medal-row.perfect'), btn = [...document.querySelectorAll('.stage .btn')].pop().getBoundingClientRect(), r = row?.getBoundingClientRect()
            if (!r || r.left < 0 || r.right > innerWidth || btn.bottom > innerHeight) out.push([i, camp, Math.round(btn.bottom)])
          }
          window.WordForge.state.battles = {}
          return out
        })
        assert.deepEqual(off, [], width + 'px')
      }
      // Perfect stands on the map in every chapter; the chapter menu counts them
      await p.setViewportSize({ width: 1194, height: 834 })
      await p.evaluate(() => { const s = window.WordForge.state; s.medals = {}; window.GAME_DATA.levels.forEach((l, i) => { s.medals[l.id] = i % 3 }); window.WordForge.save(); window.WordForge.showAdventure({ focus: 0 }) })
      assert.equal(await p.locator('.am-perfect').count(), 3)
      assert.match(await p.locator('.am-stop').first().getAttribute('aria-label'), /Perfect/)
      await p.locator('.am-chapters').click()
      assert.match(await p.locator('.am-card').first().innerText(), /3 \/ 8 perfect/)
      const parse = await p.evaluate(raw => { const ok = x => { try { window.testParse(JSON.stringify(x)); return true } catch { return false } }, s = JSON.parse(raw)
        return [ok({ ...s, medals: { a_e: 0 } }), ok({ ...s, medals: { a_e: 3 } }), ok({ ...s, medals: [] })] }, JSON.stringify(await p.read()))
      assert.deepEqual(parse, [true, false, false])
      await p.done()
      console.log('Level badges passed')
    }

    // ---- Everyday words: the plan, a real first level, spelling from memory, and words a grown-up adds ----
    if (want('everyday')) {
      const today = dayKey(new Date()), plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d) }
      const old = save({ settings: { everyday: true, actionBreaks: false } }, 47)
      delete old.custom // a save from before v65
      const p = await open(old)
      const rules = await p.evaluate(() => {
        const E = window.Everyday, R = window.WordReview, out = {}, w = x => x.replace(/[-|]/g, '')
        out.bad = E.bank.filter(raw => { const s = {}, sp = E.spares(s, w(raw)), need = raw.split(/[-|]/); return sp.length !== 3 || new Set(sp).size !== 3 || sp.some(x => need.includes(x)) || !E.tip(w(raw)) })
        const s = {}
        E.start(s, '2026-12-30')
        out.first = R.due(s, '2026-12-30', 3).map(x => [w(x.word), x.type])
        out.his = ['something', 'coming', 'everything'].map(x => E.spares(s, x).slice(0, 2))
        const plan = d => { const x = E.plan(s, d); return [x.build.length, x.memory.length] }
        out.busy = E.plan(s, '2026-12-30').build.some(x => ['something', 'coming', 'everything'].includes(x))
        out.start = plan('2026-12-30')
        for (const x of ['some', 'come']) E.done(s, x, 'forge', true, '2026-12-30')
        out.sameDay = plan('2026-12-30'); out.nextDay = plan('2026-12-31')
        E.done(s, 'some', 'memory', true, '2026-12-31')
        out.tooSoon = E.plan(s, '2027-01-02').memory; E.done(s, 'come', 'memory', false, '2027-01-02')
        out.later = E.plan(s, '2027-01-03').memory
        E.done(s, 'some', 'memory', true, '2027-01-03'); out.learned = E.lists(s).learned
        for (const x of ['because', 'people', 'making', 'friend', 'having']) E.done(s, x, 'forge', true, '2027-01-03')
        out.backlog = plan('2027-01-04')
        const all = { custom: {}, everyday: Object.fromEntries(E.bank.map(x => [w(x), { b: 1, m: 2, last: '2027-01-01' }])) }
        const x = E.plan(all, '2027-02-01'); out.allLearned = x.build.length + (x.memory.length || !!x.extra)
        E.slip(s, 'because', 'becuz'); out.slip = E.spares(s, 'because')
        out.long = E.chunk('necessary')
        // Harder words: about 1 level in 4 at first, 3 in 4 near the end of the bank, every level after it; rarer ones less often
        const kinds = n => {
          const st = () => ({ custom: {}, everyday: Object.fromEntries(E.bank.filter(x => E.kindOf(w(x)) === 'bank').slice(0, n).map(x => [w(x), { b: 1, m: 2, last: '2026-12-01' }])) })
          let hard = 0, rare = 0, both = 0
          for (let i = 0; i < 1500; i++) { const k = E.plan(st(), '2027-01-01').build.map(E.kindOf), h = k.filter(x => x !== 'bank'); if (h.length) hard++; if (k.includes('rare')) rare++; if (h.length > 1) both++ }
          return [hard, rare, both].map(x => x / 1500)
        }
        out.harder = [kinds(0), kinds(31), kinds(62)]
        // Words that suit a level: real ids and words, used there first, and the second build stays open
        const L = window.GAME_DATA.levels, names = new Set(E.bank.map(w))
        out.fitBad = Object.entries(E.fits).filter(([id, list]) => !L.some(l => l.id === id) || list.some(x => !names.has(x) || E.kindOf(x) === 'food')).map(x => x[0])
        for (const [id, list] of Object.entries(E.fits)) {
          const st = { custom: {}, everyday: {} }, met = new Set()
          while (met.size < list.length) { // a matching word he has not built yet always goes first
            const x = E.plan(st, '2027-01-01', new Set(), id).build
            if (!list.includes(x[0]) || met.has(x[0]) || x.length !== 2 || x[0] === x[1]) { out.fitBad.push([id, x]); break }
            for (const v of x) { if (list.includes(v)) met.add(v); E.done(st, v, 'forge', true, '2027-01-01') }
          }
          if (!list.includes(E.plan(st, '2027-01-02', new Set(), id).memory[0])) out.fitBad.push([id, 'memory'])
        }
        // Foods: always five different ones; read, then built, then spelled on a later day
        const f = { custom: {} }, stage = {}, order = []
        out.foodBad = []
        for (let i = 0; i < 90; i++) {
          const d = R.addDays('2027-01-01', i), x = E.foods(f, d, new Set(['bacon'])), all = [...x.memory, ...x.build, ...x.read]
          if (all.length !== 5 || new Set(all).size !== 5 || all.includes('bacon') || (i === 0 && (x.build.length !== 2 || x.read.length !== 3))) out.foodBad.push([d, x])
          for (const v of x.memory) { if (stage[v] !== 'built' && stage[v] !== 'spelled') order.push(v); stage[v] = 'spelled'; E.done(f, v, 'memory', true, d) }
          for (const v of x.build) { stage[v] = stage[v] === 'spelled' ? 'spelled' : 'built'; E.done(f, v, 'forge', true, d) }
          for (const v of x.read) E.done(f, v, 'read', true, d)
        }
        out.order = order
        const fl = E.lists(f); out.foodsLearned = fl.foods.learned.length > 10 && !fl.learned.length
        return out
      })
      const [early, half, after] = rules.harder; delete rules.harder
      assert.deepEqual(rules.fitBad, []); delete rules.fitBad
      const near = (x, y) => Math.abs(x - y) < 0.06
      assert(near(early[0], 0.25) && near(half[0], 0.5) && after[0] === 1 && near(early[1], 0.0625) && near(half[1], 0.125) && !early[2] && !half[2] && after[2] === 1, JSON.stringify([early, half, after]))
      assert.deepEqual(rules, { bad: [], first: [['something', 'forge'], ['coming', 'forge'], ['everything', 'forge']], his: [['u', 'in'], ['u', 'in'], ['r', 'in']], busy: false, start: [2, 0], sameDay: [2, 0], nextDay: [2, 1],
        tooSoon: ['come'], later: ['some'], learned: ['some'], backlog: [1, 2], allLearned: 3, slip: ['u', 'z', 'k'], long: 'n-e-c-e-ss-ar-y', foodBad: [], order: [], foodsLearned: true })

      // Types a word on the letter keys
      const type = async w => { for (const c of w) await p.locator('.key').getByText(c, { exact: true }).click({ force: true }) }
      const play = async (index, { slip = 0 } = {}) => {
        await p.evaluate(i => { window.lastTask = window.currentTask = null; window.WordForge.state.places = {}; window.WordForge.playLevel(i) }, index)
        const seen = []
        for (;;) {
          await p.waitForFunction(() => window.currentTask && window.currentTask !== window.lastTask && document.querySelector('.stage')?.children.length, null, { timeout: 20000 })
          const t = await p.evaluate(() => { const t = window.lastTask = window.currentTask; return { type: t.type, word: t.word, back: t.back, everyday: t.everyday, answer: t.signal?.options[0] || t.passage?.a[0], pool: [...document.querySelectorAll('.pool .tile')].map(e => e.textContent), prompt: document.querySelector('.stage .prompt').innerText } })
          const word = t.word?.replace(/[-|]/g, ''), target = (t.word || '').split(/[-|]/), slot = i => p.locator('.slot-box').nth(i)
          seen.push({ ...t, word })
          if (t.type === 'passage') await p.click('text=I read it')
          if (t.answer) await p.locator('.option').getByText(t.answer, { exact: true }).click({ force: true })
          else if (t.type === 'read' || t.type === 'creature') await p.locator('.stage button:has-text("Got it")').click({ force: true })
          else if (t.type === 'memory') {
            assert.match(await p.innerText('.big-word'), new RegExp('^' + target.join('\\s*') + '$'))
            await p.click('text=Hide it and spell')
            assert(!await p.$('.big-word'), 'The word is hidden')
            for (let k = 0; k < slip; k++) {
              await type(word.slice(0, -1) + 'z'); await p.click('text=Check')
              assert.equal((await p.innerText('.spell-line.real')).replace(/\s/g, ''), word)
              assert.equal((await p.innerText('.spell-line.yours .off')).trim(), 'z')
              if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'slip' + k + '.png') })
              await p.click(k ? 'text=Copy it' : 'text=Try again')
              assert.equal(await p.locator('.spell-line.right').count(), k ? 1 : 0, 'The word shows only after two misses')
            }
            await type(word.slice(0, 1) + 'q'); await p.click('[aria-label=Delete]')
            await type(word.slice(1)); await p.click('text=Check')
          } else {
            if (t.type === 'chain') for (let i = 0; i < target.length; i++) if ((await slot(i).innerText()) !== target[i]) await slot(i).click({ force: true })
            for (let i = 0; i < target.length; i++) {
              if ((await slot(i).innerText()) === target[i]) continue
              const k = await p.$$eval('.tile', (els, c) => els.findIndex(e => !e.classList.contains('used') && e.textContent === c), target[i])
              await p.locator('.tile').nth(k).click({ force: true })
            }
          }
          const total = await p.evaluate(() => document.querySelectorAll('.bridge .slot').length)
          await p.waitForFunction(n => document.querySelectorAll('.bridge .slot.filled').length >= n, seen.length, { timeout: 15000 })
          if (seen.length === total) return seen
        }
      }
      // First level after the update: his three words come up, plus two builds and one from memory.
      let seen = await play(1), s = await p.read()
      assert.deepEqual(seen.filter(t => t.back).map(t => t.word).sort(), ['coming', 'everything', 'something'])
      assert(seen.find(t => t.word === 'something').pool.includes('u') && seen.find(t => t.word === 'coming').pool.includes('in'))
      const foods = await p.evaluate(() => { const E = window.Everyday; return E.bank.map(x => x.replace(/[-|]/g, '')).filter(w => !E.plan({ custom: {}, everyday: {} }, '2027-01-01', new Set(E.bank.map(x => x.replace(/[-|]/g, '')).filter(x => x !== w))).build.length) })
      assert(foods.length >= 65 && foods.includes('pizza') && !foods.includes('some'))
      const isFood = t => t.everyday && foods.includes(t.word), extra = seen.filter(t => t.everyday && !isFood(t))
      assert.deepEqual(seen.filter(isFood).map(t => t.type).sort(), ['forge', 'forge', 'read', 'read', 'read'])
      assert.equal(new Set(seen.filter(t => t.everyday).map(t => t.word)).size, 7, 'Only the spelled word repeats')
      assert(seen.filter(t => t.type !== 'chain').every(t => !isFood(t) || !t.back))
      assert.deepEqual(extra.map(t => t.type), ['forge', 'forge', 'memory'])
      assert(extra.slice(0, 2).some(t => t.word === extra[2].word), 'He spells a word he built in this level')
      for (const w of ['something', 'coming', 'everything']) assert.deepEqual(s.review[w], { step: 1, due: plus(3) })
      assert.equal(s.everyday[extra[2].word].m, 1)
      for (const t of seen.filter(isFood)) assert.deepEqual([s.everyday[t.word].r || 0, s.everyday[t.word].b], t.type === 'read' ? [1, 0] : [0, 1])
      assert(!Object.keys(s.adapt.skills).some(k => /homo|four/.test(k)), 'Everyday words are not evidence for a spelling pattern')
      const withWords = seen.length
      // Two misses: he copies it, it counts as needing help, and his spelling is kept for next time.
      await p.evaluate(d => { const st = window.WordForge.state; st.review = {}; st.everyday = { because: { b: 1, m: 0, last: d } }; window.WordForge.save() }, plus(-1))
      seen = await play(1, { slip: 2 }); s = await p.read()
      const mem = seen.find(t => t.type === 'memory' && t.word === 'because')
      assert(mem, 'The word he built yesterday is spelled today')
      assert.equal(mem.word, 'because')
      assert.deepEqual(s.review.because, { step: 0, due: plus(1) })
      assert.deepEqual([s.everyday.because.m, s.everyday.because.as], [0, 'becausz'])
      assert.equal(s.log.filter(e => e.result === 'spelled' && e.word === 'because' && e.heard === 'becausz').length, 2)
      // A review word he has already built comes back to be spelled. Switched off: no extra tasks.
      await p.evaluate(d => { const st = window.WordForge.state; st.review = { something: { step: 1, due: d } }; st.settings.everyday = false; window.WordForge.save() }, today)
      seen = await play(1); s = await p.read()
      assert.deepEqual(seen.filter(t => t.back).map(t => [t.word, t.type]), [['something', 'memory']])
      assert.equal(s.review.something.step, 2)
      assert(!seen.some(t => t.everyday)); assert(withWords - seen.length >= 6, 'Eight more steps: ' + withWords + ' and ' + seen.length)
      // The parent adds, sees and removes words
      await p.evaluate(() => { window.WordForge.state.settings.everyday = true; window.WordForge.showParent() })
      const add = async (w, as) => { await p.fill('#add-word', w); await p.fill('#add-as', as); await p.locator('#everyday').getByText('Add', { exact: true }).click(); return p.innerText('#everyday [role=status]') }
      assert.match(await add('two words', ''), /one word/)
      assert.equal(await add(' Necessary ', 'nesesary'), 'Added “necessary”.')
      assert.match(await add('sasquatch', 'saskwach'), /check the spelling/)
      s = await p.read()
      assert.deepEqual(s.custom.necessary, { as: 'nesesary' }); assert.deepEqual(s.review.necessary, { step: 0, due: plus(-1) })
      assert.match(await p.innerText('#everyday'), /necessary \(nesesary\) · 0\/3/)
      await p.click('[aria-label="Remove sasquatch"]')
      s = await p.read(); assert(!s.custom.sasquatch && !s.review.sasquatch)
      seen = await play(3)
      const own = seen.find(t => t.word === 'necessary')
      assert.equal(own.type, 'forge'); assert(own.pool.includes('s'), 'His spelling is in the wrong blocks')
      // Backups carry it, and damaged copies are refused
      const parse = await p.evaluate(raw => { const ok = x => { try { window.testParse(JSON.stringify(x)); return true } catch { return false } }, s = JSON.parse(raw)
        return [ok(s), ok({ ...s, custom: { 'x<b>': { as: '' } } }), ok({ ...s, custom: { word: {} } }), ok({ ...s, everyday: { some: { b: -1, m: 0, last: '' } } })] }, JSON.stringify(await p.read()))
      assert.deepEqual(parse, [true, false, false, false])
      // Every screen fits, in every chapter theme and size
      for (const [width, height] of [[1194, 834], [834, 1194], [1024, 768], [768, 1024], [390, 844]]) {
        await p.setViewportSize({ width, height })
        const off = await p.evaluate(async () => {
          const out = [], d = new Date(), y = window.WordReview.addDays(window.WordForge.dayKey(), -1)
          for (const [i, w] of [[0, 'everything'], [9, 'something'], [17, 'everywhere'], [25, 'everybody'], [33, 'different'], [44, 'favourite'], [12, 'definitely'], [40, 'restaurant']]) {
            const st = window.WordForge.state
            st.review = {}; st.everyday = {}
            window.testMemory(i, window.Everyday.rawFor(st, w))
            const check = name => { for (const e of document.querySelectorAll('.stage .prompt,.stage .big-word,.stage .key,.stage .btn,.stage .spell-line')) { const r = e.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.top < document.querySelector('.bridge').getBoundingClientRect().bottom || e.scrollWidth > r.width + 3) out.push([name, w, e.className, Math.round(r.right), Math.round(r.bottom)]) } }
            const press = t => [...document.querySelectorAll('.stage button')].find(b => b.textContent.includes(t)).click()
            const type = t => [...t].forEach(c => [...document.querySelectorAll('.key')].find(k => k.textContent === c).click())
            check('look'); press('Hide it'); type(w + 'ing'); check('spell'); press('Check'); check('slip'); press('Try again'); type(w + 'ing'); press('Check'); press('Copy it'); check('copy')
          }
          return out
        })
        assert.deepEqual(off, [], width + 'px')
      }
      await p.done()
      console.log('Everyday words passed (' + withWords + ' tasks in the first level, a harder word in ' + Math.round(early[0] * 100) + '% of levels at first)')
    }

    if (want('screens')) {
      const p = await open(save({}, 23))
      const levels = await p.evaluate(() => window.WordForge.levels.length)
      for (const i of [0, 9, 17, 25, 33, levels - 1]) {
        await p.evaluate(i => { window.WordForge.state.places = {}; window.WordForge.playLevel(i) }, i)
        await p.waitForTimeout(800)
        assert(await p.$('.slots, .big-word, .sentence'), 'No reading screen found for level ' + (i + 1))
      }
      await p.done()
      console.log('Reading screens found in every chapter')
    }
  } finally {
    await browser.close()
    server.close()
  }
})().catch(e => { console.error(e); process.exit(1) })
