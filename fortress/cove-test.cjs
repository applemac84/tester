// Run with playwright-core available and a local Chromium browser.
// Each test uses a fresh browser context. No existing device saves are loaded.
const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const {catalog}=require('./catalog.cjs')
const doc=path.resolve(__dirname,'../docs')
const server=http.createServer((req,res)=>{
 const file=path.resolve(doc,'.'+(req.url==='/'?'/index.html':req.url.split('?')[0]))
 if(!file.startsWith(doc+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
  res.writeHead(404);res.end();return
 }
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg'})[file.split('.').pop()]||'application/octet-stream')
 if(file===path.join(doc,'game.js')){
   res.end(fs.readFileSync(file,'utf8').replace('function parseBackup(raw) {','window.checkBackup = parseBackup; function parseBackup(raw) {'));return
 }
 fs.createReadStream(file).pipe(res)
})
const mainKey='wordforge.v1',demoKey='word-forge.hq-demo.1'
const all=catalog.parts.map(p=>p.id)
const demo=JSON.stringify({balance:99999,owned:all,building:true})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const url='http://127.0.0.1:'+server.address().port+'/'
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const errors=[]
 try{
  const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,serviceWorkers:'allow'})
  const page=await context.newPage()
  page.setDefaultTimeout(35000)
  page.on('pageerror',e=>{console.log('Page error',e.message);errors.push(e.message)})
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),mainKey)
  const frame=page.frameLocator('.fortress-view')
  const tap=s=>frame.locator(s).first().tap()
  const part=id=>tap('[data-i="'+id+'"]')
  const start=async()=>{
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
  const shot=async n=>{if(process.env.COVE_SHOTS){await page.waitForTimeout(650);await page.screenshot({path:path.join(process.env.COVE_SHOTS,n+'.jpg'),quality:92})}}
  await page.setViewportSize({width:1194,height:834})
  const original=await page.evaluate(()=>JSON.parse(JSON.stringify(WordForge.state)))
  await seed({...original,bank:6000,earned:6200,medals:{a_e:0},owned:all.filter(x=>!x.startsWith('c_'))})
  const initial=await saved()
  await enter()
  await tap('#focus');await tap('[data-do=focus][data-i=tower]');await shot('tower')
  await tap('#viewCove');await shot('dock')
  const list=catalog.parts.filter(it=>it.cat==='cove')
  const build=async id=>{await tap('[data-nav=Build]');await part(id);await tap('[data-do=confirm]')}
  await build('c_pool')
  assert.equal((await saved()).bank,5900)
  await tap('[data-do=move][data-i=p_fox]')
  assert.equal((await saved()).fortress.residents.c_pool,'p_fox')
  const bought=await saved()
  for(const k in initial)if(!['bank','fortress','owned'].includes(k))assert.deepEqual(bought[k],initial[k],k)
  assert.deepEqual(await page.evaluate(k=>window.checkBackup(localStorage[k]).fortress.residents,mainKey),bought.fortress.residents)
  console.log('PASS progress preserved and backup validator accepted pet assignments')
  await shot('swim')
  await tap('[data-nav=Crew]');await tap('[data-do=site][data-i=c_pool]')
  await frame.locator('#nickname').fill('Splash')
  await tap('[data-do=name]');await tap('[data-do=close]')
  assert.ok(!JSON.stringify(await saved()).includes('Splash'))
  await page.reload();await enter();await tap('#viewCove')
  await tap('[data-nav=Crew]');await tap('[data-do=site][data-i=c_pool]')
  assert.equal(await frame.locator('#nickname').inputValue(),'Splash')
  await tap('[data-do=close]')
  await seed({...original,bank:1325,earned:6200,owned:all,medals:{a_e:0,one:0,two:0,three:0,four:0},fortress:{residents:Object.fromEntries(list.map((it,i)=>[it.id,['p_bunny','p_dog','p_duck','p_hen','p_cat','p_penguin','p_horse','p_dino','p_dragon','p_fox'][i]]))}})
  await enter();await tap('#viewCove');await page.waitForTimeout(2400)
  await shot('cove')
  await tap('[data-nav=Build]');await shot('shop');await tap('[data-do=close]')
  await page.setViewportSize({width:834,height:1194});await shot('portrait')
  await tap('[data-nav=Crew]');await tap('[data-do=site][data-i=c_dragon]');await tap('[data-do=playSite]');await shot('dragon')
  await tap('[data-nav=HQ]');await frame.getByText('My House',{exact:true}).waitFor()
  // A house frog and Vault frog have different identities. Both can move in.
  const ownedPets={'pet:frog':3,'pet:evo_frog':1,'pet:drone':2,'pet:evo_kitten':1,'pet:kitten':3}
  await seed({...original,owned:all,bank:820,earned:5400,pet:'evo_kitten',
    collection:{...original.collection,...ownedPets},fortress:{residents:{c_pool:'p_frog'}}})
  const beforePets=await saved()
  await enter();await tap('#viewCove')
  const choose=async site=>{await tap('[data-nav=Crew]');await tap('[data-do=site][data-i="'+site+'"]')}
  await choose('c_tree')
  assert.equal(await frame.locator('[data-do=move][data-i^="pet:"]').count(),5)
  assert.equal(await frame.locator('[data-i="pet:shark"]').count(),0)
  await tap('[data-i=Armoured]')
  assert.equal(await frame.locator('[data-do=move]').count(),2)
  await tap('[data-i="pet:evo_kitten"]')
  await choose('c_reef');await tap('[data-i="pet:frog"]')
  await choose('c_pool');await tap('[data-i="pet:evo_kitten"]')
  const afterPets=await saved(),homes=afterPets.fortress.residents
  assert.equal(homes.c_tree,'p_frog')
  assert.equal(homes.c_pool,'pet:evo_kitten')
  assert.equal(homes.c_reef,'pet:frog')
  for(const key in beforePets)if(key!=='fortress')assert.deepEqual(afterPets[key],beforePets[key],key)
  assert.deepEqual(await page.evaluate(k=>window.checkBackup(localStorage[k]).fortress.residents,mainKey),homes)
  await page.reload();await enter();await tap('#viewCove')
  assert.deepEqual((await saved()).fortress.residents,homes)
  await page.evaluate(()=>{
    const host=document.querySelector('.fortress-view').wordForgeHouse
    const prefs=host.read()
    host.change('preferences',null,{...prefs,residents:{...prefs.residents,c_hero:'pet:shark',c_feed:'pet:frog'}})
  })
  assert.deepEqual((await saved()).fortress.residents,homes)
  console.log('PASS Vault pet swaps, separate IDs, equipped buddy, duplicate and unowned guard, reload and backup')
  assert.deepEqual(errors,[])
  console.log('Pet Cove shop, pool, placement, nickname, reload, ten habitats, dragon and return passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,720));process.exitCode=1}).finally(()=>server.close())
