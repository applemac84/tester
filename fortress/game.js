import {plots,islandCove,pathFor,elevation} from './cove.js'
import * as T from 'three';
import {companions} from '../vault/companions.js'
import {displayCard} from './portraits.js'
import {sculpt,collectible} from './models.js';
import {parts,byId,own,locked,isLook,buy,frame,copyHouse} from './shop.js';
startHouse()
function startHouse(){
let cove=false,outsideView=null;const aim=new T.Vector3(),nickKey=LIVE_HOUSE?'wf.pet.':'wf.demo.pet.';
let gallery='',room='Bedroom';
const has=id=>own(state,id), built=id=>!state.building||has(id);
const colour=(slot,fallback)=>state.building?byId[state.equipped[slot]]?.color??fallback:fallback;
const rainbow=[0xff384c,0xff8a19,0xffd03e,0x3ad36f,0x1fb6fe,0x6862ef,0xb15ae7];
const categories={build:'Parts',walls:'Walls',roof:'Roof',door:'Door',inside:'Inside',garden:'Garden',pets:'Pets',rides:'Rides',fun:'Fun',sky:'Sky',cove:'Pet Cove'};
const sectionFor=it=>categories[it.cat];
const rewards={car:'r_racecar',rocket:'s_rocket',dragon:'p_dragon',ride:'f_coaster',gem:'moat'};
function available(k){return !rewards[k]||built(rewards[k])}
const $=s=>document.querySelector(s), PI=Math.PI, TAU=PI*2, {sin,cos,abs,floor,min,max}=Math,clamp=(v,a,b)=>min(b,max(a)), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const defaults=()=>({tier:5,building:false,preview:5,equipped:{},featured:{},theme:0,pet:0,balance:LIVE_HOUSE?0:840,owned:LIVE_HOUSE?[]:['theme0','pet0'],wins:[],night:false});
let state=defaults(),storeOK=true,inside=false,tab='',timer,hidden=false;
const showcase=!LIVE_HOUSE&&(location.search.includes('cove')||location.pathname.includes('Pet-Cove'))
const complete=showcase&&(location.search.includes('full')||location.pathname.includes('Showcase'))
const key=LIVE_HOUSE?null:showcase?'word-forge.cove-demo.1.'+complete:'word-forge.hq-demo.1';
const host=LIVE_HOUSE?window.frameElement?.wordForgeHouse:null;
function syncHouse(){
 Object.assign(state,host.read(),{building:true});
 state.tier=frame(state)
}
if(LIVE_HOUSE){
 if(!host)return
 syncHouse()
}else{
 if(showcase){
   state.building=true;state.tier=6;state.balance=6000;state.perfect=12
   state.owned=parts.filter(it=>it.cat==='pets'||['walls','roof','floor2','tower','moat','door','windows','flag','garage'].includes(it.id)).map(it=>it.id)
   if(complete){
     state.owned=parts.map(it=>it.id);state.balance=1325
     state.residents=Object.fromEntries(parts.filter(it=>it.cat==='cove').map((it,i)=>[it.id,['p_bunny','p_dog','p_duck','p_hen','p_cat','p_penguin','p_horse','p_dino','p_dragon','p_fox'][i]]))
   }
   cove=true
 }
 try{Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storeOK=false}
 cove=showcase&&state.building&&has('moat')
}
function save(action='preferences',id){
 if(LIVE_HOUSE){
  const ok=host.change(action,id,{residents:state.residents,featured:state.featured,night:state.night,pet:state.pet,wins:state.wins});
  syncHouse();
  if(!ok){
   inside=false;gallery='';cove=false;show();rebuild();home();
   note('Change not saved. Check your blocks and try again.')
  }
  return ok
 }
 try{localStorage.setItem(key,JSON.stringify(state))}catch{storeOK=false}
 return true
}
const themes=[['Forge','#fb8025','#41fbff',0],['Pulse','#8151ea','#ff80dc',120],['Ice','#398be2','#80fffb',200],['Lava','#dd3724','#ffcc22',300]];
const pets=[['Emerald','#24ab69','#fee041',0],['Frost','#3da6ed','#a0fcff',150],['Ember','#e34926','#ffba20',200],['Shadow','#7243cc','#f789ff',260]];
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){$('#err').hidden=false;return}
$('#world').append(renderer.domElement);
if(LIVE_HOUSE)renderer.domElement.addEventListener('webglcontextlost',host.fallback,{once:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.22,190);
const dir=new T.DirectionalLight(0xffedd1,2.23);
dir.position.set(-14,23,12);dir.castShadow=true;
Object.assign(dir.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.1,far:65});dir.shadow.mapSize.set(1536,1536);dir.shadow.bias=-.00035;dir.shadow.normalBias=.028;
const hemi=new T.HemisphereLight(0xfff9f4,0xd0bbed,1.64),rim=new T.DirectionalLight(0xffbc68,1.65);rim.position.set(9,7,-12);scene.add(dir,hemi,rim);
scene.fog=new T.Fog(0xffdbbf,45,96);
const material=new T.MeshLambertMaterial({vertexColors:true});
// Bevel the edges in the fragment shader to keep the voxel meshes small.
material.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 blockUV; varying vec3 blockPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n blockUV=uv;blockPos=position;');
 s.fragmentShader='varying vec2 blockUV; varying vec3 blockPos;\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',
 'vec2 edges=min(blockUV,1.-blockUV);',
 'float bevel=smoothstep(0.,.023,min(edges.x,edges.y));',
 'float grain=fract(52.982*fract(dot(floor(blockPos*24.),vec3(.06711,.005837,.07871))));',
 'float lightEdge=step(.97,blockUV.y)+.55*step(.97,blockUV.x);',
 'diffuseColor.rgb*=.96+.08*grain+(1.-bevel)*(-.24+.54*lightEdge);'
 ].join('\n'));
};
const glass=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.35,depthWrite:false});
const lightMat=new T.MeshBasicMaterial({vertexColors:true});
const cube=new T.BoxGeometry(1,1,1),pos=cube.attributes.position,norm=cube.attributes.normal,idx=cube.index.array;
let seed=123,rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
const rgb=new Map();
function col(c){if(c.isColor)return c;if(!rgb.has(c))rgb.set(c,new T.Color(c));return rgb.get(c)}
function shade(c,k){return col(c).clone().multiplyScalar(k)}
let root,active,builds,env,glows=[],actions=[],motion=[],ride,driver,drake,rivet,areas,book,scarlet=0xff4420,orange=0xed7016,ice=0x49fbff,steel=0x29344a,iron=0x455369,ink=0x10172b,gold=0xffac13,lemon=0xffea65,cream=0xffe2ad,oak=0x944022;
function batch(parent=root,x=0,y=0,z=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);builds.set(o,new Map());active=o;return o
}
const work=(o,fn)=>{const prev=active;active=o;fn();active=prev};
const b=(x,y,z,w,h,d,c,glow=false,rot=null,noise=0)=>{
 const mat=glow==='glass'?glass:glow?lightMat:material,g=builds.get(active);
 if(!g.has(mat))g.set(mat,{p:[],n:[],c:[],i:[],uv:[]});
 const {p,n,c:co,i}=g.get(mat),base=p.length/3,clr=col(c),pt=V(),nn=V();
 let s=1;
 for(let j=0;j<24;j++){
  if(j%4===0)s=1+noise*(rand()-.5);
  pt.set(pos.getX(j)*w,pos.getY(j)*h,pos.getZ(j)*d);nn.fromBufferAttribute(norm,j);
  if(rot){pt.applyQuaternion(rot);nn.applyQuaternion(rot)}
  p.push(pt.x+x,pt.y+y,pt.z+z);n.push(nn.x,nn.y,nn.z);
  const k=s*(glow?1:pos.getY(j)<0?.82:1);
  co.push(k*clr.r,k*clr.g,k*clr.b)
 }
 vUV(g.get(mat).uv);for(let j=0;j<36;j++)i.push(base+idx[j]);
};
function vUV(arr){arr.push(...cube.attributes.uv.array)}
function bake(){
 for(const [o,map] of builds)for(const [m,v] of map){
  const g=new T.BufferGeometry();
  for(const [name,arr] of [['position',v.p],['normal',v.n],['color',v.c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2));g.setIndex(v.i);const mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=m===material&&!o.userData.noShadow;o.add(mesh);
 }
 builds.clear()
}
function beam(a,h,w,c,d=w,lit=false){
 const p=V(...a),q=V(...h),v=q.clone().sub(p),mid=p.lerp(q,.5);
 b(mid.x,mid.y,mid.z,w,v.length()+.025,d,c,lit,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
}
function glowTex(){
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [n,a] of [[0,1],[.1,.82],[.25,.47],[.53,.14],[1,0]])grad.addColorStop(n,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const glowMap=glowTex(),glowMats=new Map();
function glow(x,y,z,c,size){
 if(!glowMats.has(c))glowMats.set(c,new T.SpriteMaterial({color:c,map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.67}));
 const s=new T.Sprite(glowMats.get(c));s.position.set(x,y,z);s.scale.setScalar(size);active.add(s);glows.push(s)
}
function hit(o,key,x,y,z,w,h,d){actions.push({o,key,box:new T.Box3(V(x-w/2,y-h/2,z-d/2),V(x+w/2,y+h/2,z+d/2))})}
function animate(o,fn){motion.push(fn);return o}
function bricks(x,y,z,w,h,d,colors,unit=.68,ht=.42) {
 const rows=max(1,Math.round(h/ht)),dy=h/rows;
 for(let j=0;j<rows;j++){
 let left=-w/2;
 for(let k=0;left<w/2-.005;k++){
  const length=min(w/2-left,k===0&&j%2?unit*.5:unit);
  b(x+left+length/2,y+dy*(j+.5),z+(rand()-.5)*.035,length-.008,dy-.01,d,pick(colors),false,null,.09);left+=length
 }
 }
}
function tile(x,y,z,w,d,palette,sz=.6,h=.19){
 let nx=Math.ceil(w/sz),nz=Math.ceil(d/sz);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b(x+(i+.5-nx/2)*w/nx,y,z+(j+.5-nz/2)*d/nz,w/nx-.012,h,d/nz-.012,pick(palette))
}
function spark(x,y,z,s,c){b(x,y,z,s,.12*s,.14*s,c,true);b(x,y,z,.14*s,s,.14*s,c,true)}
function lamp(x,y,z,blue=false){
 const c=blue?ice:0xffd558;
 b(x,y+.12,z,.53,.24,.53,steel);b(x,y+.44,z,.38,.44,.38,c,true);
 b(x,y+.69,z,.48,.09,.48,blue?iron:orange);b(x,y+.78,z,.26,.1,.26,steel);
 b(x,y+.44,z+.197,.19,.24,.025,0xfffbd0,true);glow(x,y+.42,z+.24,c,1.42)
}
const grass=[0x88c634,0x93d331,0x9ad737,0x83c337,0x72b936],rocks=[0x535870,0x6a6371,0x3a4158,0x807279,0x454d62],dirt=[0x97532a,0x763b25,0x64311f,0x88432c],pave=[0xa69b9c,0xc1b5a6,0xdcc9b3,0xb2a5a3,0xbfb3a7],leaf=[0x43952d,0x75b633,0x538f20,0x73ac1f,0x2d822d],river=[0x05bfce,0x10cfcc,0x168faf,0x10bcd6,0x16cbdb];
function tree(x,y,z,s=1,autumn=false){
 b(x,y+1.3*s,z,.55*s,2.6*s,.55*s,0x773820);
 b(x+.34*s,y+1.83*s,z,.85*s,.36*s,.43*s,oak);
 for(let j=0;j<3;j++)for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){
  if(abs(a)+abs(c)>2-j||j===0&&rand()<.12)continue;
  const k=s*(.89+rand()*.18);
  b(x+a*.83*s,y+(2.63+.82*j)*s,z+c*.83*s,k,k,k,pick(autumn?[0xffac15,0xed6e23,0xffce2c]:leaf),false,null,.25)
 }
}
function flower(x,y,z,s=1){
 const c=pick([0xffef5e,0xfc5893,0xff9d20,0xf5f8ff,0xcc75ff]);
 b(x,y+.17*s,z,.09*s,.34*s,.09*s,0x479219);b(x,y+.4*s,z,.24*s,.2*s,.24*s,c);b(x,y+.5*s,z,.09*s,.075*s,.1*s,0xffed5c)
}
function island(){
 const terrain=batch();
 for(let i=-13;i<=13;i++)for(let j=-10;j<=10;j++){
  const r=(i/13.1)**2+(j/10.3)**2;
  if(r>1.02+rand()*.07)continue;
  const stream=(j>=4&&j<=5&&i>=-4&&i<6)||(i>=5&&i<=7&&j>=4);
  const road=(built("path")&&j>=6&&abs(i)<=1)||(i>=-8&&i<=-6&&j>1&&j<=6);
  let y=stream?-.32:road?0:r>.77?pick([-.58,-.3,0,.27,.46]):0;
  if(!stream&&!road&&j<3&&abs(i)>=10)y+=.65+floor(rand()*3)*.37;
  const h=1.25+(1-r)*2.3+rand()*1.4;
  b(i,y-.19,j,1.002,.38,1.002,stream?pick(river):road?pick(pave):pick(grass),false,null,.15);
  b(i,y-.9,j,1,1.1,1,pick(dirt));
  b(i,y-1.44-h/2,j,.998,h,.998,pick(rocks),false,null,.23);
  if(stream){if(rand()<.32)b(i,y+.01,j,.55,.024,.065,0x9fffff,true);continue}
  if(!road&&((r>.54&&j>=2)||(abs(i)>=9&&j>=0)||(j>5&&abs(i)>1))&&rand()<.63){
    if(rand()<.5)flower(i,y,j,rand()*.6+.65);
    else for(let a=0;a<3;a++)b(i+rand()*.6-.3,y+.1,j+rand()*.6-.3,.09,.15+rand()*.32,.08,pick(leaf))
  }
 }
 // stepped waterfalls
 for(let i=5;i<=7;i++){
  const z=({5:9.51,6:8.51,7:8.51})[i];
  b(i,-.42,z-.98,1.02,.27,2.04,0x22d6d7);
  for(let k=0;k<3;k++){
   let x=i-.34+k*.34;
   b(x,-6.35,z,.35,12.1,.32,pick([0x21ccdf,0x16b0d5,0x37e6dc]));
   b(x,-.27,z,.34,.11,.45,0xa7ffff,true)
  }
 }
 const drops=batch();
 for(let j=0;j<42;j++){
  let i=pick([5,6,7]);b(i+rand()-.5,-rand()*7-.35,i===5?9.71:8.71,.06+rand()*.12,.22+rand()*.58,.09,0xb7ffff,true)
 }
 animate(drops,t=>drops.position.y=-(t*3.1%2));
 active=terrain;
 for(const p of [[-10.6,1.4,1.7,1.18],[-9.7,.34,4.4,.83],[10.2,1.25,1.4,1.12],[9.3,0,5,.82],[11,1.2,-3,1.3],[-8,0,-5,1.5],[7,0,-6,1.45],[-4,0,-7,1.18],[LIVE_HOUSE&&state.vault?.pet?-6.35:-3.6,0,7.7,.56,true]])tree(...p);
 for(const a of [-1,1]){
  for(let i=0;i<6;i++)b(a*(2.8+i*.51),.29,3.38,.53,.55+rand()*.47,.73,pick(leaf));
  for(let i=0;i<4;i++)flower(a*(2.6+i*.65),.5,3.7)
 }
 tile(0,.08,4.58,3.5,4,built("path")?pave:wood,.57,.28);
 for(let a of [-1,1]){
  if(built("lights"))for(let n of [3.4,5.45])lamp(a*1.68,.25,n,true);
  b(a*1.69,.36,4.66,.22,.4,2.56,steel);b(a*1.69,.58,4.66,.19,.07,2.56,ice,true)
 }
 if(built("lights"))for(const [x,z] of [[-3.1,6.5],[3.2,6.7],[8.5,3.1],[-8.75,3],[2.3,8.2],[-2.6,8.5]]) {
  b(x,.25,z,.6,.52,.6,iron);b(x,.58,z,.48,.42,.48,ice,true);b(x,.84,z,.56,.1,.56,steel);glow(x,.53,z+.29,ice,1.18)
 }
}
function scenery(){
 env=batch();env.userData.noShadow=true;
 if(state.night){
  const old=seed;
  for(let i=0;i<210;i++)spark((rand()-.5)*99,rand()*43,-44,.12+rand()*.37,0xfff8dc);
  seed=old
 }
 for(let j=0;j<28;j++){
   const a=PI*.54+j*.91*PI/28,r=31+rand()*20,x=sin(a)*r,z=cos(a)*r,y=5+rand()*15;
   for(let i=-2;i<=2;i++)b(x+i*1.47,y+.31*(2-abs(i)),z+rand()*1.1,2+rand(),.67+(2-abs(i))*rand()*1.32,2,state.night?0x72689a:0xffeee8)
 }
 for(let j=0;j<14;j++){
  const a=PI*.56+j*.88*PI/14,r=39+rand()*14,x=r*sin(a),z=r*cos(a),y=-3+rand()*9;
  b(x,y,z,7,.78,6,0x8dbc49);b(x,y-1.88,z,6.8,3.12,5.9,0x886344);
  for(let i=0;i<10;i++)b(x+rand()*4-2,y-2.1,z+rand()*4-2,1.5,3+rand()*8,1.5,pick(rocks));
  tree(x-1.5,y+.4,z,.87);tree(x+1,y+.4,z-1,.7);
  b(x+1,y-4,z+3,1.3,9,.38,0x7ef7ff);b(x+.4,y+.4,z+2,1.8,.13,2.6,0x75eeee);
  if(j%2)b(x+.65,y+1.4,z,1.3,2,1.3,cream)
 }
}

const stone=[0x525873,0x60647b,0x454f63,0x697085,0x465066],wood=[0xaa4b22,0xc66627,0xe1883e,0xd07430];
function windowPane(x,y,z,w,h){
 b(x,y,z,w+.26,h+.29,.22,ink);b(x,y,z+.12,w,h,.06,0x0f648e);
 for(let i=-1;i<=1;i++){
  b(x+i*w*.322,y,z+.16,w*.285,h-.09,.04,0x1eadcc);
  b(x+i*w*.322,y-h*.17,z+.186,w*.281,h*.46,.02,ice,true);
 }
 b(x,y-h/2-.09,z+.1,w+.39,.17,.44,cream);
 b(x,y+h/2+.14,z+.1,w+.45,.21,.51,steel)
}
function shelf(x,y,z){
 b(x,y+1.04,z,2.24,2.08,.42,0x532320);
 for(let k=0;k<3;k++){
  b(x,y+k*.65+.07,z+.25,2.19,.14,.46,oak)
  for(let j=-5;j<=5;j++){
   let h=.29+rand()*.22;
   b(x+j*.185,y+k*.65+.14+h/2,z+.29,.163,h,.33,pick([0xe24036,0x477edc,0x23987c,0xe29535,cream,0x9353c4]));
   if(rand()>.45)b(x+j*.185,y+k*.65+.23,z+.46,.165,.035,.015,cream)
  }
 }
 b(x,y+2.07,z,2.4,.16,.97,orange)
}
function cup(x,y,z,s,c=gold){
 if(c===gold){glow(x,y+.88*s,z+.55*s,0xffbc23,1.21*s);c=0xffc337}
 b(x,y+.1*s,z,s,.2*s,.78*s,steel);b(x,y+.12*s,z+.4*s,.54*s,.14*s,.06,c);
 b(x,y+.41*s,z,.25*s,.52*s,.29*s,c);
 for(let a of [-1,1]){
  b(x+a*.52*s,y+.95*s,z,.45*s,.11*s,.14*s,c);
  b(x+a*.7*s,y+.79*s,z,.13*s,.37*s,.14*s,c);
  b(x+a*.51*s,y+.64*s,z,.47*s,.1*s,.14*s,c)
 }
 b(x,y+.69*s,z,.71*s,.34*s,.64*s,c);b(x,y+.96*s,z,.93*s,.4*s,.8*s,c);
 b(x,y+1.16*s,z,1.01*s,.12*s,.9*s,c===0x737d92?iron:lemon);if(c!==0x737d92)spark(x-.37*s,y+1.2*s,z+.48*s,.37*s,0xffffcb)
}
function badge(x,y,z,s){
 const o=batch(active,x,y,z);o.scale.setScalar(s);
 for(const a of [-1,1]){
  for(let j=0;j<4;j++)b(a*(.15+.28*j),.05+j*.09,.1,.29,.95,.12,0xef8312,true);
  for(let j of [-.52,.48])beam([0,j,.2],[a*1.17,j+.35,.2],.11,lemon,.11,true);
  b(a*1.12,.31,.2,.105,1.02,.12,lemon,true);
  beam([0,-.77,.2],[a*1.37,-.35,.2],.12,gold,.12,true);
  b(a*1.32,.06,.2,.11,.9,.12,gold,true)
 }
 b(0,.01,.23,.1,1.2,.09,lemon,true);
 const bolt=[[.38,1.39],[-.34,.47],[.29,.47],[-.26,-.24]];
 for(let j=1;j<4;j++)beam([...bolt[j-1],.31],[...bolt[j],.31],.23,0xfffee0,.11,true);
 glow(0,.39,.42,0xff9614,3.8);active=o.parent
}
function highTrim(){return state.theme===0?0xf3bb80:orange}
function roof(y,w){
 const finish=state.building&&byId[state.equipped.roof];
 if(finish?.shape==='flat'||finish?.shape==='dome'){
  const width=w*1.14,dome=finish.shape==='dome';
  b(0,y,-.67,width,.34,7.5,finish.color);
  for(const s of [-1,1]){
   b(s*(width/2-.11),y+.52,-.67,.22,.96,7.5,steel);
   b(0,y+.91,-.67+s*3.61,width,.12,.14,ice,true);
   for(let i=-2;i<=2;i++)b(i*(width-.2)/4,y+.55,-.67+s*3.61,.14,.8,.14,iron)
  }
  if(dome)for(let i=0;i<6;i++){
   const r=Math.sqrt(1-((i+.5)/6)**2);
   b(0,y+.38+i*.42,-.67,width*.86*r,.42,6.96*r,finish.color,'glass');
   b(0,y+.59+i*.42,-.67,width*.86*r,.055,6.96*r,ice,true)
  }
  b(0,y+.57,3.03,2.26,1.44,.25,steel);badge(0,y+.54,3.21,.64);return
 }
 const tint=(j,c)=>finish?.color==='rainbow'?rainbow[j%7]:colour('roof',c);
 for(let j=0;j<w;j++){
  let width=(w-j)*1.14;
  b(0,y+j*.34,-.67,width,.38,7.45,tint(j,steel));
  for(let i=0;i<(w-j)*2;i++)b(-width/2+.285+i*.57,y+j*.34,3.08,.564,.337,.14,pick([0x343745,0x313443,0x353546,0x393c49]));
  for(const a of [-1,1]){
   let x=a*(width/2-.31);
   b(x,y+j*.34+.18,-.72,.75,.25,7.99,tint(j,iron));
   b(x,y+j*.34,3.23,.81,.37,.44,tint(j,highTrim()));
   b(x,y+j*.34-.15,3.47,.8,.07,.03,lemon,true)
  }
 }
 badge(0,y+.76,3.36,1.04)
}
function door(){
 for(let i=0;i<3;i++)b(0,.26+i*.115,3.03-i*.35,3-i*.3,.19,.39,pave[i]);
 b(0,1.72,2.43,2.92,3.27,.48,ink);
 for(let a of [-1,1]){
  b(a*1.29,1.71,2.8,.33,2.99,.38,orange);
  b(a*1.28,.54,2.81,.56,.52,.57,iron);
  for(let j=0;j<4;j++)b(a*(.155+j*.264),1.77,2.7,.25,2.45,.15,colour("door",wood[j]));
  for(let h of [1,2.49])b(a*.55,h,2.8,1.02,.14,.12,oak);
  b(a*.24,1.66,2.89,.18,.25,.18,gold);
  if(built("lights"))lamp(a*1.76,1.65,2.86)
 }
 b(0,3.15,2.77,3.12,.28,.72,orange);b(0,3.32,2.76,3.45,.15,.87,steel);
 const shape=state.building&&byId[state.equipped.door]?.shape;
 if(shape==='vault'){
  b(0,1.79,2.94,2.12,2.49,.18,iron);
  for(let i=0;i<8;i++){
   const x=sin(i*PI/4),y=cos(i*PI/4);
   b(x*.8,1.79+y*.8,3.06,.17,.17,.14,cream);
   beam([0,1.79,3.17],[x*.56,1.79+y*.56,3.17],.11,gold);
  }
  b(0,1.79,3.24,.42,.42,.21,steel)
 }else if(shape==='round'||shape==='arch'){
  for(let j=-5;j<=5;j++){
   const dy=Math.sqrt(1-(j/5.5)**2);
   const h=shape==='round'?dy*2.46:dy*.92+1.51;
   b(j*.202,shape==='round'?1.77:.54+h/2,3,.205,h,.24,colour('door',oak));
   b(j*.202,shape==='round'?1.77+h/2:.54+h,3.13,.22,.24,.18,cream);
   if(shape==='arch'&&j%2===0)b(j*.202,.54+h/2,3.18,.09,h,.1,steel)
   if(shape==='round')b(j*.202,1.77-h/2,3.13,.22,.24,.18,cream)
  }
  b(.44,1.7,3.22,.22,.22,.16,gold)
 }
 hit(active,'inside',0,1.64,2.8,3,3,.7)
}
function interior(){
 const o=batch();
 tile(0,.12,-.7,9,6.5,wood,.79,.19);
 b(0,.235,.28,4.8,.07,3.85,orange);b(0,.28,.28,4.3,.05,3.43,steel);
 for(let j=0;j<6;j++){
  let x=(j-2.5)*.85;
  b(x,.63,-1.52,.76,.85,.94,iron);b(x,1.1,-1.52,.77,.13,.95,ice,true);
  cup(x,1.19,-1.5,.55,state.wins.includes(challenges[j][0])?gold:0x737d92)
 }
 b(0,1.73,-3.45,5.04,2.9,.36,ink);badge(0,2.41,-3.18,.66);
 if(built("in_books"))for(let a of [-1,1])shelf(a*3.61,.21,-3.12);
 if(built("in_bed")){b(-3.4,.49,.75,1.72,.52,2.94,oak);b(-3.4,.83,.75,1.75,.37,2.94,cream);
 b(-3.4,1.04,1.18,1.78,.15,2.1,orange);b(-3.4,1.1,-.32,1.37,.24,.69,0xffffef);
 hit(o,"bed",-3.4,.82,.75,1.86,1.08,3.12)}
 if(built("in_computer")){b(3.48,.61,.47,1.57,1,.87,iron);b(3.48,1.23,.47,1.82,.19,1.02,orange);
 b(3.48,1.91,.25,1.66,1.12,.25,ink);b(3.48,1.91,.39,1.44,.89,.07,0x155082);
 for(let i=0;i<6;i++)b(2.95+.21*i,1.58+.12*(i%3),.45,.13,.12+.24*(i%3),.07,ice,true);
 for(let i=0;i<3;i++)b(3+.3*i,1.38,.78,.17,.09,.18,[gold,scarlet,ice][i],true);
 hit(o,'build',3.45,1.36,.45,2,2.8,1.2)}
 hit(o,'awards',0,1,-1.5,4.6,2,1.5)
}
function house(){
 const tier=state.tier,high=state.building?has("floor2"):tier>=4,small=state.building?!high:tier===2,w=small?6.5:9.7,wall=state.building?[.84,1,1.15,.95].map(k=>shade(colour("walls",oak),k)):small?wood:stone;
 const main=batch();
 if(state.building ? !has('walls') : tier===1){
  tile(0,.12,-.65,9.7,6.5,pave,.92);
  for(let a of [-1,1])for(let j of [-3.6,2.3]){
   b(a*4.5,1.12,j,.34,2.25,.35,oak);lamp(a*4.5,2.25,j)
  }
  for(let j=0;j<6;j++)b(-2+j%3,.56+floor(j/3)*.72,0,.88,.7,2.18,wood[j%4]);
  b(1.37,1.1,1,.21,1.8,.21,oak);b(1.37,1.73,1,2.45,1.55,.24,steel);badge(1.37,1.73,1.13,.69);hit(main,'build',1.4,1.6,1,3,2,.7);return
 }
 b(0,1.8,-3.82,w,3.6,.4,colour("walls",oak));
 for(let a of [-1,1]){
  b(a*(w/2-.16),1.82,-.75,.34,3.65,6.35,colour("walls",small?oak:steel));
  for(let z of [-3.7,-1.73,.23,2.26]){
   b(a*(w/2-.03),1.84,z,.37,3.68,.31,small?oak:iron)
  }
  for(let i=0;i<3;i++)b(a*w/2,1.86,-2.7+i*1.92,.19,1.56,1.18,ice,true);
  for(let z of [-3.83,2.35]){
   b(a*(w/2-.22),1.74,z,.55,3.5,.63,small?oak:orange);
   for(let y of [.44,3.16])b(a*(w/2-.22),y,z,.73,.66,.82,iron)
  }
 }
 if(inside){interior();if(small)active.scale.x=.665}
 else{
  bricks(0,0,2.24,w-.68,3.56,.49,wall,.76);
  for(let a of [-1,1])windowPane(a*(small?2.22:3.13),1.83,2.56,small?.72:1.68,1.64);
  if(built("door"))door()
 }
 active=main;
 if(!built("roof")){if(!inside&&built("porch"))porch();return}
 b(0,3.57,-.58,w+.63,.37,7.22,steel);b(0,3.76,-.58,w+.83,.14,7.38,high?orange:oak);
 function porch(){
  for(let j=0;j<4;j++){
   const width=4.19-j*.99;
   b(0,3.26+.26*j,3.15,width,.29,1.39,oak);
   for(let a of [-1,1]){
    b(a*(width/2-.28),3.36+.26*j,3.19,.64,.25,1.46,orange);
    b(a*(width/2-.28),3.29+.26*j,3.94,.64,.23,.11,cream)
   }
  }
  for(let a of [-1,1])for(let h of [2,2.49])b(a*.57,h,2.84,.43,.39,.09,lemon,true)
 }
 if(!inside&&built("porch"))porch();
 const rear=batch(main,0,0,-4.05);rear.rotation.y=PI;
 for(let a of [-1,1])windowPane(a*w*.26,1.92,0,w*.29,1.52);
 if(high){windowPane(0,5.32,0,5.6,1.73);badge(0,7.92,.47,.92)}
 active=main;
 if(!high){roof(4,small?7:9);return}
 b(0,5.34,-3.64,w,3.13,.55,iron);
 for(let a of [-1,1]){
  b(a*4.48,5.28,-.62,.31,3,6.19,0x204967);
  for(let j=0;j<4;j++)b(a*4.7,5.29,-2.8+j*1.43,.11,2.18,1.18,0x44dff7,true);
  for(let z of [2.31,-3.64]){
   b(a*4.31,5.33,z,.6,3,.64,orange);
   b(a*4.31,5.38,z+.34,.18,2.11,.08,ice,true);
   for(let y of [4.1,6.61])b(a*4.31,y,z,.76,.48,.83,steel)
  }
  shelf(a*2.76,3.85,.25);lamp(a*3.56,5.99,.22);
  b(a*1.45,5.35,1.1,.28,3,.35,oak)
 }
 b(0,5.13,-.53,2.84,2.64,.56,0x753021);
 b(0,4.27,.81,2.48,.9,1.26,oak);b(0,4.76,.81,2.59,.12,1.36,cream);
 cup(0,4.83,1.13,1.35);
 hit(main,'awards',0,5.58,1,2.72,2.38,1.5);
 if(built("balcony")){for(let j=-4;j<=4;j++){
  b(j,4.27,2.71,.96,.82,.09,0x45d9fa,'glass');b(j,4.1,2.79,.98,.045,.055,ice,true);
  b(j+.48,4.27,2.77,.055,.86,.085,0x95e6ff)
 }
 b(0,4.73,2.75,9.7,.11,.19,ice,true)}
 b(0,6.84,-.58,10.34,.36,7.36,steel);b(0,6.92,3.14,9.7,.08,.08,ice,true);
 if(state.building&&has("floor3")){
  b(0,8.06,-.58,8.41,2.15,6.34,steel);for(const x of [-2.8,0,2.8])windowPane(x,8.05,2.62,2.15,1.33);
  b(0,9.11,-.56,9.48,.2,6.99,orange);roof(9.31,10)
 }else roof(7.14,10)
}
function tower(x,h,z){
 const o=batch(root,x,0,z);
 bricks(0,0,0,3.42,h,3.75,stone,.68,.48);
 for(let a of [-1,1])for(let c of [-1,1]){
  b(a*1.5,h/2,c*1.78,.46,h,.42,iron);
  for(let y=.8;y<h-.2;y+=1.9)b(a*1.53,y,c*1.78,.5,.38,.49,0x90939c)
 }
 for(let y=1.8;y<h-.6;y+=3.25){
  windowPane(0,y,1.97,1.73,1.85);b(0,y+1.46,0,3.68,.31,4.05,steel);
  for(let a of [-1,1]){
   b(a*1.74,y,0,.14,2,1.95,ink);
   for(let j=-1;j<=1;j++)b(a*1.84,y,j*.57,.1,1.69,.39,ice,true)
  }
 }
 if(state.tier>=4){
  for(let a of [-1,1]){
   beam([a*1.24,.39,2.23],[-a*1.24,2.98,2.23],.22,orange);
   b(a*1.28,5.17,2.4,.23,2.57,.45,orange)
  }
  b(0,1.69,2.39,.49,.49,.14,gold);
  b(0,4.99,2.36,2.73,2.48,.21,0x13384c);b(0,3.86,2.91,3.44,.32,1.61,iron);
  b(0,6.29,2.91,3.44,.24,1.61,iron);b(0,6.13,2.98,2.69,.07,.64,ice,true);
  b(0,5.04,3.68,3.08,2.18,.08,0x20d6fa,'glass');
  for(let a of [-1,1])b(a*1.5,5.05,3.66,.069,2.29,.11,ice,true);
  b(.61,4.18,3,.77,.35,.89,steel);b(-.69,4.28,3,.59,.58,.56,ice,true);
  const arm=batch(o,.59,4.42,3);
  beam([0,0,0],[-.23,.93,0],.31,cream);beam([-.23,.93,0],[-1.18,.81,0],.28,orange);
  for(let x of [-.23,-1.18])b(x,.87,.02,.39,.4,.49,iron);
  for(let x of [-1.43,-.94])b(x,.6,0,.13,.46,.31,cream);
  animate(arm,t=>arm.rotation.z=.13*sin(t*2));
  active=o
 }
 b(0,h-.32,0,3.87,.48,4.13,orange);b(0,h+.02,0,4.13,.33,4.44,steel);
 for(let a=-1;a<=1;a++)for(let j=-1;j<=1;j++)if(a||j){
  b(a*1.57,h+.52,j*1.71,.89,.72,.91,iron);b(a*1.57,h+.93,j*1.71,.97,.16,.99,0x8c8e99)
 }
 if(!built("flag"))return;
 b(.24,h+1.65,-.5,.13,3,.13,steel);b(.24,h+3.21,-.5,.28,.28,.28,gold);
 for(let i=0;i<7;i++){
  let strip=batch(o,.45+i*.33,h+2.47,-.5);
  b(0,0,0,.35,i<5?1.14:1.14-(i-4)*.33,.15,scarlet);
  if(i>=1&&i<=3)b(0,0,.09,.34,i===2?.82:.31,.06,lemon);
  animate(strip,t=>{strip.position.z=-.5+.24*sin(i*.67-t*3);strip.position.y=h+2.47+.09*cos(i-t*3)})
 }
}


let times={},now=0;
const age=k=>now-(times[k]??-100);
function garage(){
 const g=batch(root,-7,0,.12);
 if(built("garage")){
 b(0,1.61,-2.41,4.58,3.22,.42,ink);b(0,.065,0,4.68,.13,5.2,iron);
 for(let a of [-1,1]){
  b(a*2.08,1.64,0,.42,3.28,5.2,steel);b(a*2.08,1.55,2.64,.56,3.1,.44,orange);
  for(let y of [.58,2.65])b(a*2.08,y,2.65,.66,.74,.58,iron);
  b(a*1.99,1.67,2.92,.17,1.38,.09,ice,true);
  b(a*1.55,.14,0,.11,.06,5,ice,true)
 }
 b(0,3.14,0,5.28,.59,5.68,steel);b(0,3.5,0,5.41,.18,5.76,orange);
 for(let i=-3;i<=3;i++)b(i*.51,3.13,2.88,.34,.24,.08,i%2?ice:lemon,true);
 for(let j=-2;j<=2;j++)b(j*.72,2.73,1,.58,.09,2.8,ice,true);
 }
 if(state.building?has("s_rocket"):state.tier>=5){
  const launchY=built("garage")?3.7:.2;
  if(built("garage")){for(let a of [-1,1])b(a,3.62,0,.26,.05,2.6,cream);
  b(0,3.62,0,2,.05,.29,cream)}
  const rocket=batch(g,0,launchY,0);
  b(0,1.3,0,1.02,1.99,1.02,0xfff4dd);b(0,.27,0,1.12,.29,1.14,iron);
  b(0,1.45,.55,.66,.66,.17,steel);b(0,1.45,.68,.45,.45,.12,ice,true);
  for(let i=0;i<4;i++)b(0,2.4+i*.22,0,1-i*.24,.25,1-i*.24,scarlet);
  for(let a of [-1,1]){b(a*.66,.64,0,.27,1.11,.82,scarlet);b(a*.89,.36,0,.25,.72,.82,scarlet)}
  hit(rocket,'rocket',0,1.6,0,2.2,3.3,1.5);
  const fire=batch(rocket);b(0,-.43,0,.72,1,.72,gold,true);b(0,-1,0,.4,.72,.4,lemon,true);glow(0,-.6,.35,gold,2);
  animate(rocket,t=>{const q=age('rocket');rocket.position.y=launchY+(q<4?16*sin(q*PI/4)**2:0);fire.visible=q<4;fire.scale.y=.93+.3*sin(t*40)})
 }
 if(!built("r_racecar"))return;
 const car=batch(g,0,.21,2.87);driver=car;
 b(0,.39,0,2.21,.53,3.37,0xae1024);b(0,.68,0,2.3,.43,3.39,scarlet);
 b(0,1.1,-.22,1.86,.6,1.69,ink);b(0,1.18,.67,1.62,.41,.16,0x1786ab);
 b(0,1.44,-.19,1.91,.19,1.54,scarlet);
 b(0,.45,1.79,2.21,.22,.24,steel);b(0,.68,1.71,.86,.27,.13,ink);
 b(0,1.28,-1.62,2.6,.17,.46,scarlet);
 for(let a of [-1,1]){
  b(a*.23,.92,1.24,.25,.06,.92,cream);b(a*.23,1.56,-.19,.25,.06,1.54,cream);
  b(a*.77,.74,1.77,.55,.23,.16,lemon,true);glow(a*.77,.74,1.91,lemon,1.09);
  b(a*.86,1.07,-1.62,.13,.44,.18,iron);
  b(a*1.19,1.03,.56,.31,.19,.28,scarlet);b(a*.98,1.14,-.18,.1,.4,1.26,0x2b7596);
  for(let j of [-1,1]){
   b(a*1.13,.4,j*1.06,.43,.81,.86,ink);b(a*1.36,.4,j*1.06,.08,.5,.51,iron);
   b(a*1.42,.4,j*1.06,.07,.26,.26,lemon)
  }
 }
 hit(car,'car',0,.85,0,3,2,3.96);
 animate(car,t=>{let q=age('car');car.position.z=2.87+(q<2.7?1.8*sin(q*PI/2.7)**2:0);car.position.y=.21+.019*sin(t*18)})
}
function coaster(){
 const o=batch(root,-9.45,6.18,-6.28);o.rotation.y=.28;
 const point=(u,k)=>[3.32*sin(u),-3.32*cos(u),k];
 for(let i=0;i<48;i++){
  let u=i*TAU/48;
  for(let k of [-.62,.62])beam(point(u,k),point(u+TAU/48,k),.23,scarlet);
  beam(point(u,-.64),point(u,.64),.15,i%3===0?gold:0xc42816);
  if(i%8===0){let [x,y]=point(u,0);if(y<3){beam([x,y,0],[x,-6,0],.29,steel);beam([x,y-.36,0],[x*.52,-6,0],.19,orange)}}
 }
 hit(o,'ride',0,0,0,7.05,7.05,1.6);
 ride=batch(o);b(0,.37,0,1.51,.48,1.42,gold);b(0,.63,0,1.6,.14,1.45,scarlet);
 for(let x of [-.42,.42]){
  b(x,.91,0,.55,.53,.68,ice);b(x,.92,.38,.46,.32,.13,ink);
  b(x,.11,.66,.34,.36,.28,ink)
 }
 let angle=1.83;
 animate(ride,t=>{angle+=(age('ride')<5?3.9:1.19+.32*cos(angle))*dt;ride.position.set(...point(angle,0));ride.rotation.z=angle})
}
function dragon(lift=0,guest=false){
 const [name,c,d]=pets[state.pet],dark=shade(c,.45),pale=shade(c,1.45);
 const o=drake=batch(root,2.38,9.58,.18);
 b(0,.96,0,1.56,1.56,1.82,c);b(0,.85,.89,1.06,1.16,.2,d);
 for(let i=0;i<3;i++)b(0,.48+i*.35,1.01,1.07,.067,.08,gold);
 for(let j=0;j<7;j++){
  const w=.95-.102*j;
  b(j*.37,.56+j*j*.038,-.77-j*.41,w,w,.57,c);b(j*.37,.67+j*j*.038+w*.5,-.77-j*.41,.21,.3,.23,d)
 }
 for(let a of [-1,1]){
  b(a*.79,.57,.1,.7,1.07,1.05,dark);b(a*.78,.24,.59,.81,.52,1.24,c);
  for(let j of [-1,0,1])b(a*.78+j*.25,.18,1.27,.17,.25,.32,cream);
  b(a*.69,1.02,.93,.41,.48,.59,pale);
  let wing=batch(o,a*.52,1.4,-.57);
  for(let j=0;j<6;j++){
   let top=1.18+.24*min(3,j)-max(j-3,0)*.36,ht=1.34+(j%3)*.18;
   b(a*(.22+j*.415),top-ht/2,0,.43,ht,.2,j%3===0?dark:d);
   b(a*(.22+j*.415),top,0,.46,.31,.36,c)
  }
  b(a*2.59,1.15,0,.35,.37,.28,d);
  animate(wing,t=>wing.rotation.y=a*(-.04+.22*sin(t*2)));
  animate(wing,t=>wing.rotation.z=a*(-.42+(age('dragon')<6?.61*sin(8*t):.075*sin(t*2))));
  active=o
 }
 const head=batch(o,0,2.03,.86);b(0,.13,0,1.98,1.41,1.57,c);
 b(0,-.21,.98,1.66,.69,1.02,pale);b(0,-.62,.99,1.52,.23,.91,d);
 for(let a of [-1,1]){
  b(a*.59,.27,.82,.47,.59,.12,0xfffef4);b(a*.53,.25,.92,.23,.45,.1,ink);b(a*.54,.35,.98,.095,.1,.04,0xffffff,true);
  b(a*.58,.65,.82,.65,.14,.23,dark);b(a*.49,.1,1.36,.25,.17,.23,dark);
  b(a*.61,-.52,1.43,.14,.24,.11,cream);b(a*.84,.95,-.27,.41,.61,.42,d);b(a*.98,1.28,-.44,.23,.33,.25,cream);
  b(a*1.15,.49,-.23,.4,.51,.57,c)
 }
 for(let i=0;i<3;i++)b(0,.95,-.68+i*.46,.32,.5,.33,d);
 if(guest)return o
 hit(o,'dragon',0,1.63,.64,4.3,3.48,3.1);
 animate(o,t=>{
  const q=age('dragon'),u=q<6?q*TAU/6:0;
  head.rotation.y=.18+.22*sin(t*1.45);head.position.y=2.03+.082*cos(t*2.35);
  o.position.set(2.88-6*sin(u),9.47+lift*(1+cos(u))*.5-2.83*(1-cos(u))+1.66*abs(sin(u)),1.1+4.37*(1-cos(u)));
  o.rotation.y=.54-1.1*sin(u+.3)*sin(u/2);o.rotation.z=.24*sin(u)
 })
}
function robot(){
 const loot=LIVE_HOUSE&&state.vault
 const [orange,gold,suit,ice,lemon]=(loot?.palette||[0xed7016,0xffac13,0x14abc6,0x53ffff,0xffea65]).map((c,i)=>String(c).startsWith('url')?(i?0x36c5ff:0xff4784):c)
 const o=rivet=batch(root,-1.31,.22,6.65);o.rotation.y=.075;o.scale.setScalar(1.16);
 b(0,.95,0,.91,.84,.65,suit);b(0,.65,0,1.01,.2,.75,steel);
 b(0,.98,.37,.5,.46,.12,steel);b(0,.98,.47,.28,.24,.09,lemon,true);
 b(0,1.33,0,1.08,.22,.81,scarlet);beam([0,1.29,-.36],[-1.03,.29,-.8],1.09,scarlet,.15);
 for(let a of [-1,1]){
  active=o;b(a*.3,.47,0,.28,.57,.34,iron);b(a*.33,.19,.06,.51,.4,.72,orange);
  b(a*.33,.08,.09,.56,.16,.75,steel);
  const arm=batch(o,a*.58,1.14,.14);
  b(0,-.26,0,.29,.63,.33,steel);b(0,-.61,0,.41,.46,.5,orange);
  b(0,-.9,0,.37,.23,.35,iron);arm.rotation.z=a*.42;
  if(a===1){
   arm.scale.y=1.27;
   for(let i=-1;i<=1;i++)b(i*.13,-1.079,.03,.1,i===0?.26:.19,.17,gold)
  }
  if(a===1)animate(arm,t=>arm.rotation.z=2.14+.26*sin(t*(age('rivet')<2?12:3.7)))
 }
 const head=batch(o,0,1.96,0);
 b(0,0,0,1.63,1.09,1.01,orange);b(0,.57,0,1.36,.14,.9,gold);
 b(0,0,.52,1.41,.81,.12,steel);b(0,0,.61,1.23,.71,.1,ink);
 for(let a of [-1,1]){
  b(a*.29,.06,.68,.16,.29,.05,ice,true);glow(a*.29,.06,.74,ice,.45);
  b(a*.88,0,0,.21,.49,.51,steel);b(a*1.01,0,0,.11,.31,.33,ice,true);
  b(a*.58,.49,.53,.25,.08,.04,lemon)
 }
 b(0,-.18,.68,.23,.054,.04,ice,true);b(0,.87,0,.08,.54,.08,iron);b(0,1.17,0,.29,.29,.29,lemon,true);glow(0,1.17,0,gold,.77);
 if(loot){
  const models=companionModels()
  active=o;models.suit(loot.skin,lemon,suit)
  const orbit=models.aura(o,loot.aura)
  if(orbit)animate(o,orbit)
  if(loot.pet){
   const buddy=models.pet(root,-3.22,.26,7.96,loot.pet,.166)
   animate(buddy,t=>{buddy.position.y=.28+.12*Math.abs(sin(2*t));buddy.rotation.y=.34+.18*sin(t*2)})
  }
  if(loot.card){
   const plaque=displayCard(models,root,.9,.5,6.52,{...loot.card,trim:0x93bbec},.243)
   animate(plaque,t=>{plaque.rotation.y=-.25+.22*sin(t*1.5);plaque.position.y=.55+.1*cos(t*2)})
   batch(root,.9,.35,6.52);b(0,0,0,1.86,.29,1.3,steel);b(0,.15,0,1.71,.09,1.17,0xffcb38,true)
  }
 }
 hit(o,'rivet',0,1.46,0,2.33,3.31,1.7);
 animate(o,t=>{let q=age('rivet');o.position.y=.22+(q<1.5?1.39*abs(sin(q*TAU/1.5)):0);head.rotation.z=.09*sin(t*2);head.rotation.y=.17*cos(t*1.65);o.rotation.y=.075+(q<1.5?q*TAU/1.5:0)})
}


function outposts(){
 for(let a of [-1,1]){
  const o=batch(root,21*a,0,-1.5);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i*i+j*j<20){
   b(i,.23,j,1,.51,1,pick(grass));b(i,-.7,j,1,1.4,1,pick(dirt));let depth=2.11+rand()*2.62;b(i,-1.4-depth/2,j,1,depth,1,pick(rocks))
  }
  for(let i=0;i<13;i++){
   let x=-a*(4.5+i*.62),y=.47+.62*sin(PI*i/12);
   b(x,y,1.5,.6,.24,2.33,wood[i%4]);
   for(let z of [.4,2.6]){
    b(x,y+.86,z,.66,.13,.13,oak);
    if(i%3===0){b(x,y+.54,z,.24,1.13,.24,oak);b(x,y+1.2,z,.25,.3,.25,lemon,true)}
   }
  }
  tree(2.8*a,.53,-1,1.2,true);tree(-2*a,.53,-2.5,.84);
  b(0,.75,0,3.6,.54,3.6,iron);b(0,1.09,0,2.95,.19,2.95,orange);
  const gem=batch(o,0,3,0);
  for(let j=-3;j<=3;j++){let w=2-abs(j)*.51;b(0,j*.45,0,w,.46,w,a>0?ice:0xff58af,true)}
  glow(0,0,1,a>0?ice:0xff58af,4);animate(gem,t=>{gem.rotation.y=t;gem.position.y=3.42+.25*sin(t*2)});
  if(a<0&&state.building){
    hit(o,'portal',0,.4,0,7.8,1,7.8)
    batch(o,0,1.96,2.4)
    b(0,0,0,1.14,.85,.32,cream)
    for(let i=-1;i<=1;i++)b(i*.63,.87-.18*abs(i),0,.47,.51,.32,cream)
  }
  hit(gem,'gem',0,0,0,3,4,3)
 }
}
const challenges=[['rivet','High five',1],['car','Race car',4],['ride','Coaster',5],['dragon','Dragon',5],['rocket','Liftoff',5],['gem','Crystal',6]];
function lighting(){
 const night=state.night;
 $('#world').style.background=night?'linear-gradient(#081136,#312572 43%,#bf5ab4 81%,#fe967f)':'';
 hemi.intensity=night?.92:1.72;hemi.color.set(night?0xaac3ff:0xfff9f4);
 dir.color.set(night?0x92bcff:0xffeed7);dir.intensity=night?1.53:2.43;
 rim.color.set(night?0xda93ff:0xffbd6e);scene.fog.color.set(night?0x655291:0xffd9be);
 $('#coveLight').textContent=night?'☀ Day':'☾ Night';$('#light').textContent=night?'Day':'Night';
}
function rebuild(){
 if(root){scene.remove(root);root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
 root=new T.Group();scene.add(root);builds=new Map();glows=[];motion=[];actions=[];seed=123;
 orange=themes[state.theme][1];ice=themes[state.theme][2];
 lighting();
 if(cove){coveScene();return}
 if(gallery){scenery();galleryScene();bake();renderer.shadowMap.needsUpdate=true;return}
 island();scenery();house();
 if(state.building){
  additions();featuredModels();
 }else{
 if(state.tier>=3){tower(6.44,state.tier===3?6.34:9.87,-.63);if(state.tier===3)tower(-6.44,6.34,-.63)}
 if(state.tier>=4)garage();
 if(state.tier>=5){
  batch();b(3.12,9.22,.05,3.28,.52,4.45,steel);b(3.12,9.46,.05,3.37,.13,4.51,iron);
  for(let i=0;i<3;i++)b(2.48+i*.77,9.16,2.3,.55,.08,.08,ice,true);
  coaster();dragon()
 }
 if(state.tier===6)outposts();
 }
 if(!inside)robot();bake();renderer.shadowMap.needsUpdate=true
}
let yaw,pitch,dist,base,dt=.016,last=0;
function home(){
 aim.set(0,gallery?(galleryItems().length<=1?1.14:galleryItems().length<=4?1.54:galleryItems().length<=9?2.29:3.14):inside?2.92:state.building&&has('floor3')?5.2:state.tier>=4?4.11:state.tier===3?3.11:2.03,inside?1.4:0)
 if(cove){aim.set(0,2.17,.4);yaw=-.055;pitch=.627;dist=43*max(1,1.38/camera.aspect);return}
 if(gallery){
  const n=galleryItems().length;
  yaw=-.072;pitch=.32;dist=(n<=1?13:n<=3?22:n<=7?29:n<=9?33:42)*max(1,1.09/camera.aspect);return
 }
 yaw=inside?-.055:-.122;pitch=inside?.148:state.tier<4?.34:.192;
 dist=inside?17.4:state.tier===6?47.5:state.building&&has('floor3')?46:state.tier>=4?40.7:state.tier===3||state.building?32:27;
 dist*=max(1,(inside?1:state.tier===6?2.18:1.34)/camera.aspect)
}
function resize(){
 renderer.setPixelRatio(min(devicePixelRatio,1.8,Math.sqrt(2350000/(innerWidth*innerHeight))));
 const previous=camera.aspect
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 if(dist==null)home()
 else dist*=min(1,previous)/min(1,camera.aspect)
}
function draw(ms){
 dt=min(.066,(ms-last)/1000);last=ms;now+=dt;
 for(let fn of motion)fn(now);
 const {x,y,z}=aim;
 const push=tab?min(.174,$('#panel').offsetHeight/innerHeight*.43):0;
 const d=dist*(1+push*2.9);
 camera.far=max(190,d+110);
 camera.position.set(x+d*sin(yaw)*cos(pitch),y+d*sin(pitch),z+d*cos(yaw)*cos(pitch));
 camera.lookAt(x,y,z);env.rotation.y=yaw;
 camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*push,innerWidth,innerHeight);
 scene.fog.near=max(20,d+6);scene.fog.far=scene.fog.near+50;
 renderer.render(scene,camera);requestAnimationFrame(draw)
}
const icons={
 menu:'<path d="M5 8h22M5 16h22M5 24h22"/>',plus:'<path d="M6 16h20M16 6v20"/>',minus:'<path d="M6 16h20"/>',close:'<path d="M6 6l20 20M6 26L26 6"/>',
 home:'<path d="M4 15L16 5l12 10M7 15v12h6v-8h6v8h6V15"/>',
 snap:'<path d="M4 10h6l2-4h8l2 4h6v16H4Z"/><circle cx="16" cy="18" r="5"/>',
 block:'<path fill="#ed850d" d="M2 10l18-6 10 5v13l-18 6-10-6Z"/><path fill="#ffcd22" d="M12 15l18-6v13l-18 6Z"/><path fill="#ffed63" d="M2 10l18-6 10 5-18 6Z"/><path fill="#ffc912" d="M7 7l5-1v4l-5 1Zm10-3 5-1v4l-5 1Z"/>',
 Build:'<g transform="rotate(39 16 16)"><rect x="13" y="9" width="6" height="22" rx="1" fill="#c16928"/><path d="M14 15v13" stroke="#ffbd47"/><path d="M3 4h19l7 5v4l-8-2H9v3H3Z" fill="#ffbd1b"/><path d="M4 5h17l6 4" stroke="#fff899"/><path d="M8 4v8M17 5v6" stroke="#b9600e"/></g>',
 Inside:'<path d="M4 28V9l4-5h16l4 5v19Z" fill="#f3c47b"/><path d="M8 28V10l3-3h10l3 3v18Z" fill="#b15c22"/><path d="M13 8v19M19 8v19" stroke="#7e3d19"/><path d="M7 13h8v3H7Zm0 9h8v3H7Z" fill="#aab6cc"/><circle cx="21" cy="19" r="2.3" fill="#ffe74a"/>',
 Pets:'<g fill="#48cfff" stroke="#13427e"><ellipse cx="6" cy="15" rx="3.6" ry="4.4"/><ellipse cx="12" cy="8" rx="3.7" ry="5"/><ellipse cx="21" cy="8" rx="3.7" ry="5"/><ellipse cx="27" cy="15" rx="3.6" ry="4.4"/><path d="M7 23Q16 6 25 23Q28 31 19 28L16 27 12 28Q4 31 7 23" /></g><path d="M12 22l3-3" stroke="#bcfaff"/>',
 Awards:'<path d="M10 7H3q0 11 11 11m8-11h7q0 11-11 11" stroke="#ffce24" stroke-width="3"/><path d="M7 4h18q0 13-7 15v4h3v3H11v-3h3v-4Q7 17 7 4Z" fill="#ffb019"/><path d="M8 5h15M11 8q0 5 3 7" stroke="#fff293" stroke-width="2.5"/><path d="M9 26h14v4H9Z" fill="#cf7332"/><path d="M13 27h6v2h-6Z" fill="#fff090"/>'
};
function icon(k){const filled=['block','Build','Inside','Pets','Awards'].includes(k);return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="'+(filled?'#3e271f':'white')+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(filled?'1.1':'3.2')+'">'+icons[k]+'</svg>'}
for(let k of ['menu','plus','minus','home','snap'])$('#'+k).innerHTML=icon(k);
$('#closehelp').innerHTML=icon('close');
icons.Cove=icons.Pets;icons.HQ=icons.home;icons.Crew=icons.Pets;icons.Flags=icons.Awards
function hud(){
 $('#hud').classList.toggle('inCove',cove)
 $('#focus').hidden=!!gallery||inside
 $('#coveLight').hidden=!cove
 $('#viewCove').hidden=!state.building||!has('moat')||inside||!!gallery||cove
 if(cove){
   $('h1').textContent='Pet Cove'
   $('#mode').textContent='Back to HQ'
   $('#bank').innerHTML=icon('block')+state.balance
   $('nav').innerHTML=['Build','Crew','Flags','HQ'].map(k=>'<button data-nav="'+k+'" class="'+(tab===k?'chosen':'')+'">'+icon(k)+({Crew:'Pets',Flags:'Flags',HQ:'House',Build:'Build'})[k]+'</button>').join('')
   return
 }
 $('h1').textContent=gallery?(gallery==='inside'?room:categories[gallery]):LIVE_HOUSE?'My House':state.building?'My Build':'My HQ';
 $('#mode').textContent=gallery?'Back to HQ':LIVE_HOUSE?'Help':state.building?'Preview':'Build my own';
 $('#bank').innerHTML=icon('block')+state.balance;
 $('nav').innerHTML=['Build','Inside','Pets','Awards'].map(k=>'<button data-nav="'+k+'" class="'+((tab|| (inside?'Inside':'Build'))===k?'chosen':'')+'">'+icon(k)+(inside&&k==='Inside'?'Outside':k)+'</button>').join('')
}
resize();rebuild();hud();requestAnimationFrame(draw);



const panel=$('#panel'),stages=['Site','Cabin','Castle','HQ','Hero','Islands'];
function note(text){
 clearTimeout(timer);$('#note').textContent=text;$('#note').className=tab?'up':'';$('#note').style.opacity=1;
 timer=setTimeout(()=>$('#note').style.opacity=0,2250)
}
function item(action,i,label,bottom,chosen,top){
 return '<button class="tile '+(chosen?'chosen':'')+'" data-do="'+action+'" data-i="'+i+'">'+top+label+'<b>'+bottom+'</b></button>'
}
function shop(type,list){
 return '<div class="options">'+list.map(([label,col,hi,price],i)=>item(type,i,label,state[type]===i?'Equipped':LIVE_HOUSE||state.owned.includes(type+i)?'Use':price+' blocks',state[type]===i,'<span class="swatch" style="background:linear-gradient(105deg,'+col+' 70%,'+hi+' 70%)"></span>')).join('')+'</div>'
}
let section="Parts";
function show(k=''){
 tab=k;hud();panel.hidden=!k;$('#note').style.opacity=0;
 if(!k)return;
 let html='<div class="row"><h2>'+({Build:cove?'Build Pet Cove':'Build your HQ',Pets:'Dragon den',Awards:'Trophy hunt',Crew:'My crew',Cove:'Pet Cove',Focus:'Camera',Flags:'Perfect pennants'}[k])+'</h2><button data-do="close" class="close" aria-label="Close">'+icon('close')+'</button></div>';
 if(k==='Crew')html+=coveMenu()
 else if(k==='Focus')html+=focusMenu()
 else if(k==='Flags')html+='<p>Perfect levels light up flags on the dock. Your best stays safe.</p><div class="options">'+[1,5,10,20,30,47].map((n,i)=>'<div class="tile '+(state.perfect>=n?'chosen':'')+'"><span style="color:'+['#ff4352','#ff8024','#ffcc31','#32e4b6','#377df0','#fa439b'][i]+'">⚑</span>'+n+' perfect<b>'+(state.perfect>=n?'Flying':n-(state.perfect||0)+' to go')+'</b></div>').join('')+'</div>'
 else if(k==='Build'&&state.building){
  html+=builder()
 }else if(!LIVE_HOUSE&&k==='Build'){
  html+='<button class="gold" data-do="mode">Build my own</button> <span class="hint">Start with walls · 5 blocks</span>'
  html+='<h3>Try any stage for free</h3><div class="options stages">'+stages.map((s,i)=>item('tier',i+1,s,'Stage '+(i+1),state.tier===i+1,'')).join('')+'</div><h3>Choose your colours · demo blocks</h3>'+shop('theme',themes)
 }else if(k==='Pets'){
  if(state.building){
   const mine=parts.filter(i=>i.cat==='pets'&&has(i.id))
   html=html.replace('Dragon den','My pets · '+mine.length+' / 14')
   html+='<div class="row summary"><button class="gold" data-do="cove">'+(has('moat')?'Visit Pet Cove':'Moat opens Pet Cove')+'</button><button class="small" data-do="section" data-i="Pets">House shop</button></div><h3>Dragon den</h3>'
  }
  if(!available('dragon'))html+='<p>Build your dragon first.</p><button class="gold" data-do="part" data-i="p_dragon">Dragon · '+byId.p_dragon.cost+' blocks</button>'
  else html+='<p>Choose a dragon. Tap it to fly!</p>'+shop('pet',pets)+'<div class="row" style="margin-top:.85rem"><span>'+pets[state.pet][0]+' is ready</span><button class="gold" data-do="fly">Take flight</button></div>'
 }else{
  html+='<p>'+state.wins.length+' / 6 found · Tap a card to play.'+(LIVE_HOUSE?' Discover them all to fill your trophy room.':' Earn 100 blocks for each first discovery.')+'</p><div class="options stages">'+challenges.map(([id,name,tier],i)=>item('challenge',i,name,state.wins.includes(id)?'✓ Won':state.building?(available(id)?'Play':'Locked'):'Stage '+tier+'+',state.wins.includes(id),icon('Awards'))).join('')+'</div>'
 }

 panel.innerHTML=html;panel.scrollTop=0
 if(k==='Crew'){
   const homes=inhabitants()
   for(const button of panel.querySelectorAll('[data-do=site]')){
     const id=homes[button.dataset.i]
     if(id&&nickname(id))button.querySelector('b').textContent=nickname(id)
   }
 }
}
let audio;
function chime(pitches){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
  pitches.forEach((freq,i)=>{
   let o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*.095;
   o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.001,at);g.gain.linearRampToValueAtTime(.12,at+.014);g.gain.exponentialRampToValueAtTime(.0001,at+.33);
   o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+.35)
  })
 }catch{}
}
function play(k,focus=false){
 if(k==='bed'){state.night=!state.night;if(!save())return;rebuild();note(state.night?'Good night, Rivet!':'Rise and shine!');return}
 if(k==='build'||k==='awards'){show(k==='build'?'Build':'Awards');return}
 show();
 if(!available(k)){section=sectionFor(byId[rewards[k]]);show('Build');note('Build '+byId[rewards[k]].name+' first');return}
 if(k==='inside'){if(!inside)remember();inside=!inside;rebuild();if(inside)home();else restoreOutside();hud();if(inside)note(state.building?'Find furniture in Build · Inside':'Tap the bed, trophies or computer');return}
 const challenge=challenges.find(q=>q[0]===k);if(!challenge)return;
 const fresh=!state.wins.includes(k);
 if(fresh){state.wins.push(k);if(!LIVE_HOUSE)state.balance+=100;if(!save())return;hud();if(inside&&!focus)rebuild()}
 if(focus){
  if(inside||(!state.building&&state.tier<challenge[2])){inside=false;if(!state.building)state.tier=max(state.tier,challenge[2]);save();rebuild();hud()}
  home()
 }
 times[k]=now;
 chime(fresh?[440,554,659,880,1108]:[523,784]);
 note(({car:'Turbo boost!',rivet:'High five!',ride:'Loop the loop!',rocket:'Blast off!',dragon:pets[state.pet][0]+' takes flight!',gem:'Crystal power!'})[k]+(fresh?(LIVE_HOUSE?'  ★ Trophy won!':'  +100 blocks'):''))
}
panel.onclick=e=>{
 let btn=e.target.closest('button');if(!btn)return;
 const a=btn.dataset.do,id=btn.dataset.i,i=Number(id);
 if(!LIVE_HOUSE&&a==='mode'){swapMode();return}
 if(a==='focus'){focusView(id);return}
 if(a==='cove'){visit(true);return}
 if(a==='site'){chooseSite(id);return}
 if(a==='playSite'){playSite(id);return}
 if(a==='filterPets'){petPicker(panel.dataset.site,id);return}
 if(a==='move'){moveIn(panel.dataset.site,id);return}
 if(a==='name'){
   try{localStorage.setItem(nickKey+id,$('#nickname').value.trim().slice(0,16));note('Nickname saved on this device')}catch{note('This device could not save the name')}
   return
 }
 if(a==='section'){section=id;show('Build');return}
 if(a==='room'){room=id;show('Build');return}
 if(a==='gallery'){openGallery(id);return}
 if(a==='part'||a==='confirm'){
  if(byId[id]?.cat==='cove'&&has(id)){if(!cove)visit(true);chooseSite(id);return}
  if(cove&&byId[id]?.cat==='pets'&&has(id)){show('Crew');note('Choose a home first');return}
  purchase(id,a==='confirm');return
 }
 if(a==='cancel'){show('Build');return}
 if(!LIVE_HOUSE&&a==='refill'&&state.building){state.balance+=500;save();show('Build');note('+500 demo blocks');return}
 if(a==='close'){show();return}
 if(a==='challenge'){play(challenges[i][0],true);return}
 if(a==='fly'){play('dragon',true);return}
 if(!LIVE_HOUSE&&a==='tier'&&!state.building){
  inside=false;state.tier=i;times={};save();rebuild();show();home();chime([392,523,659]);note('Stage '+i+' · '+stages[i-1]);return
 }
 if(LIVE_HOUSE){
  if(a!=='pet'||!has('p_dragon')||!pets[i])return
  state.pet=i;inside=false;if(!save())return
  rebuild();home();show(tab);chime([523,659]);note(pets[i][0]+' equipped');return
 }
 if(a!=='theme'&&a!=='pet')return;
 let [label,,,price]=(a==='theme'?themes:pets)[i];
 if(!state.owned.includes(a+i)){
  if(state.balance<price){note('Find more blocks in Awards');return}
  state.balance-=price;state.owned.push(a+i)
 }
 state[a]=i;
 if(a==='pet'){inside=false;if(!state.building)state.tier=max(5,state.tier);home()}
 save();rebuild();show(tab);chime([523,659]);note(label+' equipped')
};
$('nav').onclick=e=>{
 const k=e.target.closest('button')?.dataset.nav;
 closeGallery();
 if(cove){
  if(k==='HQ')visit(false)
  else if(k){if(k==='Build')section='Pet Cove';show(tab===k?'':k)}
  return
 }
 if(k==='Inside'){
  if(state.building&&!has('walls')){section='Parts';show('Build');note('Build Walls first');return}
  if(state.tier===1){state.tier=2;save()}
  play('inside')
 }else if(k)show(k===tab?'':k)
};
$('#bank').onclick=()=>{if(cove)section='Pet Cove';closeGallery();show(state.building?'Build':'Awards')};
$('#coveLight').onclick=$('#light').onclick=()=>{state.night=!state.night;if(!save())return;rebuild();$('#help').hidden=true};
function openHelp(){
 closeGallery();
 if(LIVE_HOUSE){$('#help').hidden=false;return}
 $('#transfer').hidden=true;$('#copyInfo').textContent='';
 $('#help').hidden=false;$('#reset').textContent='Reset demo';$('#saveinfo').textContent=storeOK?'Demo progress saves in this browser when storage is available.':'Progress lasts until you close this page.'
};
if(LIVE_HOUSE){
 $('#menu').setAttribute('aria-label','Back to Word Forge')
 $('#menu').innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 6L5 16l10 10M6 16h21" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 $('#menu').onclick=()=>cove?visit(false):host.exit()
}else $('#menu').onclick=openHelp
$('#closehelp').onclick=$('#return').onclick=()=>$('#help').hidden=true;
if(!LIVE_HOUSE)$('#reset').onclick=()=>{
 if($('#reset').textContent!=='Reset now?'){$('#reset').textContent='Reset now?';return}
 cove=false;gallery='';section='Parts';state=defaults();times={};inside=false;save();show();rebuild();home();$('#help').hidden=true;note('Fresh start!')
};
function photo(v){hidden=v;$('#hud').hidden=v;show()}
$('#snap').onclick=()=>photo(true);
$('#viewCove').onclick=()=>visit(true)
$('#focus').onclick=()=>show(tab==='Focus'?'':'Focus')
$('#tiltUp').onclick=()=>pitch=min(1.42,pitch+.19)
$('#tiltDown').onclick=()=>pitch=max(.025,pitch-.19)
$('#home').onclick=()=>{show();home()};
const zoom=v=>dist=clamp(dist*v,inside||gallery||cove?7:12,max(82,112/camera.aspect));
$('#plus').onclick=()=>zoom(.83);$('#minus').onclick=()=>zoom(1/.83);
const canvas=renderer.domElement,pointers=new Map(),caster=new T.Raycaster();
function tap(x,y){
 if(hidden){photo(false);return}
 if(tab){show();return}
 caster.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 let nearest=Infinity,choice;
 for(let {o,key,box} of actions){
  const local=caster.ray.clone().applyMatrix4(o.matrixWorld.clone().invert());
  const pt=local.intersectBox(box,V());if(!pt)continue;
  const d=camera.position.distanceTo(pt.applyMatrix4(o.matrixWorld));
  if(d<nearest){choice=key;nearest=d}
 }
 if(choice?.startsWith('plot:')){
   const site=choice.slice(5)
   if(inhabitants()[site])playSite(site);else chooseSite(site)
   return
 }
 if(choice==='portal'){visit(true);return}
 if(choice==='towerView'){focusView('tower');return}
 if(choice?.startsWith('item:')){
  const it=byId[choice.slice(5)]
  if(gallery)setFavourite(it);else{section=sectionFor(it);room=it.room||room;show('Build')}
  return
 }
 if(choice)play(choice);else if(state.tier===1)show('Build')
}
let start,travel;
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);start=[e.clientX,e.clientY];travel=pointers.size>1
};
const spread=()=>{const [a,b]=[...pointers.values()];return max(5,Math.hypot(a[0]-b[0],a[1]-b[1]))};
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return;
 const x=e.clientX,y=e.clientY,gap=pointers.size>1?spread():0;
 pointers.set(e.pointerId,[x,y]);
 if(gap){
  const scale=dist*Math.tan(29*PI/360)/innerHeight,dx=(x-old[0])*scale,dy=(y-old[1])*scale
  const range=cove?11:inside?5:gallery?12:26
  aim.x=clamp(aim.x-dx*cos(yaw)-dy*sin(yaw)*sin(pitch),-range,range)
  aim.z=clamp(aim.z+dx*sin(yaw)-dy*cos(yaw)*sin(pitch),-range,range)
  aim.y=clamp(aim.y+dy*cos(pitch),0,inside?6:14)
  zoom(gap/spread());return
 }
 if(Math.hypot(start[0]-x,start[1]-y)>6)travel=true;
 if(travel){
  yaw-=(x-old[0])*.0075;pitch=clamp(pitch+(y-old[1])*.005,.025,1.42)
 }
};
canvas.onpointerup=e=>{if(pointers.delete(e.pointerId)&&!travel)tap(e.clientX,e.clientY)};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId)};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.0012))},{passive:false});
addEventListener('resize',resize);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowUp')pitch=min(1.42,pitch+.13);if(e.key==='ArrowDown')pitch=max(.025,pitch-.13);if(e.key==='Escape'){photo(false);$('#help').hidden=true}if(e.key==='ArrowLeft')yaw+=.13;if(e.key==='ArrowRight')yaw-=.13;if(e.key==='+')zoom(.9);if(e.key==='-')zoom(1.1)});






