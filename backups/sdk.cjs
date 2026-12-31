// Exercise the bundled Firestore SDK against simulated HTTP responses.
// All traffic, including Firebase requests, is intercepted in a disposable browser.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
 try{
   const page=await browser.newPage({serviceWorkers:'block'})
   const writes=[],documents=new Map(),passes=[]
   const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
   const now=Math.floor(Date.now()/1000)
   const pass=verified=>[b64({alg:'none'}),b64({sub:'parent',user_id:'parent',iat:now,exp:now+3600,email_verified:verified}),'x'].join('.')
   let verified=false
   await page.route('**/*',async route=>{
     const req=route.request(),url=new URL(req.url())
     if(url.hostname==='localhost')return route.fulfill({contentType:'text/html',body:'<title>Backup test</title>'})
     if(!['firestore.googleapis.com','identitytoolkit.googleapis.com','securetoken.googleapis.com'].includes(url.hostname))return route.abort()
     const headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, GET, OPTIONS','access-control-allow-headers':'*'}
     if(req.method()==='OPTIONS')return route.fulfill({headers,status:200})
     const time=new Date().toISOString()
     const reply=json=>route.fulfill({headers,json})
     // Sign-in: the pass handed out at sign-up says the email is not verified
     if(url.hostname==='securetoken.googleapis.com')return reply({id_token:pass(verified),access_token:pass(verified),refresh_token:'r',expires_in:'3600',user_id:'parent'})
     if(url.pathname.endsWith(':signUp'))return reply({idToken:pass(false),refreshToken:'r',expiresIn:'3600',localId:'parent',email:'parent@example.com'})
     if(url.pathname.endsWith(':sendOobCode'))return reply({email:'parent@example.com'})
     if(url.pathname.endsWith(':lookup'))return reply({users:[{localId:'parent',email:'parent@example.com',emailVerified:verified,providerUserInfo:[]}]})
     const auth=req.headers().authorization
     if(auth)passes.push(JSON.parse(Buffer.from(auth.split('.')[1],'base64url')).email_verified)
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
   // Sign up, tap the email link, then the game reopens: the account is verified but the saved pass is not.
   const load=async()=>{await page.goto('http://localhost/');for(const script of ['backup','firebase-client'])await page.addScriptTag({path:path.resolve(__dirname,'../docs/'+script+'.js')});await page.evaluate(async()=>{window.c=await openForgeFirebase({projectId:'demo-word-forge',apiKey:'demo',appId:'demo'})})}
   await load();await page.evaluate(()=>c.register('parent@example.com','a long password'))
   verified=true;await load();passes.length=0
   assert.deepEqual(await page.evaluate(()=>[c.user().emailVerified,c.user().email]),[true,'parent@example.com'])
   await page.evaluate(()=>c.history());assert.deepEqual(passes,[false],'the old pass is still in use')
   await page.evaluate(async()=>{await c.refresh();await c.history()});assert.deepEqual(passes,[false,true],'refresh brings a verified pass')
   console.log('PASS a pass from before verification is replaced by refresh')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,750));process.exitCode=1})
