// Speed Reads presentation and milestones. The timer, score and rewards live in game.js.
window.ReadWorlds = (() => {
  'use strict';
  const worlds = [
    { id: 'sky', title: 'Sky Library', cup: 'Sky Cup', prize: 'Winged Book', symbol: 'book' },
    { id: 'race', title: 'Ghost Grand Prix', cup: 'Grand Prix Cup', prize: 'Turbo Bolt', symbol: 'bolt' },
    { id: 'dragon', title: 'Dragon Quest', cup: 'Dragon Cup', prize: 'Dragon Gem', symbol: 'gem' },
    { id: 'cove', title: 'Crystal Cove', cup: 'Crystal Cup', prize: 'Crystal Shell', symbol: 'shell' },
    { id: 'facts', title: 'Fact Finders', cup: 'Explorer Cup', prize: 'Golden Compass', symbol: 'compass' },
    { id: 'blocks', title: 'Block Party', cup: 'Block Cup', prize: 'Golden Block', symbol: 'cube' },
    { id: 'silly', title: 'Silly Street', cup: 'Silly Cup', prize: 'Golden Banana', symbol: 'smile' }
  ];
  const groups = [
    ['lake','rain','snow','picnic','knight','farm','moon','coin'],
    ['garden','hawk','bear','city','jungle','jump','quick','butterfly'],
    ['chef','egg','kite2','space','puzzle','snowday','gamenight','turtle'],
    ['skysail','unlucky','picture','dolphin','stormtrack','mixup','raptor','machine'],
    ['diamonds','obsidian','spaghetti','ocean','churchill','makegame','surtsey','mars'],
    ['creeper','firstnight','mcstart','grandma','denmark','digdown','farlands','roof'],
    ['goatbus','petrock','catpizza','libdragon','duckhats','toaster','gravel','goldfish']
  ];
  const stories = groups.flat();
  const supports = items => items?.length === stories.length && stories.every(id => items.some(s=>s.id===id));
  const number = story => stories.indexOf(story.id);
  const world = story => Math.floor(number(story) / 8);
  const valid = r => Number.isFinite(r.wpm) && r.wpm >= 0 && r.wpm <= 250;
  const accurate = (miss, length) => Number.isInteger(miss) && miss >= 0 && miss * 20 <= length;

  // Derive awards without rewriting old saves. Remember the evidence before
  // game.js rolls the last 20 scores forward. The first score sets a baseline.
  function progress(record, length) {
    const runs = (record?.runs || []).filter(valid);
    const count = Math.max(record?.readCount || 0, runs.length);
    let improved = record?.accurateBest;
    if (improved === undefined) {
      improved = false;
      let best = null;
      for (const run of runs.slice().reverse()) {
        if (best !== null && run.wpm > best && accurate(run.miss, length)) improved = true;
        best = Math.max(best ?? 0, run.wpm);
      }
      // With a truncated history a faster lifetime record can predate this entire window.
      if (record?.best > best && runs.length === 20) improved = false;
    }
    // Each star counts on its own: one read, a beaten best, three reads
    const stars = Number(count > 0) + Number(!!improved) + Number(count >= 3);
    return { count, improved, stars: Math.max(stars, record?.kept || 0) };
  }
  function remember(record, length, wpm, miss) {
    if (!valid({ wpm })) return;
    const prev = progress(record, length);
    record.readCount = prev.count + 1;
    record.accurateBest = prev.improved || (prev.count > 0 && wpm > record.best && accurate(miss, length));
  }
  function catalog(data, state, unlocked) {
    const list = stories.map((id, i) => {
      const story = data.stories.find(s => s.id === id);
      const r = state.reads[id];
      return { story, i, best: r?.best || 0, last: r?.runs?.[0]?.t || 0,
        ...progress(r, story.text.trim().split(/\s+/).length) };
    });
    const total = list.reduce((sum, s) => sum + s.stars, 0);
    for (const entry of list) {
      entry.cost = entry.i * 2;
      entry.open = unlocked(entry.story.minLevel) || entry.count > 0 || entry.stars > 0 || (entry.cost > 0 && total >= entry.cost);
    }
    const read = groups.map((ids, i) => list.slice(i*8, i*8+8).filter(s => s.count > 0).length);
    return { list, total, read };
  }
  const paths = {
    home:'<path d="M2 13 16 2l14 11v2h-4v14h-7V18h-6v11H6V15H2Z"/>',
    lock:'<path d="M6 13h20v16H6Z"/><path d="M10 13V9a6 6 0 1 1 12 0v4" stroke-width="4" fill="none"/><circle cx="16" cy="20" r="2.5" fill="#332146" stroke="none"/>',
    star:'<path d="m16 2 4.3 8.9L30 12.3l-7 6.9 1.7 9.8L16 24.4 7.3 29 9 19.2l-7-6.9 9.7-1.4Z"/>',
    book:'<path d="m3 6 13 3 13-3v18l-13 3-13-3Z"/><path d="M16 10v16M6 10l6 2M20 12l6-2" stroke="#714121" fill="none"/>',
    bolt:'<path d="M16 2h12L18 13h8L8 30l5-13H5Z"/>',
    gem:'<path d="M7 5h18l6 9-15 16L1 14Z"/><path d="m7 5 4 9 5 16 5-16 4-9M1 14h30" stroke="#115876" fill="none"/>',
    shell:'<path d="M16 28 3 17a13 12 0 0 1 26 0Z"/><path d="M16 28V6M16 28 9 8M16 28l7-20" stroke="#0f4a7a" fill="none"/>',
    compass:'<circle cx="16" cy="16" r="13" fill="none" stroke-width="4"/><path d="m22 9-4 9-8 5 4-9Z"/>',
    cube:'<path d="M16 2 29 9v14L16 30 3 23V9Z"/><path d="M3 9l13 7 13-7M16 16v14" stroke="#0f3d1c" fill="none"/>',
    smile:'<circle cx="16" cy="16" r="13"/><path d="M8 18q8 12 16 0ZM11 10v3M21 10v3" stroke="#5a1a52" stroke-width="3" fill="#fff"/>',
    chart:'<path d="M3 17h5v11H3zM13 10h5v18h-5zM23 3h5v25h-5z"/>',
    back:'<path fill="none" stroke-width="5" d="M27 16H5M15 6 5 16l10 10"/>',
    cup:'<path d="M8 3h16v7q0 8-6 10v5h5v4H9v-4h5v-5q-6-2-6-10Z"/><path d="M8 6H2q0 10 9 10M24 6h6q0 10-9 10" fill="none" stroke-width="3"/>'
  };
  const icon = (h, name) => h('span', {class:'sr-icon sr-'+name, 'aria-hidden':'true',
    html:'<svg viewBox="0 0 32 32" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>'});
  function stars(h, count) {
    return h('span',{class:'sr-stars','aria-label':count+' of 3 stars'},[1,2,3].map(n=>{
      const star=icon(h,'star');
      if(n>count)star.classList.add('empty');
      return star;
    }));
  }
  function art(h, i) {
    const pos = (i%4)*100/3+'% '+(Math.floor(i%8/4)*100)+'%';
    return h('span', {class:'sr-art','aria-hidden':'true',style:'background-position:'+pos});
  }
  function theme(app, i, page) {
    app.dataset.read = worlds[i].id;
    app.dataset.page = page;
  }
  const summary = (h, info, i) => h('span', {class:'sr-count'}, icon(h,'cup'), info.read[i]+'/8');
  let selected = null;
  function library({ app, h, state, data, unlocked, play, home, adventure, header, comics }) {
    const info = catalog(data, state, unlocked);
    const {list, total, read} = info;
    const suggest = items => items.filter(s=>s.count && s.stars<3).sort((a,b)=>b.last-a.last)[0]
      || items.find(s=>s.open && !s.count) || items.find(s=>s.open) || items[0];
    const feature = h('section',{class:'sr-feature','aria-live':'polite'});
    const shelf = h('div',{class:'sr-shelf'});
    const tabs = h('nav',{class:'sr-tabs','aria-label':'Story worlds'});
    const button = (cls, label, onclick, ...content) => h('button',{class:'sr-'+cls, 'aria-label':label, onclick},content);
    const awards = () => {
      const dismiss = () => dialog.close ? dialog.close() : dialog.remove();
      const close = button('primary','Back to stories',dismiss,'Back to stories');
      const dialog=h('dialog',{class:'sr-dialog','aria-label':'My reading progress'},
        button('dismiss','Close',dismiss,'×'),
        h('h2',null,'My story stars · '+total+' / '+stories.length*3),
        h('div',{class:'sr-rules'},['Finish a timed read.','Beat your best with at least 95% correct.','Read it 3 times, on any days.'].map(t=>h('div',null,h('span',{class:'sr-stars'},icon(h,'star')),t))),
        h('p',null,'You can earn them in any order. Story stars open stories early. Read all 8 in a world to win its cup and badge.'),
        h('div',{class:'sr-awards'},worlds.map((w,i)=>h('div',{class:read[i]===8?'earned':''},
          h('div',{class:'sr-medal'},icon(h,w.symbol)),h('b',null,w.cup),summary(h,info,i),
          h('small',null,(read[i]===8?'Collected · ':'Win the ')+w.prize)))),
        header?.() || '',close);
      dialog.addEventListener('close',()=>dialog.remove(),{once:true});
      app.append(dialog);
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open','');
    };
    function choose(i) {
      selected=i;
      const entry=list[i], {story,open,count,best}=entry, w=world(story);
      theme(app,w,'library');
      const hint = open ? (count ? 'Best '+best+' WPM · '+count+(count===1?' read':' reads') : story.text.split(/\s+/).length+' words')
        : 'Reach '+data.levels[story.minLevel].title+(entry.cost?' or earn '+entry.cost+' story stars':' in Adventure');
      const next = window.StoryScore?.pay(count + 1);
      const start = () => { if(open)play(story); };
      const label=count?'Read again':'Read story';
      feature.replaceChildren(h('div',{class:'sr-box'},
        h('div',{class:'sr-cover'},art(h,i)),
        h('div',{class:'sr-copy'}, h('h2',null,story.title), stars(h,entry.stars),
          h('div',{class:'sr-hint'},hint, open && next && count < 3 ? h('div',{class:'sr-next'},'Next read: '+next.blocks+' 🧱'+(next.silver?' + Silver Chest':'')) : ''),
          open ? button('primary',label,start,label) : button('primary','Adventure',()=>{selected=null;adventure();},'Adventure'))));
      for(const card of shelf.children)card.setAttribute('aria-pressed',String(Number(card.dataset.index)===i));
    }
    function openWorld(w, focus) {
      const section=list.slice(w*8,w*8+8);
      tabs.replaceChildren(...worlds.map((item,i)=>{
        const tab=button('tab',item.title,()=>openWorld(i),icon(h,item.symbol),item.title,summary(h,info,i));
        tab.setAttribute('aria-pressed',String(w===i));
        return tab;
      }));
      shelf.replaceChildren(...section.map(({story,i,stars:earned,open})=>{
        const card=h('button',{class:'story-card'+(open?'':' locked'),'data-index':i,'data-story':story.id,
          'aria-label':story.title+', '+(open?earned+' stars':'locked'),
          onclick:()=>{if (open) play(story); else choose(i);}},
          art(h,i),h('span',{class:'story-title'},story.title),open?stars(h,earned):icon(h,'lock'));
        return card;
      }));
      choose(focus ?? suggest(section).i);
    }
    const first=selected ?? suggest(list).i;
    const starCount=button('progress','My stars and charts',awards,icon(h,'star'),total+'/'+stories.length*3,icon(h,'chart'));
    app.append(h('div',{class:'sr-library'},
      h('header',null,button('homebtn','Home',()=>{selected=null;home();},icon(h,'home')),h('h1',null,'Stories'),
        comics ? h('div',{class:'sr-right'},button('comics','Comics',()=>{selected=null;comics();},'Comics'),starCount) : starCount),
      tabs,feature,shelf));
    openWorld(Math.floor(first/8),first);
  }
  function reading(app, h, story, round, back, clock, passage, record) {
    selected=number(story);
    theme(app, world(story),'story');
    back.setAttribute('aria-label','Back to stories');
    back.replaceChildren(icon(h,'back'));
    const screen=passage.parentElement;
    screen.querySelector('.home-top').replaceWith(h('header',null,back,
      h('h2',null, story.title,h('small',null,'Read '+round+' of 3')),clock));
    screen.querySelector(':scope > h2').remove();
    passage.tabIndex=0;
    passage.setAttribute('aria-label',story.title);
    if (record?.runs?.[0]?.sec) {
      passage.before(h('div',{class:'sr-ready'},stars(h,progress(record,passage.children.length).stars),'Best '+record.best+' WPM'));
    }
  }
  function race(passage) {
    passage.scrollTop=0;
    const screen=passage.parentElement;
    screen.querySelector('.sr-ready')?.remove();
    const marker=screen.querySelector('.ghost-icon');
    if(marker)marker.innerHTML='<svg viewBox="0 0 40 40"><path fill="#c6f9ff" stroke="#36a4ec" stroke-width="2" d="M4 35V19a16 16 0 1 1 32 0v16l-8-5-8 5-8-5Z"/><path stroke="#174982" stroke-width="4" stroke-linecap="round" d="M14 16v4m12-4v4"/></svg>';
  }
  function finish({app,h,info,story,wpm,miss,words,gain,bonus,silver,isBest,prevBest,rushed,quiz,ghost,chart,again,done,newCup}) {
    const w=world(story), entry=info.list[number(story)];
    const title=isBest && prevBest?'New best!':!prevBest?'First score!':rushed?'So fast!':'Great reading!';
    theme(app,w,'finish');
    const panel=h('section',{class:'sr-result'},
      h('h2',null,title),stars(h,entry.stars),
      h('div',{class:'big-score'},wpm,h('small',null,' WPM')),
      h('div',{class:'sr-accuracy'},Math.round((words-miss)*1000/words)/10+'% accuracy · '+miss+' missed'),
      rushed ? h('small', null, 'Get 95% of the words right to make it your new best') : !isBest && prevBest ? h('small', null, 'Best '+prevBest+' WPM') : '',
      quiz || '',
      h('div',{class:'sr-reward'},'+'+gain+' blocks'+(bonus?'  +  Wood Chest':'')+(silver?'  +  Silver Chest':''),
        newCup?h('div',null,icon(h,'cup'),' ',worlds[w].cup+' + '+worlds[w].prize):''),
      ghost || '',h('div',{class:'sr-actions'},again || '',done));
    done.textContent='Stories';
    app.append(h('div',{class:'sr-finish'},panel),chart || '');
  }
  return {library, reading, race, finish, stars, progress, remember, catalog, theme, world, supports};
})();
