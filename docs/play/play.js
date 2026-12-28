// Rendering only. Level selection, scoring and saves belong to game.js.
window.ChapterPlay=(()=>{
  'use strict';
  const paths={
    home:'<path d="M3 13 16 2l13 11v2h-3v13h-7v-9h-6v9H6V15H3Z" fill="currentColor"/>',
    sound:'<path d="M2 12h6l7-7v22l-7-7H2Z" fill="currentColor"/><path d="M20 10q5 6 0 12M24 5q10 11 0 22"/>',
    hint:'<path d="M11 21C11 17 6 17 6 11a10 10 0 0 1 20 0c0 6-5 6-5 10Z" stroke="#ffb300" fill="#ffdf37"/><path d="M12 25h8m-6 4h4"/>'
  };
  function icon(name){
    return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+paths[name]+'</svg>';
  }
  function theme(app,index,screen){
    app.dataset.theme=index<8?'sky':index<15?'space':index<23?'forge':index<31?'depths':index<39?'neon':'wilds';
    app.dataset.screen=screen;
  }
  const creatures=new Image();
  creatures.src='play/creatures.webp';
  const critter=(h,seed)=>creatures.naturalWidth && h('div',{class:'creature sprite',style:'background-position:'+seed%3*50+'% '+(seed%6>=3?100:0)+'%','aria-label':'A creature'});
  // This small pose uses the same palette and equipment as the player's full-size Rivet.
  function runner(h,skin,pet,aura){
    const [head,shade,body,eye,ant]=skin.p;
    const actor=h('div',{class:'bot equipped','aria-label':'Rivet',html:`
      <svg viewBox="0 0 118 118" aria-hidden="true">
        <defs>
          ${skin.id==='rainbow'?'<linearGradient id="rb"><stop stop-color="#ff537a"/><stop offset=".35" stop-color="#ffd73b"/><stop offset=".65" stop-color="#57efc4"/><stop offset="1" stop-color="#9971ff"/></linearGradient>':''}
          <linearGradient id="glaze" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".65"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#401038" stop-opacity=".18"/></linearGradient>
        </defs>
        ${aura?'<g fill="'+aura.color+'">'+[0,45,90,135,225,270,315].map(n=>'<path transform="rotate('+n+' 60 62)" d="M60 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>').join('')+'</g>':''}
        <g stroke="#101a38" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
          <path d="M53 68Q29 58 3 80l16-1-4 11q19-13 38-11Z" fill="#ff3246"/>
          <path d="M54 87L38 99l-6-5m38-7 13 9-2 10" fill="none" stroke-width="13"/>
          <path d="M54 87L38 99l-6-5m38-7 13 9-2 10" fill="none" stroke="#506282" stroke-width="6"/>
          <path d="M26 87q-8 2-7 10l11 13 10-10Z M73 102l16-1q11 1 11 12l-27 1Z" fill="${head}"/>
          <rect x="44" y="63" width="34" height="30" rx="7" fill="${body}"/>
          <path d="M47 69h28v9H47Z" fill="#e92134"/>
          <path d="M59 82h9v6h-9Z" fill="${ant}" stroke="none"/>
          <path d="M47 76l-15 7m45-6 12-5" stroke-width="10"/>
          <g fill="${head}"><rect x="25" y="77" width="17" height="16" rx="5"/><rect x="84" y="65" width="18" height="17" rx="5"/></g>
          <g transform="rotate(-7 62 45)">
            <path d="M60 27V12" stroke-width="5"/><circle cx="60" cy="10" r="7" fill="${ant}"/>
            <rect x="27" y="22" width="71" height="49" rx="13" fill="${shade}"/>
            <rect x="33" y="22" width="65" height="46" rx="12" fill="${head}"/>
            <rect x="35" y="24" width="61" height="42" rx="10" stroke="none" fill="url(#glaze)"/>
            <rect x="42" y="30" width="50" height="31" rx="8" fill="#081830"/>
            <path d="M56 39v9m25-9v9" stroke="${eye}" stroke-width="6"/>
            <path d="M64 51q4 6 9 0" stroke="${eye}" fill="none"/>
            <rect x="23" y="37" width="12" height="16" rx="4" fill="${head}"/>
          </g>
        </g>
      </svg>`});
    if(pet)actor.append(h('span',{class:'pet'+(pet.base?' crowned':''),'aria-label':pet.name},pet.icon));
    if(aura)actor.style.setProperty('--aura',aura.color);
    return actor;
  }
  function progress(bridge,done,total){
    bridge.setAttribute('aria-valuenow',done);
    bridge.querySelector('.trail-count').textContent=done+' / '+total;
    const actor=bridge.querySelector('.bot');
    actor.style.left=(done/total*100)+'%';
    if(done && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      actor.querySelector('svg').animate?.([
        {transform:'none'}, {transform:'translateY(-12%) rotate(-7deg)'}, {transform:'none'}
      ],{duration:400,easing:'ease-out'});
    }
  }
  function bar(app){
    const home=app.querySelector('.icon-btn');
    home.setAttribute('aria-label','Home');home.innerHTML=icon('home');
    const bank=app.querySelector('.bank');
    if(bank)bank.firstChild.replaceWith(Object.assign(document.createElement('span'),{className:'block-cube'}));
    const dest=app.querySelector('.destination');
    if(dest){
      const bridge=dest.parentNode;
      bridge.setAttribute('role','progressbar');
      bridge.setAttribute('aria-label','Tasks completed on the way to '+dest.getAttribute('aria-label'));
      bridge.setAttribute('aria-valuemax',bridge.querySelectorAll('.slot').length);
      bridge.append(Object.assign(document.createElement('span'),{className:'trail-count'}));
    }
  }
  function fit(slots,pool){
    for(const row of [slots,pool]){
      if(!row)continue;
      let units=0;
      for(const cell of row.children){
        // Reserve space before the tile lands, even for whole roots like "graph".
        const letters=Math.max(Number(cell.dataset.letters)||0,cell.textContent.length);
        const w=row===slots ? Math.max(1,0.18+0.3*letters) : Math.max(1,0.26+0.39*letters);
        units+=w+(cell.classList.contains('syl') ? 0.25 : 0);
        cell.style.setProperty('--weight',w);
      }
      row.style.setProperty('--units',Math.max(1,units+.12*(row.children.length-1)));
    }
  }
  function styleTask(node){
    const b=node.querySelector('.speak-btn');
    if(b){b.innerHTML=icon('sound');b.setAttribute('aria-label','Hear the word')}
    for(const btn of node.querySelectorAll('button.btn')){
      if(btn.textContent.includes('Hint'))btn.innerHTML=icon('hint')+'Hint';
    }
    const word=node.querySelector('.big-word');
    if(word)word.style.setProperty('--letters',Math.max(4,word.textContent.length));
    const story=node.querySelector('.sentence');
    if(story&&story.textContent.length>60)story.classList.add('long');
    fit(node.querySelector('.slots'),node.querySelector('.pool'));
  }
  return {runner,progress,bar,fit,styleTask,theme,critter};
})();