function additions(){
 const high=has('floor2'),top=has('floor3'),flat=state.equipped.roof==='roof_deck',peak=flat?(top?9.6:high?7.48:4.22):top?12.6:high?10.42:6.24;
 const o=batch();
 if(has('mailbox')){
  b(2.28,.69,5.9,.22,1.5,.22,oak);b(2.28,1.63,5.9,.84,.68,1.09,scarlet);
  b(2.28,1.63,6.46,.71,.5,.09,steel);b(2.28,1.74,6.52,.52,.09,.04,cream);
  b(2.74,1.98,6,.09,.78,.09,gold);b(2.93,2.29,6,.39,.21,.09,scarlet)
 }
 if(has('fence'))for(let a of [-1,1]){
  for(let i=0;i<10;i++)b(a*(2.1+i*.4),.69,6.94,.28,1.3,.24,cream)
  for(let h of [.49,1])b(a*3.89,h,7.07,3.97,.18,.16,oak)
 }
 if(has('flag')&&!has('tower')){
  b(0,peak+1.08,0,.12,2.68,.12,steel);b(0,peak+2.47,0,.3,.3,.3,gold);
  b(1,peak+1.7,0,1.99,1.12,.18,scarlet);spark(.68,peak+1.73,.12,.69,lemon)
 }
 if(has('chimney')){
  bricks(-2.28,peak-2.19,.18,1.1,2.61,1.05,[0x9b4d36,0xbd6749],.47,.31);
  b(-2.28,peak+.53,.18,1.39,.3,1.33,iron);
  const smoke=batch(o,-2.28,peak+.92,.18);
  b(0,0,0,.41,.41,.41,cream);b(-.35,.65,0,.6,.5,.6,0xf9f2e3);
  animate(smoke,t=>smoke.position.y=peak+.96+.15*sin(2*t));active=o
 }
 if(has('solar')){
  for(let j=0;j<4;j++){
   let x=-.77-j*.56,y=flat?peak+.1:peak-.19-.34*j;
   for(let i=0;i<5;i++){
    b(x,y,2.51-i*.77,.56,.15,.76,0xbddeff);b(x,y+.1,2.51-i*.77,.51,.1,.7,0x1656ab)
   }
  }
 }
 if(has('dish')){
  const dish=batch(o,1.37,peak-.74,-1.77);
  b(0,.38,0,.19,1.36,.19,iron);
  for(let j=-2;j<=2;j++)b(j*.37,1.12+.1*j*j,0,.39,.27,1.81-.29*abs(j),0xd4e4fb);
  b(0,1.59,0,.1,1,.1,steel);b(0,2.12,0,.29,.28,.29,ice,true);animate(dish,t=>dish.rotation.y=t*.8)
 }
 if(has('tower')){tower(6.44,9.87,-.63);hit(root,'towerView',6.44,8,-.63,3.4,5,3.4)}
 if(has('garage')||has('r_racecar')||has('s_rocket'))garage()
 if(has('f_coaster'))coaster()
 if(has('p_dragon')){
  let lift=(top?2.17:high?0:-2.65)-(flat?1.87:0);
  batch();b(3.12,9.29+lift,.05,3.28,.34,4.45,steel);b(3.12,9.46+lift,.05,3.37,.12,4.51,ice,true);
  if(!high)for(let x of [1.94,4.24])b(x,(9.15+lift)/2,-1.92,.35,9.15+lift,.35,iron)
  dragon(lift)
 }
 if(has('moat')){
  batch();
  for(let a of [-1,1]){
   for(let i=0;i<10;i++)b(a*8.99,.24,3.62-i,.97,.36,.998,pick(river));
   b(a*6.1,.15,4.62,5.65,.32,1.62,0x14cbda)
  }
  outposts()
 }
}



