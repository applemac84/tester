const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
try{
    const p=await b.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'}),root=path.resolve(__dirname,'../docs'),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,u.pathname.slice(1)||'index.html');return f.startsWith(root+path.sep)&&fs.existsSync(f)?r.fulfill({path:f}):r.abort()})
    await p.goto('http://localhost/')
    await p.waitForSelector('.sky-home')
    await p.evaluate(()=>{Object.assign(WordForge.state,{bank:4273,dash:{best:18},silly:{best:9},action:{run:{best:24},grid:{best:16},cross:{best:12}},arcade:{day:WordForge.dayKey(),rounds:2}});WordForgeExtras.showArcade()})
    await p.evaluate(()=>document.fonts.ready)
    for(const [width,height] of [[1194,834],[834,1194],[1024,768],[768,1024],[390,844]]){
    await p.setViewportSize({width,height})
    assert.equal(await p.locator('.arcade-game').count(),5)
    assert.deepEqual(await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,...[...document.querySelectorAll('.arcade-game')].filter(btn=>{let a=btn.querySelector('b').getBoundingClientRect(),b=btn.querySelector('.arcade-best').getBoundingClientRect();return a.right>b.left&&a.bottom>b.top}).map(el=>el.className)]),[width,height])
    }
    await p.setViewportSize({width:1194,height:834})
    for(const type of ['run','cross','grid','silly','dash']){
     const reduce = type === 'dash'
     await p.emulateMedia({reducedMotion:reduce ? 'reduce':'no-preference'})
     await p.locator('.arcade-game.'+type).tap()
     if(reduce) assert.equal(await p.locator('.comic-turn').count(),0)
     await p.waitForTimeout(500)
     assert.equal(await p.locator('.arcade').count(),0)
     assert.equal(await p.locator('.comic-turn').count(),0)
     const title = {run:/Word Run/i,cross:/Sky Crossing/i,grid:/Glitch Grid/i,silly:/silly.*make sense/i,dash:/Word Dash/i}
     assert.match(await p.locator('#app').innerText(), title[type])
     await p.evaluate(()=>WordForgeExtras.showArcade())
    }
    assert.deepEqual(errors,[])
    console.log('Arcade layouts, launches and reduced motion passed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
