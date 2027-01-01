// Upgrade the actual v37 shell and an isolated local save. No live account access.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {execFileSync}=require('node:child_process')
const base=path.resolve(__dirname,'../docs')
const before=new Map(['index.html','sw.js','game.js','reads.js'].map(file=>[file,
  execFileSync('git',['show','0f7cfb8:docs/'+file],{cwd:base})]))
let old=true
const server=http.createServer((req,res)=>{
  const name=req.url.slice(1).split('?')[0]||'index.html'
  const file=path.resolve(base,name)
  if(!file.startsWith(base+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()||old&&name.startsWith('reading/')){
    res.writeHead(404);return res.end()
  }
  const types={js:'text/javascript',css:'text/css',html:'text/html',mp3:'audio/mpeg',woff2:'font/woff2',webp:'image/webp'}
  res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream')
  res.setHeader('Cache-Control','no-store')
  res.end(old&&before.has(name)?before.get(name):fs.readFileSync(file))
})
;(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
  try{
    const url='http://127.0.0.1:'+server.address().port+'/'
    const ctx=await browser.newContext({viewport:{width:1024,height:768},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    const p=await ctx.newPage(),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const read=()=>p.evaluate(()=>JSON.parse(localStorage['wordforge.v1']))
    const write=s=>p.evaluate(s=>localStorage['wordforge.v1']=JSON.stringify(s),s)
    const tap=sel=>p.locator(sel).first().tap()
    const enter=()=>p.locator('.sky-link').filter({hasText:/Speed Reads|Stories/}).tap()
    const wait=sel=>p.locator(sel).first().waitFor()
    const shot=async name=>{if(process.env.READ_SHOTS)await p.screenshot({path:path.join(process.env.READ_SHOTS,name+'.jpg'),quality:93})}
    await p.goto(url);await wait('.sky-home')
    const saved=await read(), now=Date.now()
    Object.assign(saved,{bank:512,earned:1210,owned:['fence','flag'],pet:'owl',skin:'ice',aura:'bloom',
      collection:{...saved.collection,'pet:owl':2,'skin:ice':1,'aura:bloom':1},chests:{wood:4,silver:6,gold:9},
      reads:{lake:{best:45,runs:[{t:now-86400000,wpm:45,miss:4,sec:57},{t:now-172800000,wpm:39,miss:5,sec:65}]}},
      battles:{kn:{hp:42,rounds:2,tricky:['kn-ee'],trained:1}},sessionLog:{'2026-10-12':15},customField:{kept:1},
      // Questions already answered: addons/integration.cjs covers them
      quiz:{lake:{right:3,of:3,t:now}}})
    saved.settings.sessionMinutes=0
    await write(saved);await p.reload();await enter()
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
    assert.equal(await p.locator('.story-card').count(),24)
    assert.deepEqual(await read(),saved)
    old=false
    await p.evaluate(async()=>{
      const sw=await navigator.serviceWorker.ready
      const activated=new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('No controller change')),60000)
        navigator.serviceWorker.addEventListener('controllerchange',()=>{
          clearTimeout(timeout);resolve()
        },{once:true})
      })
      await sw.update()
      await activated
    })
    await ctx.setOffline(true);await p.reload();await enter()
    assert.equal(await p.locator('.sr-shelf').count(),1)
    assert.deepEqual(await read(),saved)
    await p.evaluate(async()=>{
      for(const art of ['sky','race','dragon','books0','books1','books2','books3','books4','books5','books6']){
        const img=new Image();img.src='reading/'+art+'.webp';await img.decode()
      }
    })
    assert.equal(await p.locator('.story-card:not(.locked)').count(),1)
    await tap('[data-story=rain]');assert.match(await p.locator('.sr-hint').innerText(),/2 story stars/)
    await tap('.sr-feature .sr-primary');await wait('main.am')
    await p.getByRole('button',{name:'Home',exact:true}).tap()
    await enter()
    await tap('[data-story=lake]');await tap('.read-actions .btn:not(.secondary)')
    await tap('.read-actions button');await tap('.read-screen button')
    await wait('[data-page=retry]');assert.deepEqual(await read(),saved)
    console.log('Exact v37 save, six offline images, old story access and too-fast guard passed')
    await tap('.read-actions .btn:not(.secondary)')
    const layout=()=>p.evaluate(()=>{
      const r=document.querySelector('.rw').getBoundingClientRect()
      return [r.top,r.left,r.height]
    })
    const pre=await layout()
    await p.evaluate(()=>{
      const now=Date.now
      window.testStart=now()
      Date.now=()=>window.testStart
      document.querySelector('.read-actions .btn:not(.secondary)').click()
      Date.now=now
    })
    await wait('.ghost-track')
    await p.waitForTimeout(1150)
    assert.deepEqual(await layout(),pre)
    assert.equal(await p.locator('.speaking').count(),0)
    assert.ok(await p.evaluate(()=>WordForge.state.session.secs>0))
    // Advance the test clock to exactly 60s and record one missed word.
    await p.evaluate(()=>{
      const now=Date.now
      Date.now=()=>window.testStart+60000
      document.querySelector('.read-actions button').click()
      Date.now=now
    })
    await tap('.rw.tap');await tap('.read-screen button')
    await wait('.big-score')
    const after=await read()
    assert.equal(after.reads.lake.best,46)
    assert.equal(after.reads.lake.runs[0].miss,1)
    assert.equal(after.reads.lake.readCount,3)
    assert.equal(after.reads.lake.accurateBest,true)
    assert.equal(after.bank,538) // a third read pays 20, and a Silver Chest
    assert.equal(after.chests.wood,5)
    for(const field of ['owned','collection','battles','customField','pet','skin','aura'])assert.deepEqual(after[field],saved[field])
    assert.equal(await p.locator('.sr-result .sr-star:not(.empty)').count(),3)
    assert.equal(await p.locator('.reads-panel .wf-chart').count(),1)
    await tap('.sr-actions .secondary')
    assert.equal(await p.locator('.story-card:not(.locked)').count(),2)
    await tap('.sr-progress');await wait('.sr-dialog .wf-chart');await tap('.sr-dialog .sr-primary')
    console.log('Still text, session time, marking, WPM, chart, normal chest/blocks and 3-star early unlock passed')
    const all=structuredClone(saved)
    all.settings.unlockAll=true
    const ids=await p.evaluate(()=>GAME_DATA.stories.map(s=>s.id))
    ids.forEach((id,i)=>{
      all.reads[id]={best:58,runs:[{t:now-i,wpm:58,sec:65,miss:0},{t:now-86400000,wpm:51,sec:70,miss:2},{t:now-172800000,wpm:47,sec:72,miss:3}]}
    })
    await write(all);await p.reload();await enter();await tap('.sr-progress')
    assert.equal(await p.locator('.sr-awards .earned').count(),7)
    assert.match(await p.locator('.sr-dialog h2').innerText(),/168 \/ 168/)
    await tap('.sr-dialog .sr-primary')
    for(const [width,height] of [[1024,768],[768,1024],[1180,740],[820,1180],[1024,680]]){
      await p.setViewportSize({width,height})
      for(let i=0;i<7;i++){
        await p.locator('.sr-tab').nth(i).tap()
        assert.equal(await p.locator('.story-card').count(),8)
        await p.evaluate(()=>{
          const box=sel=>document.querySelector(sel).getBoundingClientRect()
          const hero=box('.sr-box')
          if(hero.top<box('.sr-tabs').bottom||hero.bottom>box('.sr-shelf').top)throw Error('Feature overlap '+innerWidth)
          if([...document.querySelectorAll('button')].some(b=>{
            const r=b.getBoundingClientRect();return r.top<0||r.left<0||r.bottom>innerHeight+1||r.right>innerWidth+1
          }))throw Error('Button overflow '+innerWidth)
        })
        if(width===1024&&height===768)await shot('world'+i)
      }
    }
    assert.deepEqual(await read(),all)
    assert.deepEqual(errors,[])
    console.log('All 168 stars, seven trophies, five tablet layouts, save unchanged')
    const fallback=await browser.newPage({serviceWorkers:'block'})
    await fallback.route('**/reading/worlds.js',r=>r.abort())
    await fallback.goto(url);await fallback.locator('.sky-link').nth(1).click()
    assert.equal(await fallback.locator('.story-card').count(),56)
    console.log('Classic fallback passed')
  }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1}).finally(()=>server.close())