function swapMode(){
 cove=false;outsideView=null;
 if(!state.building)state.preview=state.tier;
 state.building=!state.building;
 state.tier=state.building?frame(state):state.preview;
 inside=false;times={};section='Parts';save();rebuild();home();show(state.building?'Build':'');
 if(!state.building)note('Preview · Your build is saved')
}
$('#mode').onclick=()=>cove?visit(false):gallery?closeGallery():LIVE_HOUSE?openHelp():swapMode();
function purchase(id,confirmed){
 const it=byId[id];if(!state.building||!it)return;
 const action=has(id)?'equip':'buy';
 if(locked(state,it)){note('Build '+byId[it.needs].name+' first');return}
 if(has(id)){
  if(!confirmed&&collectible(it)){setFavourite(it);return}
  if(!isLook(it)||confirmed){note('Already built');return}
  if(!LIVE_HOUSE)state.equipped[it.cat]=id
 }else{
  if(state.balance<it.cost){section=sectionFor(it);show('Build');note('You need '+(it.cost-state.balance)+' more blocks');return}
  if(!confirmed){
   panel.innerHTML='<h2>Buy '+it.name+'?</h2>'+(it.activity?'<p>'+it.activity+' with any pet.</p>':'')+'<p>'+it.cost+(LIVE_HOUSE?' blocks · ':' demo blocks · ')+(state.balance-it.cost)+' left after purchase</p><div class="row"><button class="small" data-do="cancel">Not now</button><button class="gold" data-do="confirm" data-i="'+id+'">Buy!</button></div>';
   return
  }
  if(!LIVE_HOUSE&&!buy(state,id))return
 }
 if(collectible(it))state.featured[it.cat]=it.id;
 if(!save(action,id))return
 state.tier=frame(state)
 if(it.cat==='cove'){
   if(!cove)visit(true);else rebuild()
   focusSite(id);chooseSite(id);note(it.name+' built! Pick a pet');return
 }
 if(cove){rebuild();show('Crew');note('Choose a home for '+it.name);return}
 inside=it.cat==='inside';show();rebuild();home();chime([392,523,659,784]);note(it.name+(isLook(it)?' equipped':' built!'))
}

