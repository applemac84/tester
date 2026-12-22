const {chromium}=require('playwright-core'), http=require('http'),fs=require('fs'),assert=require('assert/strict');
const root=require('node:path').resolve(__dirname,'..')
process.chdir(root)
const server=http.createServer((req,res)=>{
 const path='docs/'+(req.url==='/'?'index.html':req.url.slice(1));
 if(path.includes('..')||!fs.existsSync(path)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({js:'application/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg'})[path.split('.').pop()]||'application/octet-stream');
 let data=fs.readFileSync(path);
 res.end(data)
});
(async()=>{
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true});
try{
const ctx=await b.newContext({viewport:{width:1024,height:768}});
const url='http://127.0.0.1:'+server.address().port;
const errors=[];ctx.on('page',p=>{p.on('pageerror',e=>{console.error(e);errors.push(e)})});
await ctx.addInitScript(()=>{
 if(location.protocol!=='http:')return
 if(!localStorage.getItem('wordforge.v1'))localStorage.setItem('wordforge.v1',JSON.stringify({v:2,settings:{unlockAll:true}}));
 const orig=AudioBufferSourceNode.prototype.start;
 window.clips=[];
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>10){clips.push([this,this.context.currentTime]);this.addEventListener('ended',()=>this.didEnd=true)}return orig.apply(this,args)}
});
const p=await ctx.newPage();await p.goto(url);await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:90000});
const names=await p.evaluate(async()=> (await (await caches.open((await caches.keys()).find(k=>/^word-forge-v\d+$/.test(k)))).keys()).map(r=>r.url).filter(f=>f.endsWith('.mp3')));
const stories=await p.evaluate(()=>GAME_DATA.stories.map(s=>'audio/story/'+s.id+'.mp3'))
for(const file of stories)assert.ok(names.includes(url+'/'+file),file)
console.log('cached',names.length);
await ctx.setOffline(true);
async function menu(p){
 await p.goto(url+'/index.html');await p.locator('.sky-link').filter({hasText:'Speed Reads'}).click();await p.locator('.story-card').first().waitFor()
}
await menu(p);
await p.locator('.sr-tab').last().click()
await p.locator('.story-card').last().click();if(await p.locator('.words-go').count())await p.locator('.words-go').click();
const hear=p.locator('.read-actions button').first();
await hear.click();await p.waitForSelector('.speaking');await hear.click();await p.waitForFunction(()=>clips[0][0].didEnd&&!document.querySelector('.speaking'));
await hear.click();await p.waitForSelector('.speaking');await p.locator('.read-screen .icon-btn').click();await p.waitForFunction(()=>clips[1][0].didEnd);
await p.locator('.story-card').last().click();if(await p.locator('.words-go').count())await p.locator('.words-go').click();await hear.click();await p.waitForSelector('.speaking');await p.getByText('▶ Go!').click();await p.waitForFunction(()=>clips[2][0].didEnd&&!document.querySelector('.speaking'));
await p.waitForTimeout(1100);assert.match(await p.locator('.clock').innerText(),/0:01|0:02/);assert.equal(await p.locator('.speaking').count(),0);
console.log('Stop, Back, Go passed');await p.close()
const host=await ctx.newPage();
await host.setViewportSize({width:2060,height:2060});
await host.goto(url+'/index.html');
await host.evaluate(()=>{
 document.body.innerHTML='';
 for(let i=0;i<4;i++){
 const f=document.createElement('iframe');f.name='game'+i;
 f.style.cssText='position:absolute;top:'+Math.floor(i/2)*1024+'px;left:'+i%2*1024+'px;width:'+(i%2?768:1024)+'px;height:'+(i%2?1024:768)+'px;border:0';
 document.body.appendChild(f)}
});
async function run(start){
 const page=host.frame({name:'game'+start});

 await menu(page);
 // Plays in real time. node story-playback.cjs 32 starts at the 33rd story.
 for(let i=start+4*Math.floor((Number(process.argv[2])||0)/4);i<stories.length;i+=4){
 await page.locator('.sr-tab').nth(Math.floor(i/8)).click()
 await page.locator('.story-card[data-index="'+i+'"]').click()
 if(await page.locator('.words-go').count())await page.locator('.words-go').click();
 await page.evaluate(i=>{
 const story=GAME_DATA.stories[i],spans=[...document.querySelectorAll('.rw')];
 const marks=STORY_TIMINGS['audio/story/'+story.id+'.mp3'];
 if(spans.length!==marks.length||spans.map(s=>s.textContent).join(' ')!==story.text)throw Error(story.id)
 window.result={id:story.id,expected:marks.length,indices:[],delta:[],hidden:0};
 window.obs=new MutationObserver(()=>{
 const j=spans.findIndex(el=>el.classList.contains('speaking'));if(j<0)return;
 const [src,begin]=clips.at(-1);
 result.indices.push(j);result.delta.push(Math.round((src.context.currentTime-begin)*1000-marks[j]));
 const rect=spans[j].getBoundingClientRect();
 const pane=document.querySelector('.passage').getBoundingClientRect()
 if(rect.top<pane.top-1||rect.bottom>pane.bottom+1)result.hidden++;
 });
 obs.observe(document.querySelector('.passage'),{subtree:true,attributeFilter:['class']})
 },i);
 await page.getByText('Hear it first').click();await page.waitForSelector('.speaking');await page.getByText('Hear it first').waitFor({timeout:90000});
 const r=await page.evaluate(()=>{obs.disconnect();return [result.id,result.expected,new Set(result.indices).size,Math.max(...result.delta),result.hidden,document.querySelectorAll('.speaking').length,document.querySelector('.clock').innerText]});
 console.log(r.join(' '));assert.equal(r[1],r[2]);assert.ok(r[3]<150,'Highlight delayed: '+r);assert.equal(r[4],0);assert.equal(r[5],0);assert.equal(r[6],'0:00');
 await page.locator('.read-screen .icon-btn').click()
 }

}
await Promise.all([0,1,2,3].map(run));assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
