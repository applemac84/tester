// Each giant says its own line on a fresh intro, and says nothing when a fight is resumed.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../docs'),ids=['sky','space','rail','depths','neon','wilds']
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']})
 try{
  const p=await b.newPage({viewport:{width:1194,height:834},hasTouch:true,isMobile:true,serviceWorkers:'block'}),errors=[]
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{
   const url=new URL(r.request().url()),f=path.resolve(root,url.pathname.slice(1)||'index.html')
   if(url.hostname!=='localhost'||!f.startsWith(root+path.sep)||!fs.existsSync(f))return r.abort()
   return r.fulfill({path:f})
  })
  // Everything the page plays, by file (media elements) or by decoded length (Web Audio)
  await p.addInitScript(()=>{
   window.spoken=[]
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){spoken.push(this.currentSrc||this.src);return play.call(this)}
   const get=window.fetch
   window.fetch=function(u,...a){if(/giant\//.test(String(u.url||u)))spoken.push(String(u.url||u));return get.call(this,u,...a)}
  })
  await p.goto('http://localhost/');await p.waitForSelector('.sky-home')
  const files=await p.evaluate(async ids=>{
   const ctx=new OfflineAudioContext(1,24000,24000),out=[]
   for(const id of ids){
    const list=AUDIO_FILES['giant.villain.'+id],a=await ctx.decodeAudioData(await(await fetch(list[0])).arrayBuffer()),d=a.getChannelData(0)
    out.push([list.length,a.duration,Math.max(...Array.from({length:Math.floor(d.length/50)},(_,i)=>Math.abs(d[i*50])))])
   }
   return out
  },ids)
  for(const [n,secs,peak] of files)assert(n===1&&secs>2.5&&secs<7.5&&peak>.3&&peak<=1,'Recording '+[n,secs,peak])
  for(const id of ids){
   await p.reload();await p.waitForSelector('.sky-home')
   await p.evaluate(id=>{WordForge.state.giants={};spoken.length=0;WordForgeExtras.showGiant(id)},id)
   await p.waitForFunction(()=>spoken.some(s=>s.includes('giant/')))
   assert.deepEqual(await p.evaluate(()=>[...new Set(spoken.filter(s=>s.includes('giant/')).map(s=>s.split('/').pop()))]),['villain-'+id+'.mp3'])
   await p.reload();await p.waitForSelector('.sky-home')
   await p.evaluate(id=>{WordForge.state.giants={[id]:{hp:420,secs:30,repairs:1}};spoken.length=0;WordForgeExtras.showGiant(id)},id)
   await p.waitForTimeout(1200)
   assert.deepEqual(await p.evaluate(()=>spoken.filter(s=>s.includes('giant/'))),[],id+' spoke on resume')
  }
  assert.deepEqual(errors,[])
  console.log('PASS six villain voices on a fresh intro, quiet on resume')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1})