// Put one favourite per category on the main island. Each collection has
// its own stepped island so even a complete save stays easy to explore.
function collected(cat){
 return parts.filter(it=>it.cat===cat&&collectible(it)&&has(it.id))
}
function exhibit(it,x,y,z,size,turn=0,guest=false){
 const model=it.spec?companionModels().pet(root,x,y,z,it.spec,1):batch(root,x,y,z)
 if(!it.spec)sculpt(it.id,b,beam)
 const bounds=new T.Box3()
 for(const data of builds.get(model).values()){
  const v=V()
  for(let j=0;j<data.p.length;j+=3)bounds.expandByPoint(v.fromArray(data.p,j))
 }
 const center=bounds.getCenter(V()),dim=bounds.getSize(V())
 const scale=size/max(dim.x,dim.y,dim.z)
 for(const data of builds.get(model).values()){
  for(let j=0;j<data.p.length;j+=3){data.p[j]-=center.x;data.p[j+1]-=bounds.min.y;data.p[j+2]-=center.z}
 }
 for(const child of model.children)child.position.sub(V(center.x,bounds.min.y,center.z))
 model.scale.setScalar(scale);model.rotation.y=turn
 if(guest)return model
 hit(model,'item:'+it.id,0,dim.y/2,0,max(dim.x,5),max(dim.y,5),max(dim.z,5))
 if(it.cat==='pets'||it.cat==='sky'){
  animate(model,t=>{model.position.y=y+(it.cat==='sky'?.25:.12)*(1+sin(t*2+x));model.rotation.y=turn+.2*sin(t*1.8+z)})
 }
}
function companionModels(){
 return companions({batch,b,beam,glow,shade,turn:a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a)})
}
// Only assignments travel back to the host. Vault and house IDs never overlap.
function covePets(){
 const vault=(state.vaultPets||[]).filter(p=>p.copies>0).map(spec=>({
   id:'pet:'+spec.id,name:spec.name,icon:spec.icon,spec
 }))
 return [...parts.filter(it=>it.cat==='pets'&&has(it.id)),...vault]
}
function residentInfo(id){return covePets().find(it=>it.id===id)}

