// Run with playwright-core available and a local Chromium browser.
// Each test uses a fresh browser context. No existing device saves are loaded.
const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const {catalog}=require('./catalog.cjs')
const doc=path.resolve(__dirname,'../docs')
const remote=process.argv.includes('--published')
// Optional test against the last release with the original 2D shop.
let upgrading=!remote&&process.argv.includes('--upgrade')
const previous=new Map()
if(upgrading)for(const file of ['game.js','style.css','sw.js']){
 previous.set(path.resolve(doc,file),require('node:child_process').execFileSync('git',['show','4c612e0:docs/'+file]))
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
const mainKey='wordforge.v1',demoKey='word-forge.hq-demo.1'
const all=catalog.parts.map(p=>p.id)
const demo=JSON.stringify({balance:99999,owned:all,building:true})
const old={v:2,bank:137,earned:2010,owned:['walls','walls_wood','roof','roof_red','roof_green','in_books','p_fox','p_dragon','s_star'],
 equipped:{walls:'walls_wood',roof:'roof_green'},bossWins:{one:4},completed:{one:3},log:[{word:'map'}],streak:{count:5,best:8,last:'2026-02-02'},
 lootIntro:true,collection:{'skin:classic':1},chests:{wood:2,silver:1,gold:2},reads:{a:{best:104}},futureKey:'keep me'}
;(async()=>{
 if(!remote)await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url=remote?'https://applemac84.github.io/tester/':'http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const errors=[]
 try{
  const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,serviceWorkers:remote?'block':'allow'})
  const page=await context.newPage()
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)})
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),mainKey)
  const frame=page.frameLocator('.fortress-view')
  const tap=s=>frame.locator(s).first().tap()
  const part=id=>tap('[data-i="'+id+'"]')
  const start=async()=>{
   if(upgrading)await page.getByRole('button',{name:/Start/}).first().tap()
   await page.locator('.house-btn,.sky-link').filter({hasText:'My House'}).first().tap()
  }
  const enter=async()=>{
   const before=await saved()
   await start()
   await frame.locator('#world canvas').waitFor()
   assert.equal(await frame.locator('#bank').textContent(),String(before.bank))
   assert.deepEqual(await saved(),before)
   assert.equal(await frame.locator('#reset,#transfer,[data-do=refill]').count(),0)
  }
  const seed=async s=>{
   await page.evaluate(([k,v,d,t])=>{localStorage.setItem(k,JSON.stringify(v));localStorage.setItem(d,t)},[mainKey,s,demoKey,demo])
   await page.reload()
  }
  await page.goto(url)
  if(upgrading){
   await seed(old)
   await start()
   await page.locator('.house-scene').waitFor()
   await page.locator('.shop-item').filter({hasText:'Door'}).first().tap()
   await page.getByRole('button',{name:'Buy!'}).tap()
   const prior=await saved()
   assert.equal(prior.bank,129)
   assert.ok(prior.owned.includes('door_wood'))
   await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
   upgrading=false
   await page.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update()})
   await page.waitForFunction(async()=> (await caches.keys()).includes('word-forge-v26')&&!(await caches.keys()).includes('word-forge-v20'))
   await page.reload()
   await enter()
   assert.deepEqual(await saved(),prior)
   console.log('PASS exact save after a v20 purchase and v26 service worker upgrade')
  }
  await seed(old)
  const initial=await saved()
  for(const key of Object.keys(old))assert.deepEqual(initial[key],old[key],key)
  await enter()
  await tap('[data-nav=Build]')
  await part('door');await tap('[data-do=cancel]');assert.deepEqual(await saved(),initial)
  await part('door');await tap('[data-do=confirm]')
  const bought=await saved()
  assert.equal(bought.bank,129)
  assert.deepEqual(bought.owned,[...old.owned,'door','door_wood'])
  assert.equal(bought.equipped.door,'door_wood')
  for(const k of Object.keys(initial))if(!['owned','bank','equipped'].includes(k))assert.deepEqual(bought[k],initial[k],k)
  await tap('[data-nav=Build]');await part('door');assert.equal((await saved()).bank,129)
  await part('Roof');await part('roof_red')
  await tap('[data-nav=Pets]');await tap('[data-do=pet][data-i="1"]')
  await tap('[data-nav=Awards]');await tap('[data-do=challenge][data-i="0"]')
  assert.equal((await saved()).bank,129)
  assert.equal((await saved()).fortress.dragon,1)
  assert.equal((await saved()).equipped.roof,'roof_red')
  assert.equal((await saved()).pet,initial.pet)
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),demoKey),demo)
  await tap('#menu')
  await page.locator('.house-btn,.sky-link').first().waitFor()
  assert.match(await page.locator('.bank-n,.sky-counter[aria-label$=" blocks"]').first().textContent(),/129$/)
  await page.reload();await enter()
  assert.equal((await saved()).bank,129)
  console.log('PASS',url,'partial save, cancel, purchase, duplicate, equip, trophy, dragon, back and reload')
  await seed({...old,owned:all,equipped:{walls:'walls_diamond',door:'door_vault',roof:'roof_rainbow'}})
  await enter();assert.deepEqual((await saved()).owned,all)
  await tap('[data-nav=Build]');await part('Pets');await part('p_fox')
  const full=await saved()
  assert.equal(full.fortress.featured.pets,'p_fox')
  assert.equal(full.bank,137)
  assert.deepEqual(full.owned,all)
  console.log('PASS all',all.length,'items, favourite and bank')
  if(!remote){
   await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
   await page.waitForFunction(async()=>!!navigator.serviceWorker.controller&&!!(await caches.match('fortress/house.html')))
   await context.setOffline(true);await page.reload();await enter();assert.deepEqual((await saved()).owned,all)
   await context.setOffline(false)
   console.log('PASS offline house after reload')
   await seed({v:2,owned:[],bank:0,earned:0})
   await enter();await tap('[data-nav=Build]');await part('roof');await part('walls')
   assert.equal(await frame.locator('[data-do=confirm]').count(),0)
   assert.deepEqual((await saved()).owned,[]);assert.equal((await saved()).bank,0)
   console.log('PASS locked items and zero balance')
   await seed(old);await enter()
   await tap('[data-nav=Build]');await part('door')
   await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('No space','QuotaExceededError')}})
   await tap('[data-do=confirm]')
   assert.equal((await saved()).bank,137)
   assert.equal(await frame.locator('#bank').textContent(),'137')
   assert.deepEqual((await saved()).owned,old.owned)
   await page.reload();await enter()
   await tap('[data-nav=Build]');await part('door')
   await page.evaluate(k=>{const other=JSON.parse(localStorage.getItem(k));other.bank+=30;other.owned.push('g_tulip');localStorage.setItem(k,JSON.stringify(other))},mainKey)
   await tap('[data-do=confirm]')
   assert.equal((await saved()).bank,167)
   assert.equal(await frame.locator('#bank').textContent(),'167')
   assert.deepEqual((await saved()).owned,[...old.owned,'g_tulip'])
   console.log('PASS storage failure and stale balance protection')
   await seed(old)
   await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}})
   await start()
   await page.locator('.house-scene').waitFor()
   assert.equal((await saved()).bank,old.bank)
   assert.deepEqual((await saved()).owned,old.owned)
   console.log('PASS fallback without WebGL 2')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,720));process.exitCode=1}).finally(()=>server.close())
