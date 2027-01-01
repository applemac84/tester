// Six giants, six special moves: every question is fair and can be read, and each fight can be won.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../docs'),only=process.argv[2]
const MOVES={sky:'.gr-ball',space:'.gr-copies',rail:'.gr-plate',depths:'.gr-gems',neon:'.gr-mix',wilds:'.gr-clue'}
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 const open=async(w=1194,h=834)=>{
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block'});p.setDefaultTimeout(15000)
  p.errors=[];p.on('pageerror',e=>p.errors.push(e.message))
  await p.route('**/*',r=>{
   const url=new URL(r.request().url()),f=path.resolve(root,url.pathname.slice(1)||'index.html')
   if(url.hostname!=='localhost'||!f.startsWith(root+path.sep)||!fs.existsSync(f))return r.abort()
   return r.fulfill({path:f})
  })
  await p.goto('http://localhost/');await p.waitForSelector('.sky-home');return p
 }
 // One right answer, or a press of the button on a card
 const answer=(p,cards=true)=>p.evaluate(cards=>{
  const card=document.querySelector('.giant-banner .btn');if(card)return cards&&card.click()
  const a=WordForgeExtras.giantAnswer,t=[...document.querySelectorAll('.giant-target')],L=WordForge.levels
  const mix=[...document.querySelectorAll('.gr-mix .tile')]
  if(mix.length){const k=mix.findIndex((x,i)=>x.textContent!==a[i]);if(k<0)return;mix[k].click();return mix.findIndex(x=>x.textContent===a[k])>=0&&mix.find(x=>x.textContent===a[k]).click()}
  if(!a&&t.length){
   const s=document.querySelector('.giant-sentence')?.textContent
   const q=s&&L.flatMap(l=>l.signals).find(q=>q.text.split('___').every(x=>s.includes(x)))
   return t.find(x=>x.textContent===(q?q.options[0]:window.heard))?.click()
  }
  if(t.length)return [].concat(a).forEach(w=>t.find(x=>x.textContent===w&&!x.classList.contains('right'))?.click())
  const n=document.querySelectorAll('.slot-box.full').length
  if(a)[...document.querySelectorAll('.giant-area .tile:not(.used)')].find(x=>x.textContent===a[n])?.click()
 },cards)
 const fits=p=>p.evaluate(()=>{
  const out=[],W=innerWidth,H=innerHeight,side=document.querySelector('.giant-side').getBoundingClientRect()
  for(const e of document.querySelectorAll('.giant-area :is(.giant-target,.tile,.slot-box,.giant-sentence,.prompt,.speak-btn,.btn,strong)')){
   const r=e.getBoundingClientRect()
   if(r.left<side.left-1||r.right>side.right+1||r.bottom>H+1||r.top<side.top-1||r.right>W+1)out.push(e.className+': '+e.textContent.slice(0,30)+' '+[r.left,r.right,r.top,r.bottom].map(Math.round))
   if(e.matches('.giant-target')){const t=e.querySelector('span'),q=t?.getBoundingClientRect();if(q&&(q.left<r.left-1||q.right>r.right+1||t.scrollWidth>t.clientWidth+1&&getComputedStyle(t).display!=='inline'))out.push('word too wide: '+t.textContent)}
  }
  return out
 })
 const start=(p,id,hp)=>p.evaluate(([id,hp])=>{
  const s=WordForge.state;s.giants={[id]:{hp,secs:5,repairs:0}};WordForgeExtras.giantSpeed=.01
  if(!window.heardHook){window.heardHook=1;const say=WordForge.say;WordForge.say=w=>{window.heard=w;return say(w)}}
  WordForgeExtras.showGiant(id);document.querySelector('.giant-go').click()
 },[id,hp])
 const until=async(p,test,what,ms=30000,cards=true)=>{const end=Date.now()+ms;while(!(await test())){if(Date.now()>end)assert.fail('Stuck: '+what+' '+p.errors+' '+await p.evaluate(()=>JSON.stringify([WordForgeExtras.giantAnswer,window.heard,document.querySelector('.giant-area')?.innerHTML.slice(0,700),document.querySelector('.giant-hp b')?.textContent])));await answer(p,cards);await p.waitForTimeout(40)}}
 const has=(p,s)=>p.locator(s).count().then(n=>n>0)
 try{
  const p=await open()
  // ---- the questions themselves ----
  if(!only||only==='rules'){
   const bad=await p.evaluate(()=>{
    const X=WordForgeExtras,L=WordForge.levels,out=[],say=new Set(WORD_PACKS.flatMap(k=>k.words.map(w=>w[0]))),plain=r=>r.replace(/[-|]/g,'')
    const own=new Set(L.slice(39).flatMap(l=>l.forge.map(plain)))
    for(const c of X.giantClues){const w=c.slice(1);if(c.length!==4||new Set(w).size!==3)out.push(c);for(const x of w)if(!say.has(x)||!own.has(x))out.push('not a chapter 6 word with a recording: '+x)}
    if(new Set(X.giantClues.map(c=>c[1])).size!==X.giantClues.length)out.push('clue answers repeat')
    const g=X.giants.find(g=>g.id==='rail'),P=X.giantPlates(L.slice(g.start,g.start+g.size))
    if(P.length<8)out.push('few plates '+P.length)
    for(const q of P){if(q.label==='3 parts')continue;if(!q.yes.every(w=>w.includes(q.label))||q.no.some(w=>w.includes(q.label)))out.push('plate '+q.label)}
    for(const g of X.giants){const r=X.giantRules[g.id];if(!r||!AUDIO_FILES['giant.rule.'+g.id])out.push('no rule or recording '+g.id)}
    return out
   })
   assert.deepEqual(bad,[])
   console.log('PASS clues, plates and recordings')
  }
  for(const id of Object.keys(MOVES)){
   if(only&&only!==id)continue
   const round=await p.evaluate(id=>WordForgeExtras.giantRules[id].round,id),hp=[900,600,300][round]
   // Round one: the move is taught on the third turn, and that turn is free
   await start(p,id,900)
   await until(p,()=>has(p,'.gr-free'),id+' teaching card',30000,false)
   await p.waitForTimeout(600);assert.deepEqual(await fits(p),[],id+' card')
   if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'-card.png'})
   await p.evaluate(()=>{WordForgeExtras.giantSpeed=40});await p.click('.giant-banner .btn');await p.waitForSelector(MOVES[id])
   await p.waitForTimeout(900)
   assert.equal(await p.getAttribute('.giant-hearts','aria-label'),'5 hearts',id+' attacked on the free turn')
   assert.equal(await p.innerText('.giant-charge'),'FREE TURN')
   await p.evaluate(()=>{WordForgeExtras.giantSpeed=.01})
   // Its own round: every turn is the move, and every one fits
   await start(p,id,hp)
   let seen=0
   for(let k=0;k<7;k++){
    await until(p,()=>has(p,MOVES[id]),id+' move '+k)
    const kind=await fits(p);assert.deepEqual(kind,[],id+' '+k);seen++
    if(process.env.SHOTS&&k===1){await p.evaluate(()=>document.querySelectorAll('.gr-ball,.gr-rocks').forEach(e=>e.style.setProperty('--n',.55)));await p.screenshot({path:process.env.SHOTS+'/'+id+'.png'})}
    const was=await p.evaluate(()=>document.querySelector('.giant-hp b').textContent)
    await until(p,()=>p.evaluate(w=>!document.querySelector('.giant-hp b')||document.querySelector('.giant-hp b').textContent!==w,was),id+' hit '+k)
    await p.waitForTimeout(540)
   }
   // A wrong answer costs no heart and can be put right
   if(MOVES[id]==='.gr-ball'||id==='wilds'||id==='space'){
    await start(p,id,hp);await until(p,()=>has(p,MOVES[id]),id)
    await p.evaluate(()=>[...document.querySelectorAll('.giant-target')].find(x=>x.textContent!==WordForgeExtras.giantAnswer).click())
    assert.equal(await p.locator('.giant-target.dim').count(),1);assert.equal(await p.getAttribute('.giant-hearts','aria-label'),'5 hearts')
   }
   // An attack still costs one heart, and healing stays small
   await start(p,id,hp);await until(p,async()=>await has(p,MOVES[id])&&await p.evaluate(()=>document.querySelector('.giant-charge').textContent==='ATTACK'),id)
   const before=await p.evaluate(()=>parseInt(document.querySelector('.giant-hp b').textContent.replace(/\D/g,'')))
   await p.evaluate(()=>{WordForgeExtras.giantSpeed=15});await p.waitForFunction(()=>document.querySelector('.giant-hearts').getAttribute('aria-label')==='4 hearts',null,{timeout:6000}).catch(async()=>assert.fail('No attack '+p.errors+await p.evaluate(()=>document.querySelector('.giant-screen').innerText.slice(0,300)+document.querySelector('.giant-charge-fill').style.width+WordForgeExtras.giantSpeed)))
   await p.evaluate(()=>{WordForgeExtras.giantSpeed=.01})
   const after=await p.evaluate(()=>parseInt(document.querySelector('.giant-hp b').textContent.replace(/\D/g,'')))
   assert(after-before>=0&&after-before<=(id==='depths'?8:0),id+' healed '+(after-before))
   // And it can be beaten
   await start(p,id,60);await until(p,()=>has(p,'.giant-won'),id+' win')
   assert.equal(await p.evaluate(id=>WordForge.state.giants[id].villainCard,id),true)
   console.log('PASS '+id+': taught, free first turn, '+seen+' questions fit, attack, win')
  }
  // ---- portrait ----
  if(!only||only==='tall'){
   const q=await open(834,1194)
   for(const id of Object.keys(MOVES)){
    const hp=[900,600,300][await q.evaluate(id=>WordForgeExtras.giantRules[id].round,id)]
    await start(q,id,hp)
    for(let k=0;k<3;k++){
     await until(q,()=>has(q,MOVES[id]),id+' tall');assert.deepEqual(await fits(q),[],id+' portrait')
     if(process.env.SHOTS&&k===1)await q.screenshot({path:process.env.SHOTS+'/'+id+'-tall.png'})
     await answer(q);await q.waitForTimeout(700)
    }
   }
   assert.deepEqual(q.errors,[]);console.log('PASS portrait')
  }
  assert.deepEqual(p.errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,1100));process.exitCode=1})