function inhabitants(){
 const occupied={},available=covePets()
 for(const [site,pet] of Object.entries(state.residents||{})){
   if(plots[site]&&(site.startsWith('dock')||has(site))&&available.some(it=>it.id===pet)&&!Object.values(occupied).includes(pet))occupied[site]=pet
 }
 for(const site of ['dock1','dock2','dock3']){
   const pet=available.find(p=>!Object.values(occupied).includes(p.id))
   if(!occupied[site]&&pet)occupied[site]=pet.id
 }
 return occupied
}
function coveScene(){
 env=batch();env.userData.noShadow=true
 if(!state.night){
   for(let j=0;j<15;j++){
     const x=rand()*60-30,y=-19+rand()*14
     if(abs(x)<12)continue
     for(let i=-2;i<=2;i++)b(x+i*1.45,y,-24,1.54,2.3-.81*abs(i),1.7,0xfff8e9)
   }
 }
 const homes=inhabitants()
 const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(state.night){
   for(let i=0;i<190;i++)spark((rand()-.5)*68,-24+rand()*28,-24,.07+rand()*.17,0xfff8dc)
 }
 const players=['dock1','dock2','dock3'].filter(k=>homes[k])
 const volley=moving&&players.length>=2
 const pass=t=>(t*.67)%players.length
 if(volley){
   const ball=batch()
   for(let i=-1;i<=1;i++)b(i*.19,0,0,.19,.55,.55,i===0?cream:i>0?scarlet:lemon)
   animate(ball,t=>{
     const i=Math.floor(pass(t)),u=pass(t)-i
     const a=plots[players[i]][0],end=plots[players[(i+1)%players.length]][0]
     ball.position.set(a+(end-a)*u,2.08+1.37*sin(PI*u),6.39)
     ball.rotation.z=t*4
   })
 }
 let phase=0
 islandCove({batch,b,beam,animate,hit,tree,flower,rand,pick,has,glow,night:state.night,moving,perfect:state.perfect||0,resident(site,x,z){
   const id=homes[site]
   if(!id)return
   const offset=(phase++*6.3)%17
   const progress=t=>{
     const elapsed=age(site)
     if(elapsed<3.6)return elapsed/3.6
     if(!moving||volley&&players.includes(site))return 0
     const cycle=times[site]==null?(t+offset)%17:elapsed%17
     return cycle<3.6?cycle/3.6:0
   }
   const size=site.startsWith('dock')?1.68:1.55
   const info=residentInfo(id),spec=info.spec
   const pet=id==='p_dragon'?dragon(0,true):exhibit(info,x,0,z,spec?.base?size*1.13:size,0,true)
   const flyer=spec&&['dragon','bee','owl','parrot','alien','star','falcon','phoenix','ptero','wyvern','griffin','drone'].includes(spec.base||spec.id)
   if(moving&&spec?.rarity==='legendary'){
     const stars=batch()
     for(const a of [-1,1]){
       spark(a*.74,.85,a*.28,.22,0xffdf62)
       spark(a*.45,1.4,-a*.25,.15,0xfffbd5)
     }
     animate(stars,t=>{
       stars.position.copy(pet.position)
       stars.rotation.y=t*1.9+offset
       stars.scale.setScalar(.85+.16*sin(4*t+offset))
     })
   }
   if(id==='p_dragon')pet.scale.setScalar(.38)
   hit(pet,'plot:'+site,0,.6/pet.scale.x,0,1.45/pet.scale.x,1.7/pet.scale.x,1.4/pet.scale.x)
   if(site==='c_pool'||site==='c_hero'||site==='c_dragon'){
     for(let i=0;i<7;i++){
       const particle=batch()
       const splash=site==='c_pool',a=TAU*i/7
       b(0,0,0,.12,.17,.12,splash?0xe0ffff:i%2?lemon:scarlet,true)
       animate(particle,t=>{
         particle.visible=progress(t)>0
         if(!particle.visible)return
         const f=(t*2+i/7)%1
         particle.position.set(pet.position.x+cos(a)*(.42+.31*f),
           splash?.75+.52*sin(f*PI):pet.position.y-.75*f,
           pet.position.z+sin(a)*.52)
         particle.scale.setScalar(1-f*.7)
       })
     }
   }
   if(site==='c_pool'&&moving){
     const ripple=batch()
     for(let i=0;i<12;i++){
       const edge=k=>[.61*cos(k*TAU/12),0,.46*sin(k*TAU/12)]
       beam(edge(i),edge(i+.76),.045,0xccffff,.05,true)
     }
     animate(ripple,t=>{
       const [dx,,dz]=pathFor(site,progress(t))
       ripple.position.set(x+dx,.787,z+dz)
       ripple.scale.setScalar(.96+.15*sin(5*t))
     })
   }
   let fruit
   if(site==='c_feed'){
     fruit=batch();b(0,0,0,.35,.35,.35,scarlet);b(.08,.22,0,.16,.11,.16,0x9adc29)
   }
   animate(pet,t=>{
     const u=progress(t),[dx,y,dz,roll]=pathFor(site,u)
     pet.position.set(x+dx,elevation(z)+y+.035*(1+sin(t*3+x)),z+dz)
     if(moving&&flyer&&site!=='c_pool'&&site!=='c_beds'){
       pet.position.y+=(.21+.14*sin(3*t+offset))*(1-sin(PI*u))
     }
     pet.rotation.set(0,site==='c_reef'?PI*sin(u*PI):site==='c_pool'?.84*cos(u*TAU)*sin(u*PI):-.045*x+.14*sin(t*1.8+z),roll)
     if(volley&&players.includes(site)&&age(site)>3.6){
       const d=abs(pass(t)-players.indexOf(site))
       pet.position.y+=.29*max(0,1-4*min(d,players.length-d))
     }
     if(fruit)fruit.position.set(x+1.35*sin(TAU*u+.7),y+.34,z+1.34)
   })
 }})
 bake();renderer.shadowMap.needsUpdate=true
}
function visit(on){
 if(on&&!has('moat')){section='Parts';show('Build');note('Build the moat to open Pet Cove');return}
 if(on&&!cove&&!inside&&!gallery)remember()
 gallery='';inside=false;cove=on;show();rebuild()
 if(on){home();note('Tap a pet to play or a + to build')}
 else restoreOutside()
}
function siteName(site){return byId[site]?.name||'Dock '+site.slice(-1)}
function focusSite(site){
 const [x,z]=plots[site]
 show();aim.set(x,elevation(z)+(site==='c_hero'?3.2:site==='c_dragon'||site==='c_tree'?2.4:1.32),z)
 yaw=-.09;pitch=.56;dist=(site==='c_hero'?19:site==='c_dragon'||site==='c_tree'?17:11)*max(1,.86/camera.aspect)
}
function playSite(site){
 const pet=inhabitants()[site]
 if(!pet){chooseSite(site);return}
 focusSite(site);times[site]=now
 const name=nickname(pet)||residentInfo(pet).name
 note(name+' · '+(byId[site]?.activity||'Dock jump!'))
 chime([523,659,784])
}
function nickname(pet){
 try{return localStorage.getItem(nickKey+pet)||''}catch{return ''}
}
function chooseSite(site){
 if(!plots[site]||!cove)return
 if(!site.startsWith('dock')&&!has(site)){section='Pet Cove';show('Build');purchase(site,false);return}
 const pet=inhabitants()[site]
 show('Cove')
 panel.innerHTML='<div class="row"><h2>'+siteName(site)+'</h2><button class="close" data-do="close" aria-label="Close">'+icon('close')+'</button></div>'+
 '<p>'+(byId[site]?.activity||'Tap to jump on the dock')+'</p>'+
 (pet?'<div class="row"><button class="gold" data-do="playSite" data-i="'+site+'">▶ Play</button><input id="nickname" aria-label="Pet nickname" maxlength="16" placeholder="Nickname"><button class="small" data-do="name" data-i="'+pet+'">Name</button></div><p class="hint">Nicknames stay on this device.</p>':'')+
 '<div id="petPicker"></div>'+
 '<button class="small" data-do="section" data-i="Pets">Shop for pets</button>'
 panel.dataset.site=site
 petPicker(site)
 if(pet)$('#nickname').value=nickname(pet)
}
function petPicker(site,filter='All'){
 const homes=inhabitants(),all=covePets(),vault=all.filter(it=>it.spec)
 const current=homes[site],buddy=state.vault?.pet?.id
 const sorted=vault.sort((a,b)=>Number(b.spec.id===buddy)-Number(a.spec.id===buddy)||Number(!!b.spec.base)-Number(!!a.spec.base)||a.name.localeCompare(b.name))
 const house=all.filter(it=>!it.spec)
 const groups={All:[...sorted,...house],Vault:sorted,Armoured:sorted.filter(it=>it.spec.base),House:house}
 const tabs=Object.entries(groups).filter(([,list])=>list.length).map(([name,list])=>
   '<button class="small '+(filter===name?'chosen':'')+'" data-do="filterPets" data-i="'+name+'">'+name+' '+list.length+'</button>').join('')
 const tiles=groups[filter].map(it=>{
   const old=Object.keys(homes).find(k=>homes[k]===it.id)
   const action=it.id===current?'Here':old?(current?'Swap · ':'From ')+siteName(old):'Move here'
   const label=it.spec?.id===buddy?'With Rivet':it.spec?.rarity||'House'
   const top='<span class="origin '+(it.spec?.rarity||'')+'">'+label+'</span><span class="symbol">'+it.icon+(it.spec?.base?' 👑':'')+'</span>'
   return item('move',it.id,it.name,action,it.id===current,top)
 }).join('')
 const picker=$('#petPicker')
 picker.innerHTML='<h3>Choose a pet for '+siteName(site)+'</h3>'+
   (vault.length?'<div class="petTabs">'+tabs+'</div>':'')+
   '<div class="parts petChoices">'+tiles+'</div>'
 for(const tile of picker.querySelectorAll('[data-do=move]')){
   const name=nickname(tile.dataset.i)
   if(name)tile.querySelector('.symbol').nextSibling.textContent=name
 }
 if(filter!=='All')picker.scrollIntoView({block:'nearest'})
}
function moveIn(site,pet){
 if(!plots[site]||!residentInfo(pet)||(!site.startsWith('dock')&&!has(site)))return
 const homes=inhabitants(),old=Object.keys(homes).find(k=>homes[k]===pet)
 if(old){if(homes[site])homes[old]=homes[site];else delete homes[old]}
 homes[site]=pet;state.residents=homes
 if(!save())return
 rebuild();playSite(site)
}
function coveMenu(){
 const homes=inhabitants()
 const count=covePets().filter(p=>p.spec).length
 return (count?'<p><strong>★ '+count+' Vault pets</strong> can move in for free. Your buddy stays with Rivet!</p>':'')+
 '<p>Choose a home to move or name a pet. Tap a pet on the island to play.</p><div class="parts homes">'+
 Object.keys(plots).filter(s=>s.startsWith('dock')||has(s)).map(site=>{
 const it=residentInfo(homes[site])
 return item('site',site,siteName(site),it?.name||'Move in',!!it,'<span class="symbol">'+(it?.icon||'＋')+'</span>')
 }).join('')+'</div><div class="row summary"><button class="gold" data-do="section" data-i="Pet Cove">Build habitats</button><button class="small" data-do="section" data-i="Pets">House shop</button></div>'
}
function remember(){outsideView={yaw,pitch,dist,point:aim.clone(),aspect:camera.aspect}}
function restoreOutside(){
 if(outsideView){
   yaw=outsideView.yaw;pitch=outsideView.pitch;dist=outsideView.dist*min(1,outsideView.aspect)/min(1,camera.aspect)
   aim.copy(outsideView.point);outsideView=null
 }else home()
}
function focusView(name){
 if(name==='cove'){visit(true);return}
 if(name==='all'){show();home();return}
 show();yaw=name==='tower'?.48:-.18;pitch=.29
 const [x,y,z,d]={house:[0,4,0,35],tower:[6.44,7.35,-.63,31],island:[21,2,-1.5,24]}[name]
 aim.set(x,y,z);dist=d*max(1,1.1/camera.aspect)
}
function focusMenu(){
 const options=cove?['all']:['all','house',...(has('tower')?['tower']:[]),...(has('moat')?['island','cove']:[])]
 return '<div class="options">'+options.map(k=>item('focus',k,({all:'Overview',house:'House',tower:'Tower',island:'Crystal',cove:'Pet Cove'})[k],'Look here',false,'')).join('')+'</div><p>Drag to turn and tilt. Slide two fingers to move, or pinch to zoom.</p>'
}

