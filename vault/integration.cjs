// Run with playwright-core available and a local Chromium browser.
// Each test uses a fresh browser context. No existing device saves are loaded.
const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const doc=path.resolve(__dirname,'../docs')
const remote=process.argv.includes('--published')
let upgrading=!remote&&process.argv.includes('--upgrade')
const previous=new Map()
if(upgrading)for(const file of ['game.js','style.css','sw.js','index.html','vault/live.html']){
 previous.set(path.resolve(doc,file),require('node:child_process').execFileSync('git',['show','5be65b3:docs/'+file]))
}
const server=http.createServer((req,res)=>{
 const file=path.resolve(doc,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]))
 if(!file.startsWith(doc+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
  res.writeHead(404);res.end();return
 }
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg'})[file.split('.').pop()]||'application/octet-stream')
 if(upgrading&&previous.has(file)){res.end(previous.get(file));return}
 fs.createReadStream(file).pipe(res)
})
const mainKey='wordforge.v1',demoKey='word-forge.sky-jungle.demo.1'
const original={v:2,bank:411,earned:1471,owned:['walls','walls_wood','p_fox'],equipped:{walls:'walls_wood'},
 completed:{a_e:3},bossWins:{a_e:2,i_e:3},streak:{count:7,best:8,last:'2026-02-01'},log:[{word:'map'}],reads:{one:{best:76}},
 collection:{'skin:classic':1,'skin:ice':3,'skin:lava':4,'pet:fox':3,'pet:panda':2,'card:a_e':4,'card:i_e':1,'shiny:a_e':5},
 chests:{wood:8,silver:3,gold:6},opened:29,skin:'ice',pet:'fox',lootIntro:true,nextLegend:true,futureKey:'keep'}
