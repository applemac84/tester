// Disposable browser. Never contacts the production Firebase project.
const assert = require('node:assert/strict')
const path = require('node:path'), fs = require('node:fs')
const {chromium} = require('playwright-core')
const root = path.resolve(__dirname, '../docs')
;(async()=>{
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
  try {
    const p = await browser.newPage({hasTouch:true, viewport:{width:1194,height:834},serviceWorkers:'block'})
    p.setDefaultTimeout(12000)
    const errors = [], dialogs = []
    p.on('pageerror', e=>errors.push(e.message))
    let accept = true
    p.on('dialog', async d=>{
      dialogs.push(d.message())
      if(d.type()==='confirm' && !accept) await d.dismiss()
      else await d.accept()
    })
    await p.route('**/*',r=>{
      const u=new URL(r.request().url())
      if(u.origin!=='http://localhost')return r.abort()
      const file=path.resolve(root,u.pathname.slice(1)||'index.html')
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort()
      if(u.pathname==='/firebase-config.js')return r.fulfill({contentType:'text/javascript',body:'window.FORGE_FIREBASE={projectId:"demo-word-forge"}'})
      return r.fulfill({path:file})
    })
    await p.addInitScript(()=>{
      window.openForgeFirebase=async()=>({
        user:()=>({uid:'parent',email:'parent@example.com',emailVerified:true}),
        refresh:async()=>{sessionStorage.fresh=+(sessionStorage.fresh||0)+1;if(!sessionStorage.wrong)delete sessionStorage.stale},
        history:async()=>{if(sessionStorage.stale)throw {code:'permission-denied'};return JSON.parse(sessionStorage.historyData||'[]')},
        read:async id=>sessionStorage[id],
        write:async(expected,json,summary,current)=>{
          const rows=JSON.parse(sessionStorage.historyData||'[]')
          if(expected!==(rows[0]?.id||null))throw {code:'changed-head'}
          if(!current())throw {code:'cancelled'}
          const id='snapshot'+rows.length
          sessionStorage[id]=json
          sessionStorage.historyData=JSON.stringify([{id,time:Date.now(),summary},...rows])
          return id
        },
        signOut:async()=>{}
      })
    })
    await p.goto('http://localhost/')
    await p.waitForSelector('.sky-home')
    const parent=()=>p.evaluate(()=>WordForge.showParent())
    const read=()=>p.evaluate(()=>JSON.parse(localStorage['wordforge.v1']))
    const click=name=>p.getByRole('button',{name,exact:true}).click()
    const paste=async text=>{
      await click('Restore backup')
      await p.locator('.restore-box textarea').fill(text)
      await click('Review backup')
    }
    await p.evaluate(()=>{
      const w=WordForge,s=w.state
      Object.assign(s,{bank:416,earned:800,owned:['flag','fence'],actionNext:3,giants:{sky:{hp:340}},action:{grid:{played:3,best:9}}})
      s.chests.gold=4;s.settings.playerName='LocalOnly'
      s.log=[{t:Date.now(),word:'ran',heard:'PrivateSpeech',result:'match'}]
      s.micTest=[{word:'mic',heard:'PrivateTest',mode:'right'}]
      s.completed[w.levels[0].id]=1;s.bossWins[w.levels[0].id]=2
      s.collection['card:'+w.levels[0].id]=1
      s.reads.lake={best:80,runs:[{wpm:80,miss:0,t:Date.now(),sec:41}]}
      w.showParent();w.save()
    })
    const original=await read()
    for(const bad of ['{','null','[]','{}','{"v":2}',JSON.stringify({...original,v:4}),
      JSON.stringify({...original,bank:-2}),JSON.stringify({...original,owned:1}),
      JSON.stringify({...original,reads:{lake:{runs:[null]}}}),JSON.stringify({...original,log:[{}]}),
      JSON.stringify({...original,daily:{quests:[null]}}),JSON.stringify({...original,['__proto__']:{}})]){
      await paste(bad)
      assert.match(dialogs.at(-1),/unchanged/)
      assert.deepEqual(await read(),original)
    }
    const other=JSON.stringify({...original,bank:200})
    accept=false;await paste(other);accept=true
    assert.deepEqual(await read(),original)
    await p.evaluate(()=>{
      const setter=Storage.prototype.setItem
      Storage.prototype.setItem=function(key,value){
        if(key.endsWith('.beforeRestore'))throw new Error('Quota')
        setter.call(this,key,value)
      }
      window.resetStorage=()=>{Storage.prototype.setItem=setter}
    })
    await paste(other)
    assert.match(dialogs.at(-1),/Could not restore/)
    assert.deepEqual(await read(),original)
    await p.evaluate(()=>resetStorage())
    await paste(other)
    assert.equal((await read()).bank,200)
    await click('Undo restore')
    assert.deepEqual(await read(),original)
    console.log('PASS invalid, cancelled, quota failure, valid restore and undo')
    // Verified after signing in: the old pass is refused once, then refreshed without signing out.
    await p.evaluate(()=>{sessionStorage.stale=1;sessionStorage.wrong=1})
    await click('Set up or restore')
    await p.getByText(/cannot access the backups. Check the email shown below/).waitFor()
    await p.getByText('Signed in as parent@example.com').waitFor()
    assert.equal(await p.evaluate(()=>sessionStorage.fresh),'1')
    await p.evaluate(()=>sessionStorage.removeItem('wrong'))
    await click('View cloud copies')
    assert.equal(await p.evaluate(()=>sessionStorage.fresh),'2')
    console.log('PASS refused pass is refreshed once; the wrong account says so')
    await click('Turn on automatic backups')
    await p.getByText(/Last cloud backup/).first().waitFor()
    const first=await p.evaluate(()=>sessionStorage.snapshot0)
    assert.doesNotMatch(first,/LocalOnly|PrivateSpeech|PrivateTest/)
    assert.equal(JSON.parse(first).bank,416)
    await p.evaluate(()=>WordForge.earn(10))
    await p.waitForFunction(()=>sessionStorage.snapshot1)
    assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.snapshot1).bank),426)
    console.log('PASS privacy filter and automatic save')
    await p.context().setOffline(true)
    await p.evaluate(()=>WordForge.earn(7))
    await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
    assert.equal(await p.evaluate(()=>sessionStorage.snapshot2),undefined)
    await p.context().setOffline(false)
    await p.waitForFunction(()=>sessionStorage.snapshot2)
    assert.equal(await p.evaluate(()=>JSON.parse(sessionStorage.snapshot2).bank),433)
    await p.evaluate(()=>{const rows=JSON.parse(sessionStorage.historyData);rows.unshift({...rows[0],id:'newer'});sessionStorage.historyData=JSON.stringify(rows)})
    await click('Back up now')
    await p.getByText(/Another device backed up/).waitFor()
    assert.equal(await p.evaluate(()=>localStorage.getItem('wordforge.cloud.v1')),null)
    // Backups that stop on their own must still say so after the game is reopened.
    await p.reload();await p.waitForSelector('.sky-home')
    assert.equal(await p.locator('.gear-alert').count(),1)
    await parent()
    await p.getByText(/Automatic backups stopped on .*Another device backed up/).waitFor()
    await click('Set up or restore')
    console.log('PASS offline retry and stale-device guard')
    await click('View cloud copies')
    await p.locator('[aria-label="Cloud copy"]').selectOption('3')
    await click('Review and restore')
    assert.equal((await read()).bank,416)
    assert.equal((await read()).settings.playerName,'LocalOnly')
    assert.equal(await p.evaluate(()=>localStorage.getItem('wordforge.cloud.v1')),null)
    await click('Undo restore')
    assert.equal((await read()).bank,433)
    // Turning backups on again clears the warning, and signing out is not a fault.
    await click('View cloud copies')
    await click('Turn on automatic backups')
    await p.getByText(/Last cloud backup/).first().waitFor()
    assert.equal(await p.locator('.cloud-stopped').count(),0)
    await click('Sign out')
    assert.equal(await p.evaluate(()=>ForgeCloud.stopped()),false)
    await p.evaluate(()=>WordForge.showHome())
    assert.equal(await p.locator('.gear-alert').count(),0)
    await parent()
    const result=await p.evaluate(()=>{
      const rows=Array.from({length:45},(_,i)=>({daily:true,time:Date.now()-86400000*i}))
      const {keep,drop}=ForgeCloud.retention(rows);return [keep.length,drop.length]
    })
    assert.deepEqual(result,[32,13])
    assert.deepEqual(errors,[])
    console.log('PASS cloud restore, undo and protected daily history')
  } finally { await browser.close() }
})().catch(e=>{console.error(e.stack.slice(0,850));process.exitCode=1})