function featuredModels(){
 const slots=inside?{inside:[0,.32,.97,1.69,.15]}:{
  garden:[-4.92,.73,7.79,1.78,.18],pets:[2.16,.33,7.7,1.68,-.32],
  rides:[-6.75,.21,5.96,2.16,.28],fun:[8.38,.84,5.64,2.42,-.29],
  sky:[-5.52,7.82,1,2.83,.16]
 }
 for(const [cat,spot] of Object.entries(slots)){
  const list=collected(cat),it=list.find(i=>i.id===state.featured[cat])||list[0]
  if(!it)continue
  const [x,y,z,size]=spot
  if(cat!=='sky'){
   batch();b(x,y-.23,z,size,.43,size,steel);b(x,y-.055,z,size,.09,size,ice,true)
  }
  exhibit(it,...spot)
 }
}
function galleryItems(){
 return collected(gallery).filter(it=>gallery!=='inside'||it.room===room)
}
function galleryScene(){
 const list=galleryItems(),cols=min(4,Math.ceil(Math.sqrt(list.length))),rows=Math.ceil(list.length/cols)
 const base=batch()
 for(let i=0;i<list.length;i++){
  const row=floor(i/cols),n=min(cols,list.length-row*cols)
  const x=(i%cols-(n-1)/2)*4.45,z=(row-(rows-1)/2)*3.96,y=(rows-row-1)*1.98
  const selected=state.featured[gallery]===list[i].id
  active=base
  b(x,y/2-1.27,z,4.42,y+2.3,3.91,iron)
  b(x,y-.24,z,4.39,.4,3.89,selected?gold:steel)
  b(x,y+.02,z,4.1,.1,3.68,selected?lemon:ice,true)
  b(x,y+.12,z,3.94,.12,3.49,gallery==='inside'?oak:0x287584)
  exhibit(list[i],x,y+.2,z,2.91,.21)
 }
}
function openGallery(cat){
 gallery=cat;inside=false;show();rebuild();home();note('Tap a favourite to display it at HQ');$('#note').className='up'
}
function closeGallery(){
 if(!gallery)return
 gallery='';show();rebuild();home()
}
function setFavourite(it){
 state.featured[it.cat]=it.id;gallery='';inside=it.cat==='inside'
 if(!save())return
 show();rebuild();home();chime([523,784]);note(it.name+' on display')
}
function builder(){
 const cat=Object.keys(categories).find(k=>categories[k]===section)||'build'
 const all=parts.filter(it=>it.cat===cat)
 const rooms=[...new Set(all.map(it=>it.room).filter(Boolean))]
 if(rooms.length&&!rooms.includes(room))room=rooms[0]
 const rows=all.filter(it=>!it.room||it.room===room)
 const tabs=(labels,field,current)=>'<div class="options cats '+field+'">'+labels.map(c=>'<button class="small '+(current===c?'chosen':'')+'" data-do="'+field+'" data-i="'+c+'">'+c+'</button>').join('')+'</div>'
 const buttons=rows.map(it=>{
  const got=has(it.id),using=state.equipped[it.cat]===it.id||(state.featured[cat]||collected(cat)[0]?.id)===it.id
  const status=got&&cat==='cove'?'Visit':locked(state,it)?byId[it.needs].name+' first':got?(using?'Using':isLook(it)?'Use':collectible(it)?'Display':'✓ Built'):it.cost+' blocks'
  const swatch=it.color==='rainbow'?'linear-gradient(90deg,#ff5151,#ffc431,#54dc77,#4a86ff,#c95bff)':it.color
  const pic=it.color?'<span class="swatch" style="background:'+swatch+'"></span>':cat==='build'?'':'<span class="symbol">'+it.icon+'</span>'
  return item('part',it.id,it.name,status,got&&(!isLook(it)||using),pic)
 }).join('')
 const count=rows.filter(i=>has(i.id)).length
 return tabs(cove?['Pet Cove','Pets']:Object.values(categories),'section',section)+(cat==='cove'?'<p>'+(has('moat')?'Free dock included · Tap a habitat to choose a pet.':'Build the moat to unlock these plots and a free dock.')+'</p>':'')+(rooms.length?tabs(rooms,'room',room):'')+
 '<div class="parts">'+buttons+'</div><div class="row summary"><span>'+count+' / '+rows.length+' owned</span>'+
 (!cove&&rows.some(i=>has(i.id)&&collectible(i))?'<button class="small chosen" data-do="gallery" data-i="'+cat+'">View in 3D</button>':'')+
 (LIVE_HOUSE?'': '<button class="small" data-do="refill">+500 demo blocks</button>')+'</div>'
}

