// Check the entire story library against both 11-inch tablet orientations.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../docs');

(async () => {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'msedge', headless:true});
  try {
    const page = await browser.newPage({isMobile:true, hasTouch:true, serviceWorkers:'block',
      viewport:{width:1194,height:834}});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', route => {
      const file = path.resolve(root, new URL(route.request().url()).pathname.slice(1) || 'index.html');
      if (!file.startsWith(root+path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
      return route.fulfill({path:file});
    });
    await page.goto('http://localhost/');
    await page.evaluate(async () => {
      const s = WordForge.state;
      s.settings.unlockAll = true;
      for (const story of GAME_DATA.stories) {
        s.reads[story.id] = {best:58, runs:[{wpm:58,miss:0,sec:60,t:Date.now()}]};
      }
      [...document.querySelectorAll('.sky-link')].find(b => b.textContent.includes('Stories')).click();
      await document.fonts.ready;
    });
    const failures = [];
    for (const [width,height,full] of [[1194,834,true],[834,1194,true],[1210,834,true],[834,1210,true],
                                      [1194,735,true],[1024,768,true],[768,1024,true],[600,720,false]]) {
      await page.setViewportSize({width,height});
      const result = await page.evaluate(async () => {
        const results = [], get = selector => document.querySelector(selector);
        function measure() {
          const pane = get('.passage');
          const rect = pane.getBoundingClientRect();
          const words = Array.from(pane.children, word => {
            const r = word.getBoundingClientRect();
            return [r.left,r.top,r.width,r.height];
          });
          return {font:getComputedStyle(pane).fontSize,words:JSON.stringify(words),
            overflow:pane.scrollHeight-pane.clientHeight,wide:pane.scrollWidth-pane.clientWidth,
            clipped:rect.top<0 || rect.bottom>innerHeight || get('.read-actions').getBoundingClientRect().bottom>innerHeight+1};
        }
        for (const [i,story] of GAME_DATA.stories.entries()) {
          const observe = innerWidth===1194 && innerHeight===834 && story.id==='egg';
          if (observe) WordForge.state.reads[story.id].runs[0].sec = 1;
          document.querySelectorAll('.sr-tab')[Math.floor(i/8)].click();
          get('[data-story="'+story.id+'"]').click();
          get('.words-go')?.click();   // true stories show key words first
          const ready = measure();
          get('.read-actions .btn:not(.secondary)').click();
          const timed = measure();
          const ghosts = document.querySelectorAll('.ghost-track').length;
          const errors = [];
          if (ready.words!==timed.words || ready.font!==timed.font) errors.push('moved');
          if (ghosts!==1 || get('.speaking')) errors.push('ghost/highlight');
          if (observe) {
            await new Promise(resolve=>setTimeout(resolve,3000));
            if (!get('.ghost-done') || measure().words!==ready.words) errors.push('moved after ghost finished');
          }
          if (timed.wide || timed.clipped) errors.push('clipped');
          if (timed.overflow) {
            const pane = get('.passage');
            pane.scrollTop = pane.scrollHeight;
            if (pane.lastElementChild.getBoundingClientRect().bottom>pane.getBoundingClientRect().bottom) errors.push('unreachable');
          }
          results.push({id:story.id,font:story.words&&timed.font==='30px'?'35px':timed.font,   // true stories, Block Party and Silly Street: 30px by design
            overflow:timed.overflow,errors});
          get('.read-screen .icon-btn').click();
        }
        return results;
      });
      assert.equal(result.length,56);
      // 11-inch iPad, full screen: nothing scrolls. On smaller windows only the 100-word stories may.
      const roomy = width*height >= 1194*834;
      const long = new Set(['skysail','unlucky','picture','dolphin','stormtrack','mixup','raptor','machine',
        'diamonds','obsidian','spaghetti','ocean','churchill','makegame','surtsey','mars',
        'creeper','firstnight','mcstart','grandma','denmark','digdown','farlands','roof',
        'goatbus','petrock','catpizza','libdragon','duckhats','toaster','gravel','goldfish']);
      const fonts = [...new Set(result.map(r=>r.font))];
      const scroll = result.filter(r=>r.overflow>0);
      console.log(width,height,fonts.join(','),scroll.length,'scrolling, worst overflow',Math.max(...result.map(r=>r.overflow)));
      if (fonts.length!==1 || fonts[0]!=='35px' || (full && scroll.some(r=>roomy || !long.has(r.id)))) failures.push({width,height,fonts,scroll});
      failures.push(...result.filter(r=>r.errors.length));
    }
    assert.deepEqual(errors,[]);
    assert.equal(failures.length,0,JSON.stringify(failures.slice(0,4)));
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e);process.exitCode=1; });
