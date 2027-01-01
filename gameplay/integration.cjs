// Exercise the real task renderers in a disposable profile. No player data needed.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const base=path.resolve(__dirname,'../docs')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},serviceWorkers:'block',reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(10000)
 await p.route('**/*',route=>{
   const name=new URL(route.request().url()).pathname.slice(1)||'index.html'
   const file=path.resolve(base,name)
   if(!file.startsWith(base+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return route.abort()
   if(name!=='game.js')return route.fulfill({path:file})
   const body=fs.readFileSync(file,'utf8')
     .replace('\n  initLoot();','\n  window.probe={taskForge,taskChain,taskRead,taskCreature,taskSignal,bossFight,chunksOf};initLoot();')
     .replace('stage.dataset.kind = t.type;', 'window.currentTask=t; stage.dataset.kind = t.type;')
   return route.fulfill({contentType:'text/javascript',body})
 })
 const shot=async name=>{if(process.env.PLAY_SHOTS)await p.screenshot({path:path.join(process.env.PLAY_SHOTS,name+'.jpg')})}
 await p.goto('http://localhost/')
 await p.waitForSelector('.sky-home')
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.evaluate(()=>GAME_DATA.levels.length),47)
 // This walk-through plays the reading tasks in order; addons/integration.cjs covers the mid-level action break.
 await p.evaluate(()=>{WordForge.state.settings.actionBreaks=false})
 for(let index=0;index<47;index++){
   const theme=index<8?'sky':index<15?'space':index<23?'forge':index<31?'depths':index<39?'neon':'wilds'
   await p.evaluate(i=>{
     if(i===8)Object.assign(WordForge.state,{skin:'ice',pet:'owl',aura:'frost',bank:4273})
     WordForge.playLevel(i)
   },index)
   assert.equal(await p.locator('#app').getAttribute('data-theme'),theme)
   assert.equal(await p.locator('.destination .am-monster').count(),1)
   if(index===8)await p.waitForSelector('.bridge .equipped .pet')
   if([0,8,22,30,38,46].includes(index))await shot('game-'+theme)
 }
 await p.locator('.topbar button').first().tap()
 assert.equal(await p.locator('#app[data-theme]').count(),0)
 await p.locator('.sky-link').first().tap()
 await p.locator('.am-play').tap()
 const total=await p.locator('.slot').count()
 assert.ok(total>=10)
 const kinds=new Set()
 for(let i=0;i<total;i++){
   const stage=p.locator('.stage')
   assert.equal(await p.locator('.bridge .filled').count(),i)
   assert.equal(await p.locator('.trail-count').textContent(),i+' / '+total)
   assert.equal(await p.locator('.bridge').getAttribute('aria-valuenow'),String(i))
   const start=await stage.locator('button').first().elementHandle()
   const t=await p.evaluate(()=>window.playedTask=currentTask)
   kinds.add(t.type)
   if(t.type==='chain'||t.type==='forge'){
     const chunks=await p.evaluate(()=>probe.chunksOf(currentTask.word))
     for(const [j,chunk] of chunks.entries()){
       const slot=p.locator('.slot-box').nth(j)
       if(await slot.textContent()===chunk)continue
       if(await slot.textContent())await slot.tap()
       const tile=(await p.locator('.tile:not(.used)').allTextContents()).indexOf(chunk)
       assert.ok(tile>=0)
       await p.locator('.tile:not(.used)').nth(tile).tap()
     }
   }else if(t.type==='signal')await stage.getByRole('button',{name:t.signal.options[0],exact:true}).tap()
   else if(t.type==='memory'){
     await stage.getByText('Hide it and spell').tap()
     for(const c of t.word.replace(/[-|]/g,''))await stage.getByRole('button',{name:c,exact:true}).tap()
     await stage.getByText('Check').tap()
   }
   else if(t.type==='story'){
     // Both reads of the level's own story (levelstory.js)
     await stage.getByText('Start reading').tap()
     await p.evaluate(()=>{const now=Date.now,t=now();Date.now=()=>t+40000;window.backToNow=()=>{Date.now=now}})
     await p.waitForTimeout(700);await stage.getByText('Done!').tap();await p.evaluate(()=>backToNow())
     await stage.getByText('Next').tap()
     if(t.part===1)await stage.getByRole('button',{name:await p.evaluate(()=>MINI_STORIES[currentTask.level.id].a[0]),exact:true}).tap()
     else await stage.getByText('Next').tap()
   }
   else await stage.locator('.good-btn').tap()
   await start.waitForElementState('hidden')
   // Spelling from memory swaps its own buttons, so wait for the task itself to finish
   if(['memory','story'].includes(t.type)&&i<total-1)await p.waitForFunction(()=>currentTask!==playedTask)
 }
 await p.waitForSelector('.boss-go')
 assert.equal(kinds.size,7)
 assert.equal(await p.evaluate(()=>WordForge.state.completed[GAME_DATA.levels[0].id]),1)
 await p.locator('.boss-go').tap()
 await p.waitForSelector('.boss-slots')
 await shot('game-boss')
 await p.locator('.boss-head button').tap()
 console.log('47 chapter assignments, equipment, full level with all six activities and boss entry passed')
 await p.evaluate(()=>WordForge.playLevel(0))
 for(const [width,height] of [[1024,768],[768,1024],[1180,740]]){
   await p.setViewportSize({width,height})
   const result=await p.evaluate(()=>{
     const stage=document.querySelector('.stage'),errors=[]
     let count=0
     const run=(kind,t)=>{
       stage.replaceChildren();stage.dataset.kind=kind
       probe['task'+kind[0].toUpperCase()+kind.slice(1)](stage,t,()=>{})
       ChapterPlay.styleTask(stage)
       if(t.level.id==='homo' && (kind==='forge'||kind==='chain')){
         if(!stage.querySelector('.prompt').textContent.includes('___'))throw Error('Missing meaning for '+t.word)
       }
       stage.querySelector('.big-word')?.classList.add('split')
       if(kind==='forge')probe.chunksOf(t.word).forEach((text,i)=>{
         const slot=stage.querySelector('.slots').children[i]
         slot.textContent=text;slot.classList.add('full')
       })
       for(const el of stage.querySelectorAll('.tile,.slot-box,.big-word,.option,.sentence,.row,.prompt')){
         const r=el.getBoundingClientRect()
         if(r.x<0||r.right>innerWidth+1||r.bottom>innerHeight+1||el.scrollWidth>r.width+3)
           errors.push([kind,t.word||t.signal?.text,el.className,el.innerText,Math.ceil(r.width),el.scrollWidth,Math.ceil(r.bottom)])
       }
       count++
     }
     GAME_DATA.levels.forEach((level,index)=>{
       ChapterPlay.theme(document.querySelector('#app'),index,'level')
       for(const word of level.forge){run('forge',{word,level});run('read',{word,level})}
       for(const signal of level.signals)run('signal',{signal,level})
       for(const word of level.creatures)run('creature',{word,level,seed:4})
       for(const chain of level.chains||[level.chain||[]])chain.slice(1).forEach((word,i)=>run('chain',{word,level,from:chain[i]}))
     })
     // Everyday words and foods, in each chapter's theme
     for(const index of [0,8,15,23,31,39]){
       ChapterPlay.theme(document.querySelector('#app'),index,'level')
       for(const word of Everyday.bank){run('forge',{word,level:GAME_DATA.levels[index],everyday:true});run('read',{word,level:GAME_DATA.levels[index],everyday:true})}
     }
     return {count,n:errors.length,errors:errors.slice(0,7)}
   })
   console.log(width,result)
   assert.equal(result.n,0)
 }
 await p.route('**/play/play.js',r=>r.abort())
 await p.reload()
 // Today's path done, so PLAY goes to the next level
 await p.evaluate(()=>{WordForge.state.path={day:WordForge.dayKey(),level:true,story:true,game:true,chest:true};WordForge.showHome()})
 await p.locator('.sky-play').tap()
 await p.waitForSelector('.slots')
 assert.equal(await p.locator('#app[data-theme]').count(),0)
 assert.deepEqual(errors,[])
 console.log('Missing theme script fallback passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