if(!LIVE_HOUSE){
$('#copyHouse').onclick=()=>{$('#transfer').hidden=!$('#transfer').hidden}
function importHouse(paste){
 const info=$('#copyInfo')
 try{
  const raw=paste?prompt('Paste the Word Forge backup from the parent screen. It stays on this device.'):localStorage.getItem('wordforge.v1')
  if(!raw){info.textContent=paste?'No backup pasted.':'No game save here. Use Copy backup on the game’s parent screen, then Paste backup here.';return}
  let data
  try{data=JSON.parse(raw)}catch{info.textContent='Invalid backup. Nothing changed.';return}
  const {owned,equipped,count,added}=copyHouse(state,data)
  if(!count){info.textContent='This save has no house purchases yet. Nothing changed.';return}
  const next={...state,owned,equipped,building:true,preview:state.building?state.preview:state.tier}
  next.tier=frame(next)
  localStorage.setItem(key,JSON.stringify(next))
  state=next;inside=false;times={};section='Parts';show();rebuild();home()
  info.textContent=count+' / '+count+' house items matched. '+added+' added to the demo. Your game save is unchanged.'
  $('#transfer').hidden=true
 }catch(e){info.textContent=e.message||'Unable to copy. Check browser storage.'}
}
$('#localCopy').onclick=()=>importHouse(false)
$('#pasteCopy').onclick=()=>importHouse(true)
}else host.ready()
}
