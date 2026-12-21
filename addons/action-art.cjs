// Layout probes use the production word pickers and renderers in a disposable browser.
// Expose play() only in the routed test response to skip the countdown between screenshots.
const {chromium}=require('playwright-core')
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../docs')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('**/*',r=>{
   const url=new URL(r.request().url()),f=path.resolve(root,url.pathname.slice(1)||'index.html')
   if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return r.abort()
   if(f.endsWith('action.js'))return r.fulfill({contentType:'text/javascript',body:fs.readFileSync(f,'utf8')
     .replace('X.actionBreak = actionBreak;', 'X.stagePreview = (stage,type,i)=>{loadArt(stage);play(stage,type,i,()=>{})}; X.actionBreak = actionBreak;')})
   return r.fulfill({path:f})
 })
 const shot=async name=>{if(process.env.ACTION_SHOTS)await p.screenshot({path:path.join(process.env.ACTION_SHOTS,'act-'+name+'.jpg'),quality:89})}
 await p.goto('http://localhost/')
 await p.waitForSelector('.sky-home')
 await p.evaluate(async()=>{
   await document.fonts.ready
   WordForge.say=w=>{window.heard=w;return Promise.resolve()}
   WordForge.state.bank=4273
   window.startRound=(type,i)=>{
     WordForge.playLevel(i)
     const stage=document.querySelector('.stage')
     stage.dataset.kind='action'
     stage.replaceChildren()
     WordForgeExtras.stagePreview(stage,type,i)
   }
 })
 const chapters={neon:31,sky:0,space:9,forge:15,depths:24,wilds:46}
 for(const [theme,i] of Object.entries(chapters)){
   for(const type of ['run','grid','cross']){
     await p.setViewportSize({width:1194,height:834})
     await p.evaluate(({type,i})=>startRound(type,i),{type,i})
     await p.waitForSelector('.act-ready-actors.act-ready-run')
     await p.waitForSelector('.act-'+type)
     await p.evaluate(async theme=>{const img=new Image();img.src='action/'+theme+'.webp';await img.decode()},theme)
     assert.equal(await p.locator('#app').getAttribute('data-theme'),theme)
     if(type==='run'){
       await p.waitForSelector('.act-sign')
       await p.waitForFunction(()=>parseFloat(document.querySelector('.act-sign').style.left)<60)
     }
     await shot(theme+'-'+type)
     for(const [width,height] of [[1194,834],[834,1194],[1024,768],[768,1024]]){
       await p.setViewportSize({width,height})
       if(width===834 && ['neon','wilds'].includes(theme))await shot(theme+'-'+type+'-tall')
       const problems=await p.evaluate(type=>{
         const issues=[],find=s=>document.querySelector(s),rect=s=>find(s).getBoundingClientRect()
         const r=rect('.act-field'),cards=[...document.querySelectorAll('.act-sign,.act-cell,.act-plat')]
         if(cards.length!==({run:3,grid:20,cross:9})[type])issues.push('wrong card count '+cards.length)
         if(r.bottom>innerHeight+1 || rect('.act-instruction').bottom>r.top+1 || rect('.act-head').bottom>rect('.act-instruction').top+1)issues.push('overlapping UI')
         if(find('.act-plat') && document.querySelectorAll('.act-plat.next').length!==3)issues.push('wrong active row')
         for(const el of [...cards,find('.act-prompt'),find('.act-head'),find('.act-chomp')].filter(Boolean)){
           const a=el.getBoundingClientRect()
           if(el.matches('.act-head,.act-prompt,.act-chomp') && (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))issues.push('overflow '+el.className+' '+el.innerText)
           if(!el.matches('.act-sign')&&(a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1||a.top<0))issues.push('offscreen '+el.className)
           if(el.matches('.act-cell,.act-plat,.act-sign')){
             const range=new Range();range.selectNodeContents(el.firstChild)
             const t=range.getBoundingClientRect()
             if(t.left<a.left||t.right>a.right||t.top<a.top||t.bottom>a.bottom)issues.push('text outside '+el.innerText)
             for(const other of cards){
               if(el===other)continue
               const b=other.getBoundingClientRect()
               if(a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top)issues.push('overlapping cards')
             }
             for(const bot of document.querySelectorAll('.act-me,.act-bot')){
               const s=bot.getBoundingClientRect()
               if(s.bottom>t.top && s.top<t.bottom && s.right>t.left && s.left<t.right)issues.push('covered '+el.firstChild.textContent)
             }
           }
         }
         return issues
       },type)
       if(problems.length)errors.push([theme,type,width,...problems])
     }
   }
   console.log(theme,'checked',errors.length,'issues')
 }
 if(errors.length)console.error(errors.slice(0,12))
 assert.equal(errors.length,0)
 console.log('PASS 18 action combinations at four tablet sizes')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
