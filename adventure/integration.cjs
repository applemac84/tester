// Run with playwright-core available. A fresh profile first installs the actual
// v42 service worker by default, then updates in-place. No real player data is accessed.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const {execFileSync}=require('node:child_process')
const base=path.resolve(__dirname,'../docs')
const from32=process.argv.includes('--from32')
const from29=process.argv.includes('--from29')
const before=from32?'dadd4b5':from29?'0d7877d':'1ca00ed'
const files=['index.html','game.js','sw.js']
if(!from29&&!from32)files.push('adventure/map.css','adventure/map.js','play/play.js','play/play.css','vault/live.html','fortress/house.html')
const oldFiles=new Map(files.map(f=>[f,execFileSync('git',['show',before+':docs/'+f],{cwd:base})]))
const version=fs.readFileSync(path.join(base,'sw.js'),'utf8').match(/word-forge-v\d+/)[0]
let old=true
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1).split('?')[0]||'index.html'
 if(name==='sw.js')console.log('Serving worker',old?before:version)
 const file=path.resolve(base,name)
 const mime={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png',webp:'image/webp',mp3:'audio/mpeg',webmanifest:'application/manifest+json'}
 if(!file.startsWith(base+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()||(old&&(from32||from29)&&name.startsWith(from32?'play/':'adventure/'))){res.writeHead(404);res.end();return}
 res.setHeader('content-type',mime[path.extname(name).slice(1)]||'application/octet-stream')
 res.setHeader('cache-control','no-store')
 res.end(old&&oldFiles.has(name)?oldFiles.get(name):fs.readFileSync(file))
})
;(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const url='http://127.0.0.1:'+server.address().port+'/'
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:1024,height:768},reducedMotion:'reduce'})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.setDefaultTimeout(9000)
 const tap=sel=>p.locator(sel).first().tap()
 const text=sel=>p.locator(sel).innerText()
 const wait=sel=>p.locator(sel).first().waitFor()
 const read=()=>p.evaluate(()=>JSON.parse(localStorage['wordforge.v1']))
 const write=s=>p.evaluate(save=>localStorage['wordforge.v1']=JSON.stringify(save),s)
 const enter=async()=>{await tap('.sky-link');await wait('.am-play')}
 const shot=async name=>{if(process.env.MAP_SHOTS)await p.screenshot({path:path.join(process.env.MAP_SHOTS,name+'.jpg')})}
 await p.goto(url)
 await wait('.sky-home')
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:60000})
 const saved=await read()
 let ids=await p.evaluate(()=>GAME_DATA.levels.map(l=>l.id))
 assert.equal(ids.length,from29||from32?23:31)
 const wins=ids.slice(0,7)
 Object.assign(saved,{
   bank:637,earned:1430,owned:['flag','fence'],equipped:{roof:'blue'},chests:{wood:8,silver:5,gold:3},opened:13,
   skin:'ice',pet:'owl',aura:'bloom',displayCard:'card:a_e',
   bossWins:Object.fromEntries(wins.map(k=>[k,2])),completed:Object.fromEntries(ids.slice(0,8).map(k=>[k,3])),
   bossBest:{a_e:26},comebacks:{i_e:true},battles:{kn:{hp:42,rounds:2,trained:1,tricky:['kn-ee']}},
   reads:{lake:{best:57,runs:[{wpm:57}]}},dash:{best:33},silly:{best:6},sessionLog:{'2026-09-10':14},
   log:[{word:'kite',result:'parent-yes:read'}],hints:{plane:2},streak:{...saved.streak,count:18,best:34,shield:true},
   recent:{a_e:{words:['c-a-k-e'],chain:null,creatures:[],signals:[]}},extraFutureField:{keep:true}
 })
 saved.daily.quests[0].prog=1
 saved.settings.playerName='Test Player'
 saved.settings.voiceURI='test-voice'
 Object.assign(saved.collection,{'pet:owl':4,'skin:ice':2,'aura:bloom':1,...Object.fromEntries(wins.map(k=>['card:'+k,1]))})
 await write(saved);await p.reload()
 if(!from29){
   await enter();assert.match(await text('.am-play'),/Resume Sir Clank/)
 }else{
   await tap('.sky-link');await wait('.level-card')
   assert.equal(await p.locator('.level-card:not(.locked)').count(),9)
 }
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated')
 assert.deepEqual(await read(),saved)
 await p.waitForTimeout(1100)
 old=false
 await p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const activated=new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error('New worker did not take control')),60000)
     navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timeout);resolve()},{once:true})
   })
   await reg.update()
   await activated
 })
 assert.ok(await p.evaluate(async v=>(await caches.keys()).includes(v),version))
 await p.reload();await enter()
 const active=await p.evaluate(()=>GAME_DATA.levels.map(l=>l.id))
 assert.deepEqual(active.slice(0,ids.length),ids)
 assert.equal(active.length,47)
 assert.equal(new Set(active).size,47)
 ids=active
 assert.match(await text('.am-play'),/Resume Sir Clank/)
 assert.deepEqual(await read(),saved)
 console.log('Installed',before,'→',version,'exact save preserved including paused boss')
 await shot('paused')
 await tap('.am-play');assert.match(await text('.stage'),/42/)
 await p.getByText('Take a Break',{exact:false}).tap()
 await enter();await tap('.am-heading .next')
 assert.match(await text('.am-play'),/Play Twin Peaks/)
 assert.equal(await p.locator('.am-stop:not(.locked)').count(),1)
 await tap('.am > .next')
 assert.match(await text('.am-play'),/Back to Knight Keep/)
 await tap('.am-play');assert.match(await text('.am-play'),/Resume/)
 await tap('.am-chapters');await shot('chapters')
 assert.equal(await p.locator('.am-card').count(),6)
 await p.locator('.am-card').last().tap()
 assert.equal(await p.locator('.am-stop:not(.locked)').count(),0)
 await tap('.am-dash');await wait('.dash-go');await p.getByText('Back',{exact:true}).tap()
 await tap('.am-silly');await wait('.silly-screen');await tap('.silly-top .icon-btn')
 assert.deepEqual(await read(),saved)
 console.log('Unlock boundary, camp, Word Dash and Silly or Sensible preserved')
 await ctx.setOffline(true)
 await p.reload();await enter()
 await tap('.am-play');await wait('#app[data-theme=sky][data-screen=event] .stage')
 assert.match(await text('.stage'),/42/)
 await p.evaluate(async()=>{
   for(const file of ['sky','space','forge','creatures','depths','neon','wilds']){
     const img=new Image();img.src='play/'+file+'.webp';await img.decode()
   }
 })
 await p.getByText('Take a Break',{exact:false}).tap();await enter()
 for(const [w,h] of [[1024,768],[768,1024],[1180,820],[960,810]]){
   await p.setViewportSize({width:w,height:h})
   for(let i=0;i<6;i++){
     await tap('.am-heading .next')
     await p.waitForTimeout(120)
     await p.evaluate(async()=>{
       const image=new Image();image.src=document.querySelector('.am-scene').style.backgroundImage.split('"')[1];await image.decode()
       for(const selector of ['.am-header button','.am-footer button']){
         const rects=[...document.querySelectorAll(selector)].map(b=>b.getBoundingClientRect())
         rects.forEach((r,j)=>{
           if(r.x<0||r.right>innerWidth+1||r.y<0||r.bottom>innerHeight+1||rects.slice(j+1).some(q=>q.left<r.right-1&&q.right>r.left+1&&q.top<r.bottom-1&&q.bottom>r.top+1))throw Error('Overlap '+innerWidth+' '+selector+' '+j)
         })
       }
     })
     if(w===768||w===1024)await shot('view'+w+'-'+i)
   }
 }
 assert.deepEqual(await read(),saved)
 console.log('All maps work offline at four tablet sizes')
 await ctx.setOffline(false)
 const boundary=structuredClone(saved)
 boundary.battles={[ids[14]]:{hp:1,rounds:3,trained:0,tricky:[]}}
 for(const id of ids.slice(0,15))boundary.completed[id]=1
 for(const id of ids.slice(0,14))boundary.bossWins[id]=1
 await write(boundary);await p.reload();await enter()
 assert.match(await text('.am-play'),/Resume Storm King/)
 await tap('.am-play')
 await p.getByText('Fight Again',{exact:false}).tap()
 await wait('.boss-slots')
 await wait('#app[data-theme=space][data-screen=boss]')
 const tiles=await p.locator('.boss-slots .slot-box').count()
 for(let i=0;i<tiles;i++){
   await p.getByText('Hint',{exact:false}).last().tap()
   await tap('.tile.glow:not(.used)')
 }
 await wait('.reward-icon')
 assert.match(await text('.loot-line'),/Star Quest/)
 await p.getByText('Adventure',{exact:true}).tap()
 await p.waitForFunction(()=>document.querySelector('.am-play')?.innerText.includes('Hawk Hill'))
 assert.equal(await p.locator('.am-stop:not(.locked)').count(),1)
 const victory=await read()
 assert.equal(victory.bossWins[ids[14]],1)
 assert.equal(victory.battles[ids[14]],undefined)
 assert.equal(victory.collection['pet:alien'],1)
 assert.equal(victory.collection['pet:owl'],4)
 console.log('Storm King comeback, chapter prize and travel to Hawk Hill passed')
 // Stand on the last old level with an unfinished fight. Resume with one hit
 // remaining and check travel, each new boss, and the final chapter prize.
 await p.setViewportSize({width:1194,height:834})
 const dive=structuredClone(saved)
 for(const id of ids.slice(0,23))dive.completed[id]=3
 for(const id of ids.slice(0,22))dive.bossWins[id]=1
 const prizes=[
   ['Crystal Depths','skin:ocean','pet:jelly','aura:splash'],
   ['Neon Overdrive','skin:circuit','pet:drone','aura:glow'],
   ['The Forgotten Wilds','skin:fossil','pet:trex','aura:lucky']
 ]
 for(let i=22;i<47;i++){
   const chapter=Math.floor((i-23)/8),slot=(i-23)%8
   const theme=['depths','neon','wilds'][chapter]
   const id=ids[i]
   dive.completed[id]=3
   dive.battles={[id]:{hp:1,rounds:3,trained:0,tricky:[]}}
   await write(dive);await p.reload();await enter()
   assert.match(await text('.am-play'),/Resume/)
   if(i>22){
     assert.equal(await p.locator('.am').getAttribute('data-art'),theme)
     assert.equal(await p.locator('.am-stop').count(),8)
     assert.equal(await p.locator('.am-stop.won').count(),slot)
     assert.match(await p.locator('.am-stop[aria-pressed=true] .am-monster').getAttribute('style'),new RegExp(theme+'-bosses'))
   }
   if(slot===1||slot===7)await shot(theme+'-map-'+id)
   await tap('.am-play')
   await p.getByText('Fight Again',{exact:false}).tap()
   await wait('.boss-slots')
   if(i>22)await wait('#app[data-theme='+theme+'][data-screen=boss]')
   if(slot===7)await shot(theme+'-boss')
   const n=await p.locator('.boss-slots .slot-box').count()
   for(let k=0;k<n;k++){
     await p.getByText('Hint',{exact:false}).last().tap()
     await tap('.tile.glow:not(.used)')
   }
   await wait('.reward-icon')
   if(slot===7)assert.ok((await text('.loot-line')).includes(prizes[chapter][0]))
   const after=await read()
   assert.equal(after.bossWins[id],1)
   assert.equal(after.collection['card:'+id],1)
   assert.equal(after.battles[id],undefined)
   for(const [j,prize] of prizes.entries()){
     for(const key of prize.slice(1))assert.equal(after.collection[key],i>=30+8*j?1:undefined)
   }
   assert.equal(after.collection['pet:owl'],4)
   assert.deepEqual(after.owned,saved.owned)
   assert.deepEqual(after.reads,saved.reads)
   Object.assign(dive,after)
   if([22,30,38].includes(i)){
     await p.getByText('Adventure',{exact:true}).tap()
     await p.waitForFunction(index=>document.querySelector('.am-play')?.innerText.includes('Play '+GAME_DATA.levels[index].title),i+1)
     assert.equal(await p.locator('.am-stop:not(.locked)').count(),1)
     const next=['depths','neon','wilds'][chapter+1]
     await shot(next+'-entry')
     await tap('.am-play');await wait('#app[data-theme='+next+'] .slots')
     console.log('Travel to',next,'passed')
   }
 }
 console.log('Triple Tower through Titan Peak, all 24 boss wins, cards and chapter gear passed')
 const all=structuredClone(saved)
 all.battles={}
 ids.forEach(id=>{all.completed[id]=4;all.bossWins[id]=3;all.collection['card:'+id]=2})
 await write(all);await p.reload();await enter()
 assert.match(await text('.am-score'),/47 \/ 47/)
 const expected=structuredClone(all)
 for(const key of ['skin:ice','pet:owl','aura:frost','skin:nova','pet:alien','aura:solar','skin:sunset','pet:wolf','aura:sparks',...prizes.flatMap(p=>p.slice(1))])expected.collection[key] ||= 1
 assert.deepEqual(await read(),expected)
 await p.reload();await enter();assert.deepEqual(await read(),expected)
 console.log('Old victories earn missing gear once without changing existing counts')
 const fresh=await browser.newPage({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 await fresh.goto(url);await fresh.locator('.sky-link').first().tap()
 await fresh.waitForSelector('.am-play')
 assert.equal(await fresh.locator('.am-stop:not(.locked)').count(),1)
 await fresh.locator('.am-mode').tap()
 assert.equal(await fresh.evaluate(()=>WordForge.state.settings.mode),'solo')
 await fresh.locator('.am-play').tap()
 await fresh.waitForSelector('.slots')
 await fresh.locator('.topbar button').first().tap()
 await fresh.route('**/rail-map.webp',route=>route.abort())
 await fresh.reload();await fresh.locator('.sky-link').first().tap()
 await fresh.waitForSelector('.level-card')
 console.log('New save, solo mode, level start, and missing-art fallback passed')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1}).finally(()=>server.close())
