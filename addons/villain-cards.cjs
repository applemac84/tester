// Exercise the v69 save path, actual last hit, Vault and manual restore without Firebase.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../docs')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,serviceWorkers:'block'})
  p.setDefaultTimeout(18000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('dialog',d=>d.accept())
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:88})}
  let legacy=true
  await p.route('**/*',r=>{
   const url=new URL(r.request().url()),f=path.resolve(root,url.pathname.slice(1)||'index.html')
   if(url.hostname!=='localhost'||!f.startsWith(root+path.sep)||!fs.existsSync(f))return r.abort()
   if(url.pathname==='/game.js'){
    const src=legacy?require('child_process').execFileSync('git',['show','8523fa9:docs/game.js'],{cwd:root,encoding:'utf8'}):fs.readFileSync(f,'utf8')
    return r.fulfill({contentType:'application/javascript',body:src.replace('function parseBackup(raw) {','window.review={parseBackup,restoreBackup}; function parseBackup(raw) {')})
   }
   return r.fulfill({path:f})
  })
  await p.goto('http://localhost/')
  await p.waitForSelector('.sky-home')
  const old=await p.evaluate(()=>{
   const s=WordForge.state
   s.giants={sky:{wins:3,best:55,hp:20,secs:90,repairs:1},wilds:{wins:1,best:120},rail:{hp:480,secs:65,repairs:2}}
   s.bank=510;s.earned=812
   WordForge.save()
   return localStorage['wordforge.v1']
  })
  legacy=false
  await p.reload();await p.waitForSelector('.sky-home')
  assert.deepEqual(await p.evaluate(()=>WordForge.state.giants),JSON.parse(old).giants)
  await p.evaluate(()=>WordForgeExtras.showGiant('sky'))
  await p.click('.album-link')
  assert.equal(await p.locator('.villain-grid .locked').count(),6)
  await p.click('.villain-album header button')
  await p.click('.giant-go')
  await p.waitForSelector('.giant-sentence')
  await p.evaluate(()=>{
   const text=document.querySelector('.giant-sentence').textContent
   const q=WordForge.levels.slice(0,8).flatMap(l=>l.signals).find(q=>q.text.replace('___','\u00a0')===text)
   if(!q)throw Error(text)
   Array.from(document.querySelectorAll('.giant-target')).find(el=>el.textContent===q.options[0]).click()
  })
  await p.waitForSelector('.prize-cover')
  await shot('new-cover')
  const raw=await p.evaluate(()=>localStorage['wordforge.v1'])
  const won=JSON.parse(raw)
  assert.equal(won.bank,525);assert.equal(won.giants.sky.wins,4);assert.equal(won.giants.sky.best,55)
  assert.equal(won.giants.sky.villainCard,true)
  assert.deepEqual(won.giants.rail,JSON.parse(old).giants.rail)
  await p.click('.prize-cover')
  assert.equal(await p.locator('.villain-grid .collected').count(),1)
  await shot('villain-album')
  await p.click('.villain-grid .collected');await p.click('.villain-grid .zoomed')
  await p.click('.villain-album header button')
  for(const s of [old,raw]){
   assert.equal(await p.evaluate(s=>review.restoreBackup(s),s),true)
   assert.deepEqual(await p.evaluate(()=>WordForge.state.giants),JSON.parse(s).giants)
  }
  await p.reload();await p.waitForSelector('.sky-home')
  assert.deepEqual(await p.evaluate(()=>WordForge.state.giants),won.giants)
  console.log('PASS old save, new card, retained wins and repairs, restore and reload')
  await p.evaluate(()=>WordForge.openChest(null))
  const v=p.frameLocator('iframe.fortress-view')
  await v.locator('[data-tab="3"]').click()
  await v.getByText('★ Giant cards',{exact:true}).click()
  await p.waitForSelector('.villain-grid .collected')
  assert.deepEqual(errors,[])
  console.log('PASS Vault album')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
