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
   return route.fulfill({path:file})
 })
 await p.goto('http://localhost/')
 await p.waitForSelector('.sky-home')
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.evaluate(()=>GAME_DATA.levels.length),47)
 // This walk-through plays the reading tasks in order; addons/integration.cjs covers the mid-level action break.
 await p.evaluate(()=>{WordForge.state.settings.actionBreaks=false})
 for(const [width,height] of [[1194,834],[834,1194],[1024,768],[768,1024],[390,844]]){
   await p.setViewportSize({width,height})
   const problems=await p.evaluate(()=>{
     const issues=[]
     for(const i of [0,8,22,30,38,46]){
       Object.assign(WordForge.state,{skin:i?'rainbow':'classic',pet:i?'evo_fox':null,aura:i?'frost':null,bank:123456})
       WordForge.playLevel(i)
       const b=document.querySelector('.bridge'),n=b.querySelectorAll('.slot').length
       if (!!b.querySelector('.pet.crowned')!==!!i) issues.push('equipment')
       const box=s=>document.querySelector(s).getBoundingClientRect()
       const bank=box('.bank'),dest=box('.destination'),count=box('.trail-count'),home=box('.topbar button')
       if(dest.right>=bank.left && dest.top<bank.bottom)issues.push('bank')
       if(count.left<home.right && count.top<home.bottom)issues.push('home')
       if(box('.bridge .slot').width<3)issues.push('path')
       for(const k of [0,Math.floor(n/2),n]){
         ChapterPlay.progress(b,k,n)
         if (box('.bridge .bot').top<0 || box('.bridge .bot').right>dest.left)issues.push('actor')
         if(b.querySelector('.trail-count').textContent!==k+' / '+n)issues.push('count')
       }
     }
     return issues
   })
   assert.deepEqual(problems,[],width+'px '+problems)
 }
 const motion=()=>p.evaluate(async()=>{
   const b=document.querySelector('.bridge')
   await new Promise(requestAnimationFrame)
   ChapterPlay.progress(b,1,b.querySelectorAll('.slot').length)
   const animations=b.getAnimations({subtree:true})
   await Promise.all(animations.map(a=>a.finished))
   return [animations.length,b.getAnimations({subtree:true}).length]
 })
 assert.deepEqual(await motion(),[0,0])
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.evaluate(()=>WordForge.playLevel(0))
 const [started,remaining]=await motion()
 assert.ok(started>=1 && remaining===0)
 assert.deepEqual(errors,[])
 console.log('Six paths, five viewports, progress, equipment and clearance passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
