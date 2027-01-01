// Pure scoring tests. The game script supplies valid scores only after the 250 guard.
const assert = require('node:assert/strict');
global.window = {};
require('../docs/words.js');
require('../docs/stories2.js');
require('../docs/stories3.js');
require('../docs/facts.js');
require('../docs/blocks.js');
require('../docs/sillystories.js');
require('../docs/reading/worlds.js');
const {GAME_DATA: data, ReadWorlds: W} = window;
const old = (...runs) => ({
  best:Math.max(...runs.map(r=>r[0])),
  runs:runs.map(([wpm,miss],i)=>({wpm,miss,t:86400000*(i+1),sec:70})).reverse()
});
const stars = (...runs) => W.progress(old(...runs),40).stars;
assert.equal(stars([251,0]),0);
assert.equal(stars([250,0]),1);
assert.equal(stars([50,0],[55,1]),2); // a beaten best counts at once
assert.equal(stars([50,0],[50,0],[50,0]),2);
assert.equal(stars([50,0],[52,3],[51,0]),2);
assert.equal(stars([50,0],[52,2],[51,4]),3);
assert.equal(stars([50,0],[49,1],[53,undefined]),2);
assert.equal(stars([50,0],[275,0],[51,0]),2);
const rec=old([50,1],[53,0],[48,2]);
for(let i=0;i<25;i++){
  W.remember(rec,40,49,6);
  rec.runs.unshift({wpm:49,miss:6});
  rec.runs=rec.runs.slice(0,20);
}
assert.deepEqual(W.progress(rec,40),{count:28,improved:true,stars:3});
const reads={lake:rec};
const prior=structuredClone(reads);
const some=W.catalog(data,{reads},level=>level===14);
assert.deepEqual(reads,prior);
assert.equal(some.total,3);
assert.deepEqual(some.list.filter(s=>s.open).map(s=>s.story.id),['lake','rain','garden','obsidian']);
assert.deepEqual(some.read,[1,0,0,0,0,0,0]);
assert.deepEqual(some.list.map(s=>s.story.id),data.stories.map(s=>s.id));
assert.equal(W.catalog(data,{reads:{}},()=>true).list.filter(s=>s.open).length,56);
for(const story of data.stories)reads[story.id]=old([40,1],[44,0],[47,1]);
const full=W.catalog(data,{reads},()=>false);
assert.equal(full.total,168);
assert.deepEqual(full.read,[8,8,8,8,8,8,8]);
console.log('Stars, 95% boundary, early and level unlocks, 20-read rollover, 168 stars and all cups passed');
