// Isolated Edge profile. Expose activity transitions only in the localhost test response.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const docs=path.resolve(__dirname,'../docs'),live=process.argv.includes('--published')
const server=http.createServer((req,res)=>{
 const relative=req.url.split('?')[0].slice(1)||'index.html'
 const f=path.resolve(docs,relative)
 if(!f.startsWith(docs+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader('content-type',({js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',mp3:'audio/mpeg',woff2:'font/woff2'})[path.extname(f).slice(1)]||'application/octet-stream')
 let bytes=fs.readFileSync(f)
 if(relative==='game.js'){
  bytes=bytes.toString().replace('\n  initLoot();','\n  window.checkGame={state,showHome,finishLevel,narrate,track,say,playLevel,showCamp,bossFight}; initLoot();')
   .replace('s.start(start);','window.clips.push({id,start:performance.now()});const clip=window.clips.at(-1);s.addEventListener("ended",()=>clip.end=performance.now());s.start(start);')
 }
 res.end(bytes)
})
;(async()=>{
 if(!live)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url=live?'https://applemac84.github.io/tester/':'http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const context=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:1024,height:768},serviceWorkers:live?'block':'allow'})
 const p=await context.newPage(),errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,350))})
 p.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('GPU stall'))console.log(m.text().slice(0,120))})
 await p.addInitScript(()=>{
  if(top!==window)return
  window.clips=[]
  if(!localStorage['wordforge.v1'])localStorage['wordforge.v1']=JSON.stringify({v:2,bank:840,pet:'fox',completed:{a_e:1},lootIntro:true,opened:8,collection:{'skin:classic':1,'pet:fox':3},chests:{wood:2,silver:1,gold:0}})
 })
 await p.goto(url)
 const tap=s=>p.locator(s).first().tap()
 const shot=async name=>{if(process.env.LOBBY_PATH){await p.waitForTimeout(500);await p.screenshot({path:path.join(process.env.LOBBY_PATH,name+'.png')})}}
 const read=()=>p.evaluate(()=>JSON.parse(localStorage['wordforge.v1']))
 await p.waitForSelector('.sky-home')
 await p.waitForFunction(()=>document.querySelector('.sky-logo').naturalWidth>100)
 const before=await read()
 await shot('Landscape')
 assert.equal(await p.locator('.sky-stage canvas').count(),1)
 await p.setViewportSize({width:768,height:1024});await shot('Portrait')
 await tap('.sky-link');await p.waitForSelector('.am-stop')
 await tap('[aria-label="Home"]')
 await p.setViewportSize({width:1024,height:768})
 await tap('.scroll');await p.waitForSelector('.quest-screen')
 assert.deepEqual(await read(),before)
 await p.reload();await tap('.sky-play');await p.waitForSelector('.topbar')
 await tap('[aria-label="Home"]')
 console.log('Lobby, Play, Adventure, Quests, portrait and save passed')
 if(!live){
  await p.evaluate(()=>{
   const {state,finishLevel}=window.checkGame
   state.daily.quests=[{ev:'level',text:'test',goal:1,prog:0}];state.weekly.quests=[]
   state.streak.last=null;window.clips=[]
   finishLevel(0,5)
  })
  await p.waitForFunction(()=>window.clips.length>=3 && window.clips[2].end)
  const clips=await p.evaluate(()=>window.clips)
  assert.match(clips[0].id,/quest_complete/);assert.match(clips[1].id,/level_complete/);assert.match(clips[2].id,/boss/)
  function checkGaps(sequence){
   for(let i=1;i<sequence.length;i++){
    const gap=sequence[i].start-sequence[i-1].end
    console.log(sequence[i-1].id,'to',sequence[i].id,Math.round(gap),'ms')
    assert(gap>=730&&gap<1400)
   }
  }
  checkGaps(clips)
  await p.reload();await tap('.sky-link')
  await p.evaluate(()=>{
   const {state,track,narrate}=window.checkGame
   state.daily.quests=[{ev:'bossWin',text:'win',goal:1,prog:0}];state.weekly.quests=[]
   window.clips=[]
   track('bossWin')
   narrate('announce.boss_defeated')
   narrate('announce.comeback')
  })
  await p.waitForFunction(()=>window.clips.length===3 && window.clips[2].end)
  const victory=await p.evaluate(()=>window.clips)
  assert.match(victory[1].id,/boss_defeated/)
  assert.match(victory[2].id,/comeback/)
  assert.match(victory[0].id,/quest_complete/)
  checkGaps(victory)
  console.log('Quest, boss defeat and comeback separated')
  await p.reload();await tap('.sky-link')
  await p.evaluate(()=>{window.clips=[];window.checkGame.finishLevel(0,1)})
  await p.waitForFunction(()=>window.clips.length>0)
  await tap('.boss-go');await p.waitForTimeout(4100)
  const fight=await p.evaluate(()=>window.clips)
  assert(!fight.slice(1).some(c=>/boss|announce/.test(c.id)))
  assert(fight[0].end)
  await tap('.boss-head button')
  await p.evaluate(async()=>{await navigator.serviceWorker.ready;return true})
  await context.setOffline(true);await p.reload();await p.waitForSelector('.sky-stage canvas')
  await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
  await p.reload();await p.waitForSelector('.sky-stage .hero-bot')
  // Today's path done, so PLAY goes to the next level (addons/integration.cjs covers the path)
  await p.evaluate(()=>{WordForge.state.path={day:WordForge.dayKey(),level:true,story:true,game:true,chest:true};WordForge.showHome()})
  await tap('.sky-play');await p.waitForSelector('.stage')
  console.log('Fight cancels intro, offline and fallback passed')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1}).finally(()=>server.close())
