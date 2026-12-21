// Simulate a v33 install with cached audio, then upgrade and interrupt one pack.
const {chromium}=require('playwright-core')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const base=path.resolve(__dirname,'../docs')
const oldFiles=new Map(['audio/word-index.js','variety.js','sw.js'].map(name=>[name,
  execFileSync('git',['show','2433e92:docs/'+name],{cwd:base})]))
const requests=[]
let old=true,fail=true
const server=http.createServer((req,res)=>{
 const name=req.url.slice(1).split('?')[0]||'index.html'
 const file=path.resolve(base,name)
 if(!file.startsWith(base+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
   res.writeHead(404);return res.end()
 }
 if(name.endsWith('.bin')){
   requests.push(name)
   if(fail&&name.endsWith('pack-26-v1.bin')){res.writeHead(503);return res.end()}
 }
 const types={js:'text/javascript',css:'text/css',html:'text/html',mp3:'audio/mpeg',woff2:'font/woff2',webp:'image/webp',webmanifest:'application/manifest+json'}
 res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream')
 res.setHeader('Cache-Control','no-store')
 res.end(old&&oldFiles.has(name)?oldFiles.get(name):fs.readFileSync(file))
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
  assert.equal(requests.length,25)
  console.log('v33',await status())
  const save=await read()
  old=false
  await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()})
  await p.waitForFunction(async()=>!(await caches.keys()).includes('word-forge-v33'),null,{timeout:90000})
  await p.reload();await parent()
  await p.waitForFunction(()=>document.querySelector('#word-download span')?.innerText.includes('incomplete'))
  assert.deepEqual(await read(),save)
  const packs=await p.evaluate(()=>window.WORD_PACKS)
  assert.deepEqual(requests.slice(25).sort(),packs.slice(25).map(pack=>pack.file).sort())
  await p.evaluate(()=>WordForge.say('wave'))
  assert.deepEqual(await p.evaluate(()=>spoken),['wave'])
  console.log('Save unchanged, only new packs requested, missing pack fell back to speech')
  fail=false
  await p.getByText('Retry download').tap()
  await ready()
  assert.equal(requests.length,packs.length+1)
  assert.equal(requests.at(-1),packs[25].file)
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
    for(const w of ['cake','wave','knip','zopping','parade'])await WordForge.say(w)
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
