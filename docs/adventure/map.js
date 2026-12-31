/* Word Forge Adventure. Coordinates use the panorama's
   1942 x 809 artboard. Each stop is the ground beneath the characters. */
window.ForgeAdventure = (() => {
  'use strict';
  const worlds = [
    { name:'Sky Islands', art:'sky', start:0, vehicle:0, line:'Cross the sky bridges', prize:'Ice • Owl • Ice Storm',
      loot:['skin:ice','pet:owl','aura:frost'], points:[[135,553],[350,362],[602,558],[802,327],[1061,545],[1308,307],[1555,516],[1789,307]] },
    { name:'Star Quest', art:'space', start:8, vehicle:1, line:'Blast off to the stars', prize:'Nova • Alien • Solar Crown',
      loot:['skin:nova','pet:alien','aura:solar'], points:[[204,581],[436,290],[709,585],[966,275],[1196,573],[1467,291],[1710,578]] },
    { name:'Wild Rail Run', art:'rail', start:15, vehicle:2, line:'All aboard for Triple Tower', prize:'Sunset • Wolf • Fireworks',
      loot:['skin:sunset','pet:wolf','aura:sparks'], points:[[150,540],[368,369],[609,542],[830,355],[1076,549],[1307,375],[1550,541],[1785,331]] },
    { name:'Crystal Depths', art:'depths', start:23, vehicle:3, line:'Dive into the Sunken Sky Kingdom', prize:'Ocean • Moon Jelly • Tidal Wave',
      loot:['skin:ocean','pet:jelly','aura:splash'], points:[[143,598],[252,273],[491,501],[757,281],[1030,494],[1250,288],[1558,524],[1720,253]] },
    { name:'Neon Overdrive', art:'neon', start:31, vehicle:4, line:'Race the skyline to Mirror Mile', prize:'Circuit • Drone • Glow Bugs',
      loot:['skin:circuit','pet:drone','aura:glow'], points:[[218,550],[426,274],[651,551],[832,274],[1098,551],[1284,274],[1543,551],[1744,274]] },
    { name:'The Forgotten Wilds', art:'wilds', start:39, vehicle:5, line:'Follow the tracks to Titan Peak', prize:'Fossil • T-Rex • Lucky Leaves',
      loot:['skin:fossil','pet:trex','aura:lucky'], points:[[210,561],[397,326],[642,561],[832,326],[1097,561],[1268,326],[1555,561],[1716,326]] }
  ].filter(w=>w.start+w.points.length<=window.GAME_DATA.levels.length);
  const chapter = i => worlds.findIndex(w=>i>=w.start && i<w.start+w.points.length);
  const range = w => w.points.map((_,j) => w.start+j);
  const count = (w,s,levels) => range(w).filter(i=>s.bossWins[levels[i].id]).length;
  const position = (x,y) => 'left:'+x/19.42+'%;top:'+y/8.09+'%';
  // The last cell of the original sheet is the crown, not level 24.
  function sprite(i) {
    if(i>=23) {
      const w=worlds[chapter(i)], slot=i-w.start;
      return 'background-image:url(adventure/'+w.art+'-bosses.webp);background-size:400% 200%;background-position:'+(slot%4)*100/3+'% '+Math.floor(slot/4)*100+'%';
    }
    const cell=i===null?23:i;
    return 'background-position:'+(cell%6)*20+'% '+Math.floor(cell/6)*100/3+'%';
  }
  const bosses = new Image();
  bosses.src='adventure/monsters.webp';
  const sheets=worlds.map(w=>{
    if(w.start<23)return bosses;
    const sheet=new Image();sheet.src='adventure/'+w.art+'-bosses.webp';return sheet;
  });
  const picture = i => sheets[chapter(i)]?.naturalWidth && getComputedStyle(document.documentElement).getPropertyValue('--adventure-ready')
    ? '<div class="am-monster" style="'+sprite(i)+'"></div>' : '';
  // Derive trophies from the same level IDs as the Vault. Never replace owned
  // copies or keep a separate unlock list. This also credits pre-map wins.
  function credit(s,levels) {
    for (const w of worlds) {
      if (count(w,s,levels)===w.points.length) {
        for (const id of w.loot) if (!s.collection[id]) s.collection[id]=1;
      }
    }
  }
  function won(i,s,levels,loot) {
    const w=worlds[chapter(i)];
    if(!w)return;
    if (s.bossWins[levels[i].id]===1 && count(w,s,levels)===w.points.length) {
      credit(s,levels);
      loot.push('🏆 '+w.name+' • '+w.prize);
    }
  }
  function mount({app,h,state:s,levels,patternLabel,unlocked,sound,home,fallback,changeMode,giant,play,camp,fight,loot,house,focus,victory}) {
    if(chapter(levels.length-1)<0)return fallback();
    const el=(cls,...kids)=>h('div',{class:'am-'+cls},...kids);
    const btn=(cls,label,fn,...kids)=>h('button',{class:'am-'+cls,'aria-label':label,
      onclick:()=>{sound();fn()}},...kids);
    const vehicle=n=>h('span',{class:'am-rider v'+n,'aria-hidden':true});
    const monster=n=>h('span',{class:'am-monster',style:sprite(n),'aria-hidden':true});
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visits={};
    const available=i=>unlocked(i)||!!s.completed[levels[i].id]||!!s.battles[levels[i].id]||!!s.bossWins[levels[i].id];
    function recommended(w) {
      const ids=range(w).filter(available);
      return ids.find(i=>s.battles[levels[i].id]) ??
        ids.find(i=>!s.completed[levels[i].id]) ??
        ids.find(i=>!s.bossWins[levels[i].id]) ?? ids[ids.length-1] ?? w.start;
    }
    const pending=levels.findIndex(l=>s.battles[l.id]);
    const next=levels.findIndex((l,i)=>available(i)&&!s.completed[l.id]);
    const current=pending>=0?pending:next>=0?next:levels.length-1;
    const onward=Number.isInteger(victory) && victory+1<levels.length && unlocked(victory+1) &&
      !s.completed[levels[victory+1].id] ? victory+1 : null;
    let selected=focus??victory??current;
    let world=worlds[chapter(selected)], nodes=[], traveller, route, scene, version=0;
    const root=h('main',{class:'am','aria-label':'Adventure'});
    const viewport=el('viewport');
    const title=btn('ribbon','Choose a chapter',menu);
    const counter=btn('score','Crowns and chapter prizes',menu);
    const mode=btn('mode','Change reading mode',()=>changeMode(selected));
    const replay=btn('replay','Replay reading level',()=>{if(available(selected)) play(selected)},'↻ Replay level');
    const launch=btn('play','Play',start);
    const arrow=(dir,fn,label)=>btn('arrow '+(dir<0?'prev':'next'),label,fn,dir<0?'‹':'›');
    const turn=d=>change((worlds.indexOf(world)+d+worlds.length)%worlds.length);
    const left=arrow(-1,()=>step(-1),'Previous stop'), right=arrow(1,()=>step(1),'Next stop');
    const top=el('header',el('nav',btn('home','Home',home,'←'),btn('chapters','All chapters',menu,'Chapters')),
      el('heading',arrow(-1,()=>turn(-1),'Previous chapter'),title,arrow(1,()=>turn(1),'Next chapter')),counter);
    const giantSlot=el('giant');   // this chapter's giant boss (giant.js)
    const bottom=el('footer',mode,giantSlot,launch);
    root.append(viewport,top,left,right,bottom,replay);
    const vehicles=['sub','kart','jeep'];
    const images=['monsters','rivet',...worlds.flatMap(w=>w.vehicle<3?[w.art+'-map']:
      [w.art+'-map',w.art+'-bosses',vehicles[w.vehicle-3]])].map(name=>{
      const img=new Image();
      img.onerror=()=>{if(root.isConnected)fallback()};
      img.src='adventure/'+name+'.webp';
      return img;
    });
    app.append(root);
    function updateMode(){
      mode.textContent=s.settings.mode==='solo'?'🙋 Solo':'👥 Together';
      mode.setAttribute('aria-label',mode.textContent+' • Change reading mode');
    }
    function start(){
      if(!available(selected)){
        if (chapter(current)!==chapter(selected)) change(chapter(current),current);
        else select(current,true);
        return;
      }
      const id=levels[selected].id;
      if(s.battles[id]) camp(selected);
      else if(s.completed[id] && !s.bossWins[id]) fight(selected);
      else play(selected);
    }
    function step(d){
      const dest=selected+d;
      if(!levels[dest])return;
      if(chapter(dest)!==chapter(selected)) change(chapter(dest),dest);
      else select(dest,true);
    }
    function center(smooth=false){
      const x=world.points[selected-world.start][0]/1942;
      viewport.scrollTo({left:scene.offsetWidth*x-viewport.clientWidth/2,behavior:smooth&&!reduce?'smooth':'auto'});
    }
    function change(c,force) {
      const target=worlds[c];
      const remembered=visits[target.art];
      selected=force??remembered??recommended(target);
      world=target;
      draw(true);
    }
    function travel(from,to) {
      const local=i=>world.points[i-world.start];
      const dir=Math.sign(to-from);
      const steps=[local(from)];
      for(let n=from;n!==to;n+=dir){
        const [x,y]=local(n),[u,v]=local(n+dir);
        steps.push([(x+u)/2, (y+v)/2+(world.vehicle===1?-64:25)],[u,v]);
      }
      const flip=dir<0&&world.vehicle!==0?' scaleX(-1)':'';
      traveller.getAnimations().forEach(a=>a.cancel());
      traveller.animate(steps.map(([x,y],j)=>({
        left:x/19.42+'%',top:y/8.09+'%',
        transform:'translate(-50%,-88%)'+(j===steps.length-1?'':flip)+' rotate('+(j%2?dir*-9:0)+'deg)'
      })),{duration:Math.min(1500,350+Math.abs(to-from)*190),easing:'ease-in-out'});
    }
    function select(i,animate){
      const was=selected;
      selected=i;
      const l=levels[i], id=l.id, point=world.points[i-world.start];
      visits[world.art]=i;
      nodes.forEach((node,j)=>node.setAttribute('aria-pressed',String(j===i-world.start)));
      traveller.style.cssText=position(...point);
      if(animate&&!reduce&&i!==was) travel(was,i);
      left.disabled=i===0;right.disabled=i===levels.length-1;
      const open=available(i);
      replay.hidden=!open || !(s.battles[id] || (s.completed[id] && !s.bossWins[id]));
      const action=!open?'Back to '+levels[current].title:s.battles[id]?'Resume '+l.boss.name:s.completed[id]&&!s.bossWins[id]?'Fight '+l.boss.name:(s.bossWins[id]?'Replay ':'Play ')+l.title;
      launch.setAttribute('aria-label',action);
      launch.replaceChildren(h('span',{class:'am-triangle'}),h('span',null,action,
        h('small',null,open ? patternLabel(l)+'   •   '+l.boss.name : '🔒 Finish '+levels[i-1].title+' first')));
      center(animate);
    }
    function draw(transition){
      const token=++version, c=worlds.indexOf(world);
      root.dataset.art=world.art;
      giantSlot.replaceChildren(giant?.(c)||'');
      title.replaceChildren(h('small',null,'CHAPTER '+(c+1)+'  /  '+worlds.length),world.name);
      counter.replaceChildren(monster(null),levels.filter(l=>s.bossWins[l.id]).length+' / '+levels.length);
      scene=el('scene');
      scene.style.backgroundImage='url(adventure/'+world.art+'-map.webp)';
      viewport.replaceChildren(scene);
      if(c===1||c>=3){
        route=document.createElementNS('http://www.w3.org/2000/svg','svg');
        route.setAttribute('viewBox','0 0 1942 809');
        route.setAttribute('preserveAspectRatio','none');
        const path=document.createElementNS(route.namespaceURI,'path');
        path.setAttribute('d',world.points.map(([x,y],j)=>{
          if(!j)return 'M '+x+' '+y;
          if(c<4)return 'S '+(x-120)+' '+(y-20)+' '+x+' '+y;
          const [px,py]=world.points[j-1];
          return 'C '+(px+140)+' '+py+' '+(x-140)+' '+y+' '+x+' '+y;
        }).join(' '));
        route.append(path);scene.append(route);
      }
      for(let p=0;p<16;p++){
        const speck=el('glint');
        speck.style.cssText=position(40+p*122,100+(p*247)%614)+';animation-delay:-'+p*.71+'s';
        scene.append(speck);
      }
      if(c===0)world.points.forEach(([x,y],i)=>{
        const fall=el('fall');
        fall.style.cssText=position(x+[65,65,46,47,67,60,53,67][i],y+31);
        scene.append(fall);
      });
      if(c===1)scene.append(el('meteor'));
      nodes=range(world).map((i,j)=>{
        const l=levels[i], won=!!s.bossWins[l.id], pending=!!s.battles[l.id]||s.completed[l.id]&&!won;
        const open=available(i);
        const node=btn('stop',(open?'':'Locked • ')+l.title+' • '+l.boss.name+(won?' • Crown earned':''),()=>{
          if(selected===i)start();else select(i,true);
        }, el('ring'),monster(won?null:i),
           h('span',{class:'am-label'},h('b',null,open?String(i+1):'🔒'),l.title,pending?h('em',null,'⚔'):won?h('em',null,'✓'):null));
        node.style.cssText=position(...world.points[j]);
        node.classList.toggle('won',won);
        node.classList.toggle('locked',!open);
        const medal=window.Medals?.best(s,l.id)??null;
        if(medal===0){
          node.classList.add('perfect');
          node.append(h('span',{class:'am-perfect',html:Medals.svg(0)}));
        }
        if(medal!==null)node.setAttribute('aria-label',node.getAttribute('aria-label')+' • '+Medals.name(medal));
        if(s.completed[l.id])node.append(h('span',{class:'am-stars'},medal?h('i',{html:Medals.svg(medal)}):null,
          '★'.repeat(Math.min(5,s.completed[l.id])),s.comebacks[l.id]?' 🏆':''));
        scene.append(node);return node;
      });
      traveller=el('traveller',vehicle(c));
      if(c===2)traveller.append(el('puff'));
      scene.append(traveller);
      select(selected,false);
      if(transition&&!reduce){
        const veil=btn('intro','Skip chapter intro',()=>veil.remove(),vehicle(c),
          h('strong',null,world.name),h('span',null,world.line),h('small',null,'Tap to skip'));
        root.append(veil);
        setTimeout(()=>{if(token===version)veil.remove()},1550);
      }
    }
    function menu(){
      const dialog=h('dialog',{class:'am-dialog','aria-label':'Chapters'});
      const close=()=>{dialog.close();dialog.remove()};
      dialog.addEventListener('cancel',close);
      dialog.append(el('menuhead',el('menutitle','Adventure',h('small',null,'🧱 '+s.bank+' blocks   •   '+levels.filter(l=>s.completed[l.id]).length+' / '+levels.length+' levels')),
        btn('close','Close chapters',close,'×')));
      const cards=worlds.map((w,i)=>{
        const n=count(w,s,levels), finish=levels[w.start+w.points.length-1];
        const card=btn('card',w.name,()=>{close();if(world!==w)change(i);else center(true)},
          el('art',vehicle(i)),h('small',null,'CHAPTER '+(i+1)+'   •   '+(w.start+1)+'–'+(w.start+w.points.length)),
          h('strong',null,w.name),el('finale',monster(w.start+w.points.length-1),finish.boss.name),
          el('meter',h('div',{style:'width:'+100*n/w.points.length+'%'})),
          h('span',null,n===w.points.length?'🏆 Trophy earned':'👑 '+n+' / '+w.points.length+' crowns'),
          window.Medals?h('span',{class:'am-perfects'},h('i',{html:Medals.svg(0)}),Medals.perfect(s,range(w).map(j=>levels[j].id))+' / '+w.points.length+' perfect'):null,
          h('small',null,w.prize));
        card.firstChild.style.backgroundImage='url(adventure/'+w.art+'-map.webp)';
        card.setAttribute('aria-current',String(world===w));return card;
      });
      dialog.append(el('cards',cards),el('hint','Earn every crown in a chapter to win its trophy and gear.'),
        el('menufoot',btn('link','The Vault',()=>{close();loot()},'🎁 The Vault'),btn('link','My House',()=>{close();house()},'🏠 My House')));
      root.append(dialog);dialog.showModal();
    }
    updateMode();draw(false);
    const observer=new ResizeObserver(()=>center());
    observer.observe(viewport);
    if(onward!==null){
      const target=onward, origin=selected;
      setTimeout(()=>{
        if(!root.isConnected||selected!==origin||root.querySelector('dialog')||version!==1)return;
        if(chapter(target)!==chapter(selected))change(chapter(target),target);else select(target,true);
      },450);
    }
    return ()=>{images.forEach(img=>img.onerror=null);observer.disconnect();version++};
  }
  return {mount,picture,won,credit};
})();
