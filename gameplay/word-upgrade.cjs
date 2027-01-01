// Simulate a v35 install with cached audio, then upgrade and interrupt one pack.
const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../docs')
// The whole v35 release, exactly as published, so no newer file is mixed in.
const git=(...args)=>execFileSync('git',args,{cwd:base,maxBuffer:1<<28})
const oldNames=new Set(git('ls-tree','-r','--name-only','3365596','.').toString().trim().split('\n'))
const oldFiles=new Map()
const previous=name=>oldFiles.get(name)||oldFiles.set(name,git('show','3365596:docs/'+name)).get(name)
const requests=[]
let old=true,fail=true
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1).split('?')[0]||'index.html'
 const file=path.resolve(base,name)
 if(!file.startsWith(base+path.sep)||!(old?oldNames.has(name):fs.statSync(file,{throwIfNoEntry:false})?.isFile())){
   res.writeHead(404);return res.end()
 }
 if(name.endsWith('.bin')){
   requests.push(name)
   if(fail&&name.endsWith('pack-02-v2.bin')){res.writeHead(503);return res.end()}
 }
 const types={js:'text/javascript',css:'text/css',html:'text/html',mp3:'audio/mpeg',woff2:'font/woff2',webp:'image/webp',webmanifest:'application/manifest+json'}
 res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream')
 res.setHeader('Cache-Control','no-store')
 res.end(old?previous(name):fs.readFileSync(file))
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(20000)
  await p.addInitScript(()=>{
   window.spoken=[];window.played=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
     played.push([this.buffer.duration,this.playbackRate.value])
     return start.apply(this,args)
   }
   speechSynthesis.speak=u=>{if(u.text.trim())spoken.push(u.text);setTimeout(()=>u.onend?.(),5)}
  })
  const parent=async()=>{
    await p.waitForSelector('.sky-home')
    await p.evaluate(()=>WordForge.showParent())
  }
  const status=()=>p.locator('#word-download span').innerText()
  const ready=()=>p.waitForFunction(()=>document.querySelector('#word-download span')?.innerText.includes('Ready offline'))
  const read=()=>p.evaluate(()=>JSON.parse(localStorage['wordforge.v1']))
  await p.goto('http://127.0.0.1:'+server.address().port+'/')
  await parent();await ready()
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
  assert.equal(requests.length,33)
  console.log('v35',await status())
  const downloaded=new Set(requests)
  const save=await read()
  save.reads.chef={best:68,runs:[{wpm:68}]}
  save.bank=409
  save.recent={ai:{creatures:['v-ai-n']}}
  await p.evaluate(s=>localStorage.setItem('wordforge.v1',JSON.stringify(s)),save)
  old=false
  await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
  await p.waitForFunction(async()=>!(await caches.keys()).includes('word-forge-v35'),null,{timeout:90000})
  await p.reload();await parent()
  await p.waitForFunction(()=>document.querySelector('#word-download span')?.innerText.includes('incomplete'))
  assert.deepEqual(await read(),save)
  const packs=await p.evaluate(()=>window.WORD_PACKS)
  assert.deepEqual(requests.slice(downloaded.size).sort(),packs.map(p=>p.file).filter(f=>!downloaded.has(f)).sort())
  const cached=()=>p.evaluate(async()=>(await (await caches.open('word-forge-vocabulary')).keys()).map(r=>new URL(r.url).pathname.slice(1)).sort())
  assert.ok((await cached()).includes('audio/word/pack-02-v1.bin'))
  await p.evaluate(()=>WordForge.say('vaim'))
  assert.deepEqual(await p.evaluate(()=>spoken),['vaim'])
  console.log('Save unchanged, only new packs requested, missing pack fell back to speech')
  fail=false
  await p.getByText('Retry download').tap()
  await ready()
  assert.equal(requests.length,new Set(requests).size+1)
  assert.equal(requests.at(-1),'audio/word/pack-02-v2.bin')
  assert.deepEqual(await cached(),packs.map(p=>p.file).sort())
  // Go offline only once the new release has fully taken over. Losing the network in the
  // instant of the handover holds the page until it is opened again, in every release.
  // v35's worker sometimes keeps hold of an open page, so reopen it once, as a player would.
  const tookOver=()=>p.evaluate(async()=>{
    for(let i=0;i<150;i++){
      const r=await navigator.serviceWorker.getRegistration()
      if(!r.installing&&!r.waiting&&r.active?.state==='activated')return true
      await new Promise(done=>setTimeout(done,100))
    }
    return false
  })
  if(!await tookOver()){
    const url=p.url();await p.goto('about:blank');await p.goto(url);await parent();await ready()
    assert(await tookOver(),'The new release never took over')
  }
  await p.context().setOffline(true)
  await p.reload();await parent();await ready()
  const result=await p.evaluate(async()=>{
    const ctx=new AudioContext()
    const words=WORD_PACKS.flatMap(p=>p.words.map(([word])=>word))
    let min=Infinity,max=0
    for(let i=0;i<words.length;i+=6)await Promise.all(words.slice(i,i+6).map(async word=>{
      const audio=await ctx.decodeAudioData(wordAudio.get(word)())
      const samples=audio.getChannelData(0)
      if(!samples.some(v=>Math.abs(v)>.1)||!samples.every(Number.isFinite))throw Error(word)
      min=Math.min(min,audio.duration);max=Math.max(max,audio.duration)
    }))
    await ctx.close()
    const n=played.length
    for(const w of ['vaim','splare','vable','snoof','gloob'])await WordForge.say(w)
    await WordForge.say('zopping',.5)
    return {total:words.length,min,max,spoken,played:played.slice(n)}
  })
  console.log('Offline',await status(),result)
  assert.equal(result.total,packs.reduce((s,p)=>s+p.words.length,0))
  assert.deepEqual(result.spoken,[])
  assert.equal(result.played.length,6)
  assert.equal(result.played[5][1].toFixed(2),'0.78')
  assert.deepEqual(errors,[])
  assert.deepEqual(await read(),save)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1}).finally(()=>server.close())
