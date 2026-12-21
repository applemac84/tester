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
  function bar(app){
    const home=app.querySelector('.icon-btn');
    home.setAttribute('aria-label','Home');home.innerHTML=icon('home');
    const bank=app.querySelector('.bank');
    if(bank)bank.firstChild.replaceWith(Object.assign(document.createElement('span'),{className:'block-cube'}));
    const dest=app.querySelector('.destination');
    if(dest){
      const rope=document.createElement('span');
      rope.className='rope';
      rope.setAttribute('aria-hidden','true');
      for(let i=0;i<5;i++)rope.append(document.createElement('i'));
      dest.parentNode.append(rope);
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
  return {bar,fit,styleTask,theme,critter};
})();
