// Exercise the bundled Firestore SDK against simulated HTTP responses.
// All traffic, including Firebase requests, is intercepted in a disposable browser.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
 try{
   const page=await browser.newPage({serviceWorkers:'block'})
   const writes=[],documents=new Map()
   await page.route('**/*',async route=>{
     const req=route.request(),url=new URL(req.url())
     if(url.hostname==='localhost')return route.fulfill({contentType:'text/html',body:'<title>Backup test</title>'})
     if(url.hostname!=='firestore.googleapis.com')return route.abort()
     const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, GET, OPTIONS','access-control-allow-headers':'*'}
     if(req.method()==='OPTIONS')return route.fulfill({headers,status:200})
     const time=new Date().toISOString()
     const reply=json=>route.fulfill({headers,json})
     const body=req.postDataJSON()
     if(url.pathname.endsWith(':batchGet'))return reply(body.documents.map(name=>{
       const found=documents.get(name)
       return found?{found,readTime:time}:{missing:name,readTime:time}
     }))
     if(url.pathname.endsWith(':commit')){
       writes.push(body.writes)
       for(const w of body.writes){
         if(w.delete){ documents.delete(w.delete);continue }
         const {name,fields}=w.update
         for(const transform of w.updateTransforms)fields[transform.fieldPath]={timestampValue:time}
         documents.set(name,{name,fields,updateTime:time,createTime:time})
       }
       return reply({commitTime:time,writeResults:body.writes.map(w=>({updateTime:time,transformResults:w.updateTransforms?.map(()=>({timestampValue:time}))||[]}))})
     }
     return route.abort()
   })
   await page.goto('http://localhost/')
   for(const script of ['backup','firebase-client'])await page.addScriptTag({path:path.resolve(__dirname,'../docs/'+script+'.js')})
   const result=await page.evaluate(async()=>{
     const c=await openForgeFirebase({projectId:'demo-word-forge',apiKey:'demo',appId:'demo'})
     let head=null
     for(let n=0;n<13;n++)head=await c.write(head,JSON.stringify({bank:n}),'sample',()=>true)
     const rows=await c.history()
     let conflict=false
     try{await c.write(null,'{}','stale',()=>true)}catch(e){conflict=e.code==='changed-head'}
     return [rows.length,rows[0].id===head,rows.at(-1).daily,JSON.parse(await c.read(head)).bank,conflict]
   })
   assert.deepEqual(result,[11,true,true,12,true])
   assert.equal(writes.length,13)
   assert.equal(documents.size,12)
   assert.equal(writes[0][0].updateTransforms[0].setToServerValue,'REQUEST_TIME')
   assert.ok(writes[1][1].currentDocument.updateTime)
   console.log('PASS SDK transactions, timestamps, pruning, restoration and stale-write rejection with intercepted HTTP')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
