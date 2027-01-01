const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge'})
try{
    const p=await b.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'}),root=path.resolve(__dirname,'../docs'),errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('**/*',r=>{const u=new URL(r.request().url()),f=path.resolve(root,u.pathname.slice(1)||'index.html');return f.startsWith(root+path.sep)&&fs.existsSync(f)?r.fulfill({path:f}):r.abort()})
    await p.goto('http://localhost/')
    await p.waitForSelector('.sky-home')
    const open = (id,hp) => p.evaluate(([id,hp])=>{
      WordForge.state.giants = hp ? {[id]:{hp,secs:9,repairs:1}} : {}
      WordForgeExtras.showGiant(id)
    }, [id,hp])
    const shot = async name => {
      if(process.env.SHOTS) await p.screenshot({path:path.join(process.env.SHOTS,name+'.jpg'),quality:88})
    }
    await p.setViewportSize({width:1194,height:834})
    for(const {id,name} of await p.evaluate(()=>WordForgeExtras.giants)){
      await open(id)
      await p.waitForSelector('.issue-skip')
      assert.equal(await p.locator('.giant-go').isVisible(),false)
      if(id==='sky') await p.waitForSelector('.issue.ready')
      else await p.locator('.issue-skip').tap()
      assert.equal(await p.innerText('.reveal b'),name)
      assert.deepEqual(await p.evaluate(()=>WordForge.state.giants),{})
      await shot('issue-'+id)
    }
    await p.emulateMedia({reducedMotion:'reduce'})
    await open('space')
    assert.equal(await p.locator('.issue-skip').isVisible(),false)
    await p.emulateMedia({reducedMotion:'no-preference'})
    // Exercise the largest build and sentence from the full curriculum.
    await p.evaluate(()=>{
      const levels=WordForge.levels
      const longest=(items,size)=>items.sort((a,b)=>size(b)-size(a))[0]
      const word=longest(levels.flatMap(l=>l.forge),w=>w.split(/[-|]/).length)
      const gap=longest(levels.flatMap(l=>l.signals),q=>q.text.length)
      for(const l of levels.slice(8,15)) l.forge=[word]
      for(const l of levels.slice(31,39)) l.signals=[gap]
    })
    for(const [hp,id] of [[840,'space'],[520,'space'] /* not its special move; see giant-rules.cjs */,[240,'neon']]){
      await open(id,hp)
      assert.equal(await p.locator('.issue-skip').isVisible(),false)
      await p.locator('.giant-go').tap()
      await p.waitForSelector('.giant-area :is(.slots,.giant-targets)')
      for(const [width,height] of [[1194,834],[834,1194],[1024,768],[768,1024]]){
        await p.setViewportSize({width,height})
        await p.waitForTimeout(120)
        await shot('round-'+hp+'-'+width)
        const clipped=await p.evaluate(()=>[...document.querySelectorAll('.giant-area button,.giant-area .slot-box,.giant-sentence')].filter(el=>{
          const r=el.getBoundingClientRect(),a=document.querySelector('.giant-area').getBoundingClientRect()
          return r.left<a.left-1||r.top<a.top-1||r.right>a.right+1||r.bottom>a.bottom+1
        }).map(el=>el.className))
        assert.deepEqual(clipped,[],id+' '+width+' '+clipped)
      }
    }
    await open('neon',240)
    await shot('resume')
    assert.deepEqual(errors,[])
    console.log('Six issues, skip, reduce motion, resume and three battle layouts passed')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