;(async()=>{
 if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url=remote?'https://applemac84.github.io/tester/':'http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,serviceWorkers:remote?'block':'allow'})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>{console.error(e.message.slice(0,200));errors.push(e.message)})
 await p.addInitScript(({mainKey,demoKey,original})=>{
  if(window!==top)return
  if(!localStorage.getItem(mainKey)){
   localStorage.setItem(mainKey,JSON.stringify(original))
   localStorage.setItem(demoKey,'{"bank":99999}')
  }
 },{mainKey,demoKey,original})
 const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),mainKey)
 const tap=text=>p.getByRole('button',{name:text}).first().tap()
 const v=p.frameLocator('iframe'),click=sel=>v.locator(sel).tap()
 // With slow software graphics the reel can finish before Skip is tapped
 const skip=async()=>{
  for(let i=0;i<12;i++){
   if(await v.locator('#take').isVisible())return
   if(await v.locator('#skip').isVisible()&&await v.locator('#skip').tap({timeout:15000}).then(()=>true,()=>false))return
   await p.waitForTimeout(500)
  }
  throw Error('The reel neither finished nor offered Skip')
 }
 const vault=async()=>{await tap(/^Loot/);await v.locator('.chest').first().waitFor()}
 const unlock=async i=>{await click('[data-box="'+i+'"]');for(let j=0;j<2;j++){await p.waitForTimeout(220);await click('#target')}}
 await p.goto(url)
 // Seed today's inactive reading timer so its first tick cannot change the baseline.
 if(!upgrading)await p.evaluate(()=>{
  WordForge.state.session={day:WordForge.dayKey(),secs:0,awarded:false}
  WordForge.save()
 })
 const before=await read()
 if(upgrading){
  await tap(/Start/);await vault();await click('#back');await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  upgrading=false
  await p.reload()
  await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
  await p.waitForFunction(async version=>(await caches.keys()).includes(version)&&!(await caches.keys()).includes('word-forge-v24'),fs.readFileSync(path.join(doc,'sw.js'),'utf8').match(/word-forge-v\d+/)[0],{timeout:90000})
  await p.reload()
  assert.deepEqual(await read(),before)
  console.log('v24 save retained')
 }
 await vault()
 assert.deepEqual(await read(),before)
 assert.deepEqual(before.collection,original.collection)
 assert.deepEqual(before.chests,original.chests)
 assert.equal(await v.locator('#refill,#reset').count(),0)
 assert.deepEqual(await v.locator('.chest').allTextContents(),['Wood ×8','Silver ×3','Gold ×6'])
 await click('[data-box="1"]');await click('#skip')
 assert.deepEqual(await read(),before)
 for(const [tab,id] of [[1,'skin:lava'],[2,'pet:panda'],[3,'shiny:a_e']]){
  await click('[data-tab="'+tab+'"]');await click('[data-item="'+id+'"]');await click(tab===3?'#turn':'#equip')
 }
 const equipped={...before,skin:'lava',pet:'panda'}
 assert.deepEqual(await read(),equipped)
 console.log('cancel, skins, pets and shiny cards passed')
 await click('[data-tab="0"]');await unlock(2)
 await v.locator('#reel').waitFor()
 assert.equal(await v.locator('#strip div').nth(20).getAttribute('data-prize'),'pet:dragon')
 if(process.env.VAULT_SHOT)await p.screenshot({path:process.env.VAULT_SHOT})
 await v.locator('#equip').waitFor()
 assert.equal(await v.locator('#name').innerText(),'Dragon')
 const post=await read(),amount=post.bank-before.bank
 assert(amount>=20&&amount<=40)
 assert.deepEqual(post,{...equipped,nextLegend:false,opened:30,bank:411+amount,earned:1471+amount,chests:{wood:8,silver:3,gold:5},collection:{...original.collection,'pet:dragon':1}})
 console.log('reel matches saved prize and only one gold chest spent')
 await click('#done')
 await p.evaluate(()=>{window.put=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}})
 await unlock(0);await v.locator('.chest').first().waitFor()
 assert.deepEqual(await read(),post)
 await p.evaluate(key=>{Storage.prototype.setItem=window.put;const s=JSON.parse(localStorage[key]);s.bank++;localStorage.setItem(key,JSON.stringify(s))},mainKey)
 await unlock(1);await v.locator('.chest').first().waitFor()
 post.bank++;assert.deepEqual(await read(),post)
 console.log('failed write and stale tab preserved inventory')
 await click('#back');await tap(/Quests/);await p.locator('.gift button').tap({force:true})
 await v.locator('#target').waitFor();await skip()
 assert.deepEqual(await read(),{...post,chests:{...post.chests,wood:9},daily:{...post.daily,gift:true}})
 await click('#back');await p.waitForSelector('.quest-screen')
 assert.equal(await p.evaluate(k=>localStorage[k],demoKey),'{"bank":99999}')
 const shot=async name=>{if(process.env.VAULT_SHOT){await p.waitForTimeout(650);await p.screenshot({path:path.join(path.dirname(process.env.VAULT_SHOT),name+'.png')})}}
 await p.reload();await vault()
 const old=await read()
 const tab=i=>click('[data-tab="'+i+'"]'),select=id=>click('[data-item="'+id+'"]')
 await tab(2);await select('pet:evo_fox');await click('#claim');await click('#equip')
 assert.equal((await read()).pet,'evo_fox')
 assert.equal((await read()).collection['pet:fox'],3)
 await tab(3);await select('mythic:a_e');await click('#claim');await shot('Mythic');await click('#equip')
 await tab(4);await select('aura:glow');await click('#claim');await click('#equip')
 await tab(5);await shot('Sets');await select('skin:bolt')
 await click('#claim');assert.equal((await read()).starsUsed,0)
 await click('#claim');await click('#equip')
 const claimed=await read()
 assert.equal(claimed.starsUsed,1);assert.equal(claimed.skin,'bolt');assert.equal(claimed.displayCard,'mythic:a_e');assert.equal(claimed.aura,'glow')
 assert.deepEqual(claimed.chests,old.chests);assert.equal(claimed.bank,old.bank)
 await click('#back');await tap(/My House/);await p.waitForTimeout(1800);await shot('FortressLoot')
 assert.equal(await p.locator('iframe[title="My House"]').count(),1)
 assert.deepEqual(await read(),claimed)
 console.log('evolution, Mythic, aura, targeted forge and Fortress passed')
 if(!remote){
  await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
  await ctx.setOffline(true);await p.reload();await vault()
  const response=await p.evaluate(()=>{
   const api=document.querySelector('iframe').wordForgeVault
   const checks=[api.claim('aura:set_bolt',0),api.claim('pet:evo_fox',0),api.claim('skin:comet',0)]
   for(const id of ['skin:comet','pet:falcon','pet:lion','pet:rhino'])checks.push(api.claim(id,1))
   checks.push(api.claim('aura:set_bolt',0),api.claim('aura:set_bolt',0),api.claim('pet:drone',1),api.claim('mythic:i_e',0))
   return checks
  })
  assert.deepEqual(response,[false,false,false,true,true,true,true,true,false,false,true])
  console.log('set completion, 3 wins, wrong price, repeat and insufficient stars passed')
  await p.reload();await vault()
  const ids=await v.locator('body').evaluate(body=>{
   const ids=[]
   for(const i of [1,2,3,4]){
    body.querySelector('[data-tab="'+i+'"]').click()
    ids.push(...Array.from(body.querySelectorAll('[data-item]'),el=>el.dataset.item))
   }
   return ids
  })
  assert.equal(new Set(ids).size,272)
  for(const id of await p.evaluate(()=>GAME_DATA.levels.map(l=>l.id))){
   for(const edition of ['card','shiny','mythic'])assert.ok(ids.includes(edition+':'+id))
  }
  await p.evaluate(({ids,mainKey})=>{
   const s=JSON.parse(localStorage[mainKey])
   s.collection=Object.fromEntries(ids.map(id=>[id,4]))
   s.chests.wood=0
   localStorage.setItem(mainKey,JSON.stringify(s))
  },{ids,mainKey})
  await p.reload();await vault()
  const full=await read()
  await tab(3)
  assert.equal(await v.locator('.portrait-card').count(),72)
  for(const art of ['depths','neon','wilds']){
   assert.equal(await v.locator('.portrait-card i[style*="'+art+'-bosses"]').count(),24)
  }
  await select('mythic:four')
  assert.equal(await v.locator('#name').innerText(),'Mythic Colossus')
  await shot('Crystal-Mythic')
  await select('mythic:homo')
  assert.equal(await v.locator('#name').innerText(),'Mythic Mirrorbot')
  await shot('Neon-Mythic')
  await select('mythic:five')
  assert.equal(await v.locator('#name').innerText(),'Mythic Hippopotamonster')
  await shot('Wilds-Mythic')
  await click('#equip')
  full.displayCard='mythic:five'
  assert.deepEqual(await read(),full)
  // Pinning in the gallery keeps the card selected. Return to chests before exiting.
  await tab(0);await click('#back');await tap(/My House/)
  await p.frameLocator('.fortress-view').locator('#bank').waitFor()
  await p.waitForFunction(()=>document.querySelector('.fortress-view').contentWindow.performance
    .getEntriesByType('resource').some(r=>r.name.endsWith('/wilds-bosses.webp')))
  await shot('Wilds-House')
  assert.deepEqual(await read(),full)
  await p.reload();await vault()
  await tab(0)
  await click('[data-box="0"]');await click('#return')
  assert.deepEqual(await read(),full)
  for(const i of [1,2,3,4]){
   await click('[data-tab="'+i+'"]')
   await v.locator('body').evaluate(body=>{
    for(const el of [...body.querySelectorAll('[data-item]')]){
     body.querySelector('[data-item="'+el.dataset.item+'"]').click()
     if(body.querySelector('#name').textContent.trim()==='')throw Error(el.dataset.item)
    }
   })
  }
  assert.deepEqual(await read(),full)
  await click('[data-tab="0"]');await unlock(1);await skip()
  const duplicate=await read()
  assert.equal(duplicate.chests.silver,2)
  assert.equal(Object.values(duplicate.collection).filter(n=>n===5).length,1)
  assert.equal(duplicate.bank-full.bank,duplicate.earned-full.earned)
  assert.match(await v.locator('#detail').innerText(),/Duplicate/)
  console.log('all 272 items, empty chest and duplicate bonus passed')
  await click('#done');await click('#back')
  await p.addInitScript(()=>{if(window!==top)HTMLCanvasElement.prototype.getContext=()=>null})
  await tap(/^Loot/);await p.waitForSelector('.loot-screen')
  assert.deepEqual(await read(),duplicate)
  console.log('offline and simple fallback passed')
 }
 assert.deepEqual(errors,[])
 console.log('PASS')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1}).finally(()=>server.close())
