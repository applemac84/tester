import * as T from 'three'
import {companions} from './companions.js'
import {portraitFor,displayCard} from '../fortress/portraits.js'
const {RARITY,SKINS,PETS,CHESTS,ALL_ITEMS:items}=VAULT_DATA,voices=ANNOUNCER
const $=s=>document.querySelector(s),PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,floor}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const find=id=>items.find(i=>i.id===id)
const types=Object.keys(CHESTS),storage='word-forge.sky-jungle.demo.1'
function fresh(){return {bank:840,chests:[2,1,1],skin:'classic',pet:'fox',first:true,owned:Object.fromEntries(items.filter(i=>['classic','ice','lava','mint','fox','bee','panda','unicorn'].includes(i.ref)||(i.kind==='card'||i.kind==='shiny')&&items.indexOf(i)<43).map(i=>[i.id,1]))}}
let state
function save(){try{localStorage.setItem(storage,JSON.stringify(state))}catch{$('#warning').hidden=false}}
function roll(index){
 const box=CHESTS[types[index]],guaranteed=index===2&&state.first
 let r=Math.random()*100,key='common'
 for(const [k,chance] of Object.entries(box.odds)){r-=chance;if(r<0){key=k;break}}
 const pool=items.filter(it=>it.rarity===key&&!it.base&&['pet','skin','shiny'].includes(it.kind)&&it.ref!=='classic')
 const newItems=pool.filter(it=>!state.owned[it.id]),source=newItems.length&&Math.random()<.7?newItems:pool
 const prize=guaranteed?find('pet:dragon'):source[floor(Math.random()*source.length)]
 if(guaranteed)state.first=false
 const dupe=state.owned[prize.id]?RARITY[prize.rarity].dupe:0
 const [a,z]=box.blocks,amount=a+floor(Math.random()*(z-a+1))+dupe
 state.bank+=amount;state.chests[index]--;state.owned[prize.id]=(state.owned[prize.id]||0)+1
 save();return {prize,dupe,amount}
}

function startVault(){
const host=LIVE_VAULT?window.frameElement?.wordForgeVault:null
if(LIVE_VAULT&&!host){
 $('#warning').hidden=false
 return
}
state=LIVE_VAULT?host.read():fresh()
if(!LIVE_VAULT)try{state=JSON.parse(localStorage.getItem(storage))||state}catch{}
function refresh(){
 state={...host.read(),mute:state.mute}
}
let renderer
try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{
 if(host)host.fallback()
 else $('#error').hidden=false
 return
}
$('#scene').append(renderer.domElement)
if(host)renderer.domElement.addEventListener('webglcontextlost',host.fallback)

renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.22,190);
const dir=new T.DirectionalLight(0xffedd1,2.23);
dir.position.set(-8,17,11);dir.castShadow=true;
Object.assign(dir.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.1,far:65});dir.shadow.mapSize.set(1536,1536);dir.shadow.bias=-.00035;dir.shadow.normalBias=.028;
const hemi=new T.HemisphereLight(0xfff9f4,0xb8cbe4,1.79),rim=new T.DirectionalLight(0xffbc68,1.65);rim.position.set(9,7,-12);scene.add(dir,hemi,rim);
scene.fog=new T.Fog(0x91e4ff,34,85);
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
 const s=new T.Sprite(glowMats.get(c));s.position.set(x,y,z);s.scale.setScalar(size);active.add(s)
}


root=new T.Group();scene.add(root);builds=new Map()
const dark=0x13203b,coal=0x253143,stone=[0x939486,0xbaba9e,0x87897d,0xd5c9a3,0xa8b29b],grass=[0x72b31b,0x92d824,0x559e23,0x448c13],green=0x039754,white=0xfffbee,amber=0xffa015,yellow=0xffe26b,water=0x02bfc5,red=0xf73728
const sides=[-1,1],cubeAt=(x,y,z,s,c,l)=>b(x,y,z,s,s,s,c,l)
const turn=(a,axis='z')=>new T.Quaternion().setFromAxisAngle(axis==='z'?V(0,0,1):V(1,0,0),a)
function tuft(x,y,z,s){
 for(let i=-1;i<=1;i++)cubeAt(x+i*s*.64,y+rand()*s*.5,z+.1,s*.85,pick(grass))
}
function flowers(x,y,z,s){
 tuft(x,y,z,s)
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])cubeAt(x+dx*s*.33,y+s*.6+dy*s*.33,z+s*.43,s*.41,red)
 cubeAt(x,y+s*.6,z+s*.58,s*.38,yellow)
}
function ledge(x,y,z,w,d,h,moss=true){
 b(x,y-h/2,z,w,h,d,0x60675b)
 const cols=Math.ceil(w/.83)
 for(let row=0;row<Math.ceil(h/.71);row++)for(let i=0;i<cols;i++){
  const dx=(i+.5)*w/cols-w/2
  b(x+dx,y-row*.71-.35,z+d/2,w/cols-.015,.68,.18+rand()*.13,pick(stone))
  if(!row&&moss)b(x+dx,y-.09,z+d/2,w/cols+.01,.15+rand()*.43,.39,pick(grass))
 }
 b(x,y,z,w+.13,.15,d+.2,moss?0x8bcc26:cream)
}
function crystal(x,y,z,s){
 for(let i=-1;i<=1;i++){
  const h=s*(i===0?1.6:.86)
  b(x+i*s*.53,y+h/2,z,s*.57,h,s*.5,i?0x19bbef:0x68ffff,false,turn(-i*.29))
  cubeAt(x+i*s*.64,y+h,z,s*.32,ice,true)
 }glow(x,y+.6*s,z+.41,ice,s*2.7)
}
function tree(x,y,z,s){
 b(x,y+1.15*s,z,.81*s,2.36*s,.81*s,oak)
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++){
  if(abs(i)+abs(k)+j>3)continue
  cubeAt(x+i*s*.84,y+(2.29+j*.68+rand()*.24)*s,z+k*.85*s,s*1.07,pick(grass))
 }
}
const falls=[]
function island(x,y,z,s,temple=false){
 b(x,y,z,10*s,.7*s,7*s,0x6db82a)
 for(let i=-4;i<=4;i++){
  const h=1.5+(5-abs(i))*rand()*1.6
  b(x+i*s,y-h*s*.5,z,1.03*s,h*s,6.9*s,pick(stone))
  tuft(x+i*s,y+.27*s,z+3.36*s,.7*s)
 }
 tree(x-3.5*s,y,z,1.16*s);tree(x+3.6*s,y,z+.35*s,.92*s)
 if(temple){
  for(let i=0;i<6;i++){
   const w=6.2-i*.78
   b(x,y+(.73+i*.88)*s,z,w*s,.92*s,w*s,0xd9ad5b)
   b(x,y+(1.15+i*.88)*s,z,w*s+.32,.21*s,w*s+.32,i%2?0xffdd75:0x80be21)
  }
  for(let j=0;j<15;j++)b(x,y+(.46+j*.28)*s,z+(3.6-j*.15)*s,1.45*s,.29*s,.54*s,0xf8d787)
  b(x,y+4.92*s,z+1.39*s,1.6*s,1.77*s,.2*s,0x114634)
  b(x,y+5*s,z+1.55*s,.83*s,.83*s,.12,0x67ffd2,true,turn(PI/4));glow(x,y+5*s,z+1.8*s,ice,4)
 }
 for(const a of sides){
  const xx=x+a*2.44*s,zz=z+3.71*s
  b(xx,y-7,zz,1.15*s,14.8,.42,0x19cee4)
  for(let j=-2;j<=2;j++){
   b(xx+j*.23*s,y-7,zz+.23,.22*s,14.73,.2,pick([0x22ccff,0x89ffff,0x05acce]))
   falls.push([xx+j*.23*s,y,zz+.39])
  }
 }
}
const terrain=batch()
b(0,-.39,0,56,.69,60,water)
for(let i=0;i<520;i++){
 let x=rand()*40-20,z=rand()*21-10
 b(x,0,z,rand()*1.23+.3,.045,.07+rand()*.34,pick([0x68ffff,0x04d5c9,0x0ca7b8,0x1ffade]),true)
}
for(let j=0;j<40;j++)b(rand()*72-36,rand()*10-2,-30-rand()*20,4+rand()*8,rand()*3+1,6,white,true)
island(3.5,6.13,-24,1.32,true);island(-11,5.09,-18,.67);island(15,7,-22,.67);island(-6,11,-29,.43)
function bridge(x,y,z,X,Y,Z){
 const point=(i,h)=>{let u=i/22;return [x+(X-x)*u,y+(Y-y)*u-1.82*sin(u*PI)+h,z+(Z-z)*u]}
 for(let i=0;i<22;i++){
  const [xx,yy,zz]=point(i,0)
  b(xx,yy,zz,.59,.21,1.47,oak)
  for(let a of sides){
   const pt=(i,h)=>{const p=point(i,h);p[2]+=a*.64;return p}
   if(i%2===0)beam(pt(i,0),pt(i,1.26),.11,oak)
   beam(pt(i,1.26),pt(i+1,1.26),.096,0xc58139)
  }
 }
}
bridge(-8.6,5,-17,-1,6.77,-20)
const foam=batch()
for(let [x,y,z] of falls)for(let j=0;j<3;j++)b(x,y-rand()*9,z,.1,rand()*.75+.38,.08,0xd4ffff,true)
active=terrain
ledge(0,5.36,-4.6,5.48,3.23,6)
for(let a of sides){
 ledge(a*7.8,5.33,-4.45,5.16,3.5,6)
 ledge(a*4.39,3.72,-4.8,3.1,2.9,4.5)
 ledge(a*10.02,1.62,.9,3.61,5.12,2)
 tree(11.17*a,4,-4,2.95)
 b(10.31*a,5.6,-2.9,1.43,12,1.39,oak)
 beam([11*a,6,-2],[6*a,12,-2],1,oak)
 for(let i=0;i<8;i++){
  let x=(5.75+i*.85)*a
  for(let j=0;j<3;j++)cubeAt(x,11.32+rand()*1.47-i*.12,-1.8+rand()*1.86,1.4,pick(grass))
  if(i%2===0)for(let j=0;j<3+i%3;j++)cubeAt(x,11.22-j*.46,-1,.51,green)
 }
 b(a*8.19,8.9,-3.22,5.7,.47,2.13,oak)
 b(a*8.19,7.09,-4.31,5.43,3.8,.32,0x53311e)
 for(let i=0;i<6;i++)b((5.88+i*.87)*a,7,-4.09,.81,3.6,.11,0x854320)
 for(let i=0;i<7;i++)tuft((5.61+i*.85)*a,9.22,-2.41,.65)
 b(9.91*a,8.21,-.61,.09,2.21,.09,ink)
 cubeAt(9.91*a,7.44,-.54,.81,0xffde65,true)
 for(let h of [6.96,7.92])b(9.91*a,h,-.54,1,.17,.96,oak)
 glow(9.91*a,7.45,0,amber,2.4)
 for(let j=0;j<6;j++)tuft(a*(2.84+j*.65),3.8,-3.1,.76)
 flowers(a*2.35,5.39,-3,.81);flowers(a*5.72,5.4,-2.53,.65)
 crystal(a*8.5,1.76,.21,1.14);flowers(9*a,1.61,3.22,.77)
 ledge(9.37*a,.57,5.7,4.41,2.6,1);flowers(a*7.8,.65,5.96,.96)
}
const ripples=batch()
for(let i=0;i<120;i++)b(rand()*24-12,.068,rand()*19-3,.19+rand()*.68,.041,.045,0xceffff,true)


const chestX=[-5.08,0,5.08]
function chest(i,x){
 const plinth=batch(root,x,0,1.35)
 ledge(0,2.23,0,4.27,3.51,2.73)
 b(0,1.88,0,4.5,.27,3.75,cream)
 b(0,.52,0,4.53,.23,3.81,0xad8551)
 for(let a of sides){
  b(a*1.71,.99,1.96,.29,1.2,.19,gold)
  tuft(a*1.72,2.28,1.51,.41)
  for(let j=0;j<3;j++)cubeAt(a*2.04,1.9-j*.32,2,.33,pick(grass))
 }
 const o=batch(plinth,0,2.34,0)
 const c=[0xac5021,0x1959a3,0xe97705][i],metal=[0x585770,0xc3d4ef,0xffb317][i],edge=[0x9795a0,white,0xffeb79][i],shine=[amber,ice,lemon][i]
 b(0,.79,0,3.85,1.54,2.65,ink)
 for(let j=0;j<4;j++)b(0,.23+j*.345,0,3.91,.317,2.73,shade(c,j%2?1.15:.87))
 for(let h of [.14,1.48]){
  b(0,h,0,4.13,.26,2.93,metal)
  b(0,h+.112,1.493,4.14,.04,.07,edge)
 }
 for(let a of sides){
  for(let u of [1.31,1.89]){
   b(a*u,.79,0,.32,1.53,2.93,metal)
   for(let h of [.33,1.18])cubeAt(a*u,h,1.48,.135,edge)
  }
  if(i)b(a*1.07,.79,1.426,.091,1.26,.09,shine,true)
  if(i===2)beam([0,1.41,1.46],[a*1.26,.15,1.46],.15,yellow)
 }
 const lid=batch(o,0,1.61,-1.36)
 for(let j=0;j<4;j++){
  const d=[2.82,2.68,2.25,1.58][j]
  b(0,.16+j*.299,1.36,3.89,.29,d,shade(c,1.1+j*.1))
  for(let a of sides){
   for(let u of [1.31,1.88])b(a*u,.16+j*.298,1.36,.36,.311,d+.145,metal)
   cubeAt(a*1.31,.16+j*.298,1.47+d/2,.117,edge)
   if(i)b(a*1.034,.16+j*.299,1.36,.088,.31,d+.07,shine,true)
  }
 }
 b(0,.058,1.36,4.11,.149,2.97,edge)
 b(0,-.032,1.36,3.55,.096,2.43,oak)
 const lock=batch(o,0,1.52,1.57)
 if(i<2){
  b(0,0,0,.99,1.04,.35,metal)
  b(0,0,.19,.86,.93,.11,edge)
  cubeAt(0,.11,.22,.31,ink);b(0,-.096,.29,.18,.36,.06,ink)
 }else{
  for(const [z,w,k] of [[0,1.47,metal],[.13,1.21,lemon],[.23,.97,0x007444],[.31,.73,0x16e579]])b(0,0,z,w,w,.21,k,false,turn(PI/4))
  b(-.12,.23,.44,.26,.17,.06,0xcbffeb,true,turn(PI/4));glow(0,0,.5,0x15ff92,1.18)
 }
 const light=batch(o,0,1.61,0)
 b(0,0,0,3.84,.086,2.74,shine,true);glow(0,.21,1.53,shine,5)
 light.visible=false
 return {o,lid,lock,light}
}
const boxes=chestX.map((x,i)=>chest(i,x))
function bot(parent,x,y,z,id,scale){
 const palette=SKINS.find(s=>s.id===id).p.map((c,i)=>c.startsWith('url')?i===0?0xff4784:0x36c5ff:c)
 const [head,shadow,body,eyes,tip]=palette,o=batch(parent,x,y,z)
 o.scale.setScalar(scale)
 beam([0,1.26,-.35],[-.84,.18,-.86],1.16,red,.16)
 b(0,.94,0,1.01,.94,.73,body);b(0,.64,0,1.1,.21,.83,dark)
 b(0,.63,.46,.3,.25,.09,gold);b(0,1.35,0,1.16,.19,.88,red)
 b(0,1.03,.39,.49,.33,.08,white);b(0,1.11,.46,.05,.32,.05,body)
 b(0,1.99,0,1.76,1.19,1.07,head);b(0,2.61,0,1.47,.14,.91,shadow)
 b(0,1.99,.53,1.52,.87,.16,steel);b(0,1.99,.63,1.37,.75,.14,ink)
 b(0,2.84,0,.09,.51,.1,steel);cubeAt(0,3.14,0,.33,tip,true);glow(0,3.14,0,tip,.86)
 for(let a of sides){
  b(a*.32,.44,0,.32,.69,.37,iron);b(a*.34,.21,.09,.57,.4,.73,head);b(a*.34,.074,.12,.62,.14,.79,steel)
  cubeAt(a*.93,2,0,.46,shadow);b(a*1.16,2,0,.14,.4,.4,steel)
  b(a*.32,2.02,.73,.17,.29,.06,eyes,true);glow(a*.32,2,.78,eyes,.54)
  beam([a*.56,1.16,0],[a*1.01,a===1?1.66:.64,.12],.24,steel)
  cubeAt(a*1.06,a===1?1.73:.62,.14,.41,head)
  if(a===1)for(let j=-1;j<=1;j++)b(1.11+j*.12,2,.13,.1,.26,.24,cream)
  if(['gold','rainbow','diamond'].includes(id)){cubeAt(a*.63,1.23,0,.42,tip);beam([a*.58,1,-.2],[a*1.28,1.66,-.42],.27,tip)}
 }
 b(0,1.81,.73,.23,.047,.06,eyes,true)
 models.suit(id,tip,body)
 return o
}
const models=companions({batch,b,beam,glow,shade,turn})
const pet=(p,x,y,z,id,s)=>models.pet(p,x,y,z,PETS.find(it=>it.id===id)||{id},s)
const card=(p,x,y,z,it,s)=>displayCard(models,p,x,y,z,{...it,trim:RARITY[it.rarity].color},s)
const tiger=pet(root,0,5.57,-4.5,'tiger',.275)
for(let j=0;j<2;j++)bot(root,-8.79+j*2.17,5.49,-3.05,['ice','lava'][j],.93)
for(let j=0;j<3;j++)card(root,6.22+j*1.68,5.79,-3.77,items.filter(i=>i.kind==='shiny')[j*7],.255)
const stands=batch()
ledge(-8.09,.83,2.14,2.72,2.8,1.46);ledge(8.09,1.84,1.8,2.49,2.5,2.27)
const figures=batch()
let worn,previewAura
function equipFigures(){
 figures.traverse(m=>{if(m.isMesh)m.geometry.dispose()});figures.clear()
 rivet=bot(figures,-8.09,.93,2.25,state.skin,1.17);rivet.rotation.y=.46
 worn=models.aura(rivet,find('aura:'+state.aura))
 if(state.pet)pet(figures,8.09,1.95,1.88,state.pet,.208).rotation.y=-.42
 bake();renderer.shadowMap.needsUpdate=true
}
equipFigures()


const icon=(paths,fill='none',stroke='#342449')=>'<svg viewBox="0 0 40 40" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+paths+'</svg>'
const block=icon('<path d="M4 12L20 4l16 8v17l-16 8-16-8Z" fill="#f8970c"/><path d="M4 12l16-8 16 8-16 8Z" fill="#fff070"/><path d="M20 20l16-8v17l-16 8Z" fill="#ffcb11"/>')
const icons=[
 icon('<path d="M3 17q0-11 7-11h20q7 0 7 11v17H3Z" fill="#943f10"/><path d="M3 18q0-12 7-12h20q7 0 7 12Z" fill="#e59220"/><path fill="#ffda41" d="M3 18h34v5H3ZM8 6h5v28H8ZM27 6h5v28h-5Z"/><rect x="15" y="17" width="10" height="10" rx="2" fill="#ffe968"/><path stroke-width="3" d="M20 21v2"/>'),
 icon('<path d="M4 13l7-7h6l3 5 3-5h6l7 7v9l-7 2v10H11V24l-7-2Z" fill="#10bde2"/><path d="M9 9l5 10h12l5-10M11 23v6h18v-6" fill="#3160bb"/><path stroke="#abfaff" stroke-width="3" d="M14 9l3 6h6l3-6"/><path fill="#ffdb44" d="M20 17l4 5-4 5-4-5Z"/>'),
 icon('<path d="M5 21V5l11 7h8L35 5v16l3 6-9 8H12L2 27Z" fill="#fff4da"/><path d="M7 11l6 5-6 4ZM33 11l-6 5 6 4Z" fill="#ff95b0"/><path d="M12 22v3m16-3v3m-9 2h2" stroke-width="3"/>'),
 icon('<path fill="#31bbeb" d="M3 11l17-5 8 25-17 5Z"/><path fill="#ffda37" d="M17 5l19 5-6 26-19-5Z"/><path fill="#7635db" d="M19 9l13 3-4 20-13-3Z"/><path fill="#ffda37" stroke="none" d="M25 13l1 5 5 2-5 2-3 5-1-5-5-3 5-1Z"/>')
]
icons.push(icon('<path fill="#60faff" d="M20 2l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z"/><path fill="#f6afff" d="M31 1l2 5 6 2-6 2-2 6-2-6-6-2 6-2Z"/>'),icon('<path fill="#ffbf26" d="M3 8l10 8 7-12 7 12 10-8-4 24H7Z"/><path fill="#eb55ff" d="M20 16l6 6-6 6-6-6Z"/>'))
const tabs=['Chests','Skins','Pets','Cards','Auras','Sets']
let voice
function silence(){if(host)return host.stop();voice?.stop();voice=null}
let ctx
function tone(hz,d=.17,delay=0){
 if(state.mute)return
 try{ctx??=new AudioContext();ctx.resume()
 const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay
 o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.2,at+.012);g.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+d)
 }catch{}
}
async function announce(k){
 if(state.mute)return
 if(host)return host.announce(result.prize.id)
 const reward=result
 try{
  const file=await fetch(pick(voices[k]))
  const clip=await ctx.decodeAudioData(await file.arrayBuffer())
  if(state.mute||reward!==result)return
  voice=ctx.createBufferSource();voice.buffer=clip;voice.connect(ctx.destination);voice.start()
 }catch{tone(990)}
}
let phase='idle',tab=0,chosen=0,taps=0,lastTap=-100,clock=0,started=0,result=null,current,showpiece,angle=0,paused=false
const showcase=new T.Scene(),front=new T.PerspectiveCamera(30,1,.01,100)
front.position.z=20
const keylight=new T.DirectionalLight(0xfff4e5,2.62);keylight.position.set(-3,6,5)
showcase.add(new T.HemisphereLight(0xfffefa,0xc0d8fb,1.72),keylight)
const screen=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x03122c,transparent:true,opacity:.77,depthWrite:false}));screen.position.z=-8;showcase.add(screen)
const rays=new T.Group();showcase.add(rays)
const rayMat=new T.MeshBasicMaterial({transparent:true,opacity:.165,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
const rg=new T.BufferGeometry(),points=[]
for(let i=0;i<20;i++){let a=i*TAU/20;points.push(0,0,0,10*cos(a),10*sin(a),0,10*cos(a+.12),10*sin(a+.12),0)}
rg.setAttribute('position',new T.Float32BufferAttribute(points,3));rays.add(new T.Mesh(rg,rayMat))
const motes=new T.Group(),specks=new T.BoxGeometry(.099,.099,.099),sparkMat=new T.MeshBasicMaterial({color:0xffdc4d})
for(let i=0;i<86;i++){let m=new T.Mesh(specks,sparkMat);m.userData=[rand()*TAU,rand(),rand()];motes.add(m)}
showcase.add(motes)
function display(it){
 if(showpiece){showpiece.traverse(m=>{if(m.isMesh)m.geometry.dispose()});showcase.remove(showpiece)}
 current=it;rotation=angle=0;showpiece=new T.Group();showcase.add(showpiece)
 let child=it.kind==='aura'?bot(showpiece,0,0,0,state.skin,1):it.kind==='skin'?bot(showpiece,0,0,0,it.ref,1):it.kind==='pet'?pet(showpiece,0,0,0,it.ref,1):card(showpiece,0,0,0,it,1)
 previewAura=it.kind==='aura'?models.aura(child,it):null
 bake()
 const bounds=new T.Box3().setFromObject(child),size=bounds.getSize(V())
 child.position.sub(bounds.getCenter(V()))
 showpiece.userData.scale=4.06/max(size.x,size.y,size.z)
 const color=RARITY[it.rarity].color
 rayMat.color.set(color);sparkMat.color.set(it.rarity==='mythic'?gold:color)
 $('#name').textContent=it.name;$('#rarity').textContent=RARITY[it.rarity].name;$('#rarity').style.color=color
 const locked=!state.owned[it.id],info=state.unlocks?.[it.id]
 const isCard=['card','shiny','mythic'].includes(it.kind)
 const using=isCard?state.displayCard===it.id:state[it.kind]===it.ref
 const action=isCard?(using?'Unpin':'Pin at home'):it.kind==='skin'?(using?'Wearing ✓':'Wear it'):using?'Put away':it.kind==='pet'?'Take along':'Light up'
 $('#hud').classList.toggle('mythic',it.rarity==='mythic')
 const take=$('#take')
 take.replaceChildren()
 function button(id,label,run,primary=true){
  const el=document.createElement('button')
  el.className='btn '+(primary?'gold':'dark');el.id=id;el.textContent=label
  el.onclick=run;take.append(el);return el
 }
 if(locked){
  if(info?.ready||info?.cost){
   const cost=info.cost||0
   let confirm=false
   const btn=button('claim',cost?'Forge · '+cost+' ★':it.base?'Evolve!':'Claim!',()=>{
    if(cost&&!confirm){confirm=true;btn.textContent='Use '+cost+' ★?';return}
    const ok=host.claim(it.id,cost)
    refresh()
    if(!ok){equipFigures();idle();return}
    const origin=tab
    tab=0;phase='opening';result={prize:it,origin};reveal()
   })
   btn.disabled=cost>state.stars
  }
  if(it.base)button('base','See pet',()=>gallery(2,find('pet:'+it.base)),false)
  return
 }
 if(isCard)button('turn','Flip',()=>angle+=PI,false)
 button('equip',action,()=>{
  if(LIVE_VAULT){
   const ok=host.equip(it.id)
   refresh()
   if(!ok){equipFigures();idle();return}
  }else{
   if(isCard)state.displayCard=using?null:it.id
   else state[it.kind]=using&&it.kind!=='skin'?null:it.ref
   save()
  }
  tone(780);equipFigures()
  if(tab)gallery(tab,it);else idle()
 })
 if(tab&&it.kind==='pet'&&!it.base){
  const evolved=find('pet:evo_'+it.ref)
  button('evolve',state.owned[evolved.id]?'Armour':'Evolve',()=>gallery(2,evolved),false)
 }
 if(!tab)button('done','Done',()=>{
  if(result.origin){const i=result.origin;silence();result=null;gallery(i,it)}
  else idle()
 },false)
}

function visible(keys){
 for(const id of ['targets','instruction','caption','target','skip','name','rarity','detail','take','grid','helpBtn'])$('#'+id).hidden=!keys.includes(id)
 $('nav').hidden=phase!=='idle'&&!tab
 $('#hud').className=tab?'gallery':''
}
function soundIcon(){
 $('#sound').innerHTML=icon('<path fill="#fff" d="M5 15h7l9-7v24l-9-7H5Z"/><path d="'+(state.mute?'M26 14l10 12m0-12L26 26':'M26 14q6 6 0 12m5-17q11 11 0 22')+'" stroke="#fff" stroke-width="3"/>')
}
function hud(){
 $('#bank').innerHTML=(host?'<span class="stars">★ '+state.stars+'</span>':'')+block+state.bank;soundIcon()
 $('nav').innerHTML=tabs.map((name,i)=>'<button data-tab="'+i+'" class="'+(i===tab?'on':'')+'">'+icons[i]+name+(i&&items.some(it=>state.unlocks?.[it.id]?.ready&&(i===2?it.base:i===3?it.kind==='mythic':i===4?it.kind==='aura':i===5&&it.members))?'<em>!</em>':'')+'</button>').join('')
}
function idle(){
 phase='idle';tab=0;taps=0;result=null;silence();hud();visible(['targets','helpBtn'])
 $('#targets').innerHTML=types.map((t,i)=>'<button data-box="'+i+'" class="chest"><span>'+CHESTS[t].name.split(' ')[0]+' ×'+state.chests[i]+'</span></button>').join('')
 positionButtons()
}
function mini(it){
 const image=portraitFor(it.ref)
 if(image){
  const {url,slot}=image
  return '<i class="portrait-card '+it.kind+'"><i style="background-image:url('+url+');background-position:'+slot%4*100/3+'% '+floor(slot/4)*100+'%"></i></i>'
 }
 if(it.icon)return '<i>'+(it.base?'<sup>♛</sup>':'')+it.icon+'</i>'
 if(it.kind==='skin'){
  let p=SKINS.find(s=>s.id===it.ref).p
  return icon('<rect x="5" y="8" width="30" height="25" rx="5" fill="'+(it.ref==='rainbow'?'#f57ad6':p[0])+'"/><rect x="9" y="12" width="22" height="15" rx="4" fill="#0b1433"/><path d="M15 17v5m10-5v5" stroke-width="3" stroke="'+p[3]+'"/><path d="M20 8V4"/><circle cx="20" cy="4" r="3" fill="'+p[4]+'"/>')
 }
 return icon('<rect x="6" y="2" width="28" height="36" rx="3" fill="'+(it.kind==='mythic'?'#ce6eff':it.kind==='shiny'?'#ffcf22':'#96a7c4')+'"/><path d="M10 30V9L16 14H24L30 9V30Z" fill="'+it.color+'"/><path stroke="#fff" stroke-width="3" d="M14 19l4 2m4 0 4-2"/>')
}
function tile(o,it){
 const got=state.owned[o.id],ready=state.unlocks?.[o.id]?.ready
 const label=ready?'Claim!':got&&o.kind==='pet'&&!o.base?'×'+got:got?'✓':''
 const name=o.name.replace('Hippopotamonster','Hippopota<wbr>monster')
 return '<button class="tile '+(o===it?'on ':'')+(ready?'ready':got?'':'locked')+'" style="--c:'+RARITY[o.rarity].color+'" data-item="'+o.id+'">'+mini(o)+'<span>'+name+'</span>'+(label?'<b>'+label+'</b>':'')+'</button>'
}
function gallery(i,selection){
 const previous=tab
 tab=i;phase='gallery';hud();visible(['grid','rarity','name','detail','take'])
 const list=items.filter(it=>i===1?it.kind==='skin':i===2?it.kind==='pet':i===3?['shiny','card','mythic'].includes(it.kind):i===4?it.kind==='aura':it.members)
 const owned=list.filter(it=>state.owned[it.id])
 const sorted=list.slice().sort((a,b)=>rank(b)-rank(a))
 function rank(o){return state.unlocks?.[o.id]?.ready?3:state.owned[o.id]?2:o.base?0:1}
 const it=selection||sorted.find(o=>state.unlocks?.[o.id]?.ready)||owned.find(o=>o.ref===state[o.kind]||o.id===state.displayCard)||sorted[0]
 display(it)
 const count=state.owned[it.id]
 $('#detail').textContent=!count?state.unlocks?.[it.id]?.hint||'Find in a chest':it.base?'Evolved · '+PET_NAME(it.base):it.kind==='mythic'?'Mythic boss card':it.members?it.team:it.kind==='pet'?Math.min(3,count)+'/3 to evolve · '+count+' owned':it.kind==='card'?'Boss victory':it.kind==='shiny'?'Shiny edition':'Collected ×'+count
 $('#count').textContent=tabs[i]+'  ·  '+owned.length+' / '+list.length+(host?'     ★ '+state.stars+' to spend':'')
 $('#list').className=i===5?'teams':''
 $('#list').innerHTML=i===5?list.map(o=>'<section><button class="team" data-item="'+o.id+'">'+o.icon+' '+o.team+' · '+o.members.filter(k=>state.owned[k]).length+'/5</button><div>'+o.members.map(k=>tile(find(k),it)).join('')+tile(o,it)+'</div></section>').join(''):sorted.map(o=>tile(o,it)).join('')
 if(i===3&&host?.giantCards){
   const covers=document.createElement('button')
   covers.textContent='★ Giant cards'
   covers.style.cssText='grid-column:1/-1;background:#ffdc43;color:#101c37;padding:.55rem;border-radius:.7rem;font-size:1.15rem'
   covers.onclick=()=>host.giantCards()
   $('#list').prepend(covers)
 }
 if(!selection||previous!==i)$('#grid').scrollTop=0
}
const PET_NAME=id=>find('pet:'+id).name
$('#list').onclick=e=>{
 const el=e.target.closest('[data-item]');if(!el)return
 const it=find(el.dataset.item)
 gallery(tab===5&&!it.members?(it.kind==='skin'?1:2):tab,it)
}

$('nav').onclick=e=>{
 const el=e.target.closest('button');if(!el)return
 tone(550);let i=+el.dataset.tab
 if(i)gallery(i);else idle()
}
function help(index){
 if(phase!=='idle')return
 $('#help').hidden=false
 if(LIVE_VAULT)$('#tips').textContent=(index==null?'Every 3 duplicates or 5 boss wins earns a star. Tap a locked prize to forge it. Collect 3 of a pet to evolve for free. You keep all copies. '+(state.copies%3)+'/3 duplicates · '+(state.wins%5)+'/5 wins. ':'')+types.filter((_,i)=>index==null||index===i).map(k=>CHESTS[k].name+' — '+CHESTS[k].from+'.').join(' ')
 else $('#reset').textContent='Reset demo'
}
$('#helpBtn').onclick=()=>help()
$('#return').onclick=()=>$('#help').hidden=true
if(!LIVE_VAULT){
$('#refill').onclick=()=>{state.chests=state.chests.map(v=>v+3);save();idle();$('#return').click();tone(831)}
$('#reset').onclick=()=>{
 if($('#reset').textContent!=='Reset now?'){$('#reset').textContent='Reset now?';return}
 state=fresh();save();equipFigures();idle();$('#return').click()
}
}
$('#sound').onclick=()=>{state.mute=!state.mute;soundIcon();silence();tone(580);if(!LIVE_VAULT)save()}
$('#back').onclick=()=>phase==='idle'?(host?host.exit():help()):spinning()?reveal():idle()
$('#skip').onclick=()=>spinning()?reveal():idle()
$('#targets').onclick=e=>{
 let button=e.target.closest('button');if(!button)return
 chosen=+button.dataset.box;if(!state.chests[chosen]){help(chosen);return}
 phase='charge';taps=0;lastTap=-100;started=clock
 visible(['target','instruction','caption','skip']);$('#skip').textContent='Cancel';knock()
}
$('#target').onclick=knock
function knock(){
 if(phase!=='charge'||performance.now()*.001-lastTap<.09)return
 taps++;lastTap=performance.now()*.001;tone(180+taps*85);tone(465*taps,.28,.06)
 $('#instruction').textContent=taps===1?'Two more taps!':'One more tap!'
 $('#caption').textContent='◆ '.repeat(taps)+'◇ '.repeat(3-taps)
 if(taps===3){
  if(LIVE_VAULT){
   const reward=host.open(types[chosen])
   refresh()
   if(!reward){equipFigures();idle();return}
   result={...reward,prize:find(reward.id)}
  }else result=roll(chosen)
  phase='opening';started=clock;visible(['skip'])
  $('#skip').textContent='Skip'
  for(let j=0;j<5;j++)tone(260*2**(j/4),.59,.16*j)
 }
}
function spinning(){return phase==='opening'||phase==='reel'}
// The reward is already saved. The reel only animates the trip to its centre tile.
const travel=18
function startReel(){
 phase='reel';started=clock
 const pool=items.filter(it=>!it.base&&['pet','skin','shiny'].includes(it.kind)&&it.ref!=='classic'&&it.id!==result.prize.id)
 $('#strip').innerHTML=Array.from({length:travel+5},(_,i)=>{
  const it=i===travel+2?result.prize:pool.splice(floor(Math.random()*pool.length),1)[0]
  return '<div data-prize="'+it.id+'" style="--c:'+RARITY[it.rarity].color+'">'+mini(it)+'</div>'
 }).join('')
 $('#reel').hidden=false
 $('#strip').style.transform='translateX(0)'
 previousSlot=0
}
let previousSlot=0
function spin(){
 const elapsed=clock-started
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const t=reduced?1:clamp(elapsed/2.35)
 const offset=travel*(1-(1-t)**2.3)
 $('#strip').style.transform='translateX('+(-20*offset)+'%)'
 const slot=Math.round(offset)
 if(slot!==previousSlot){
  tone(slot===travel?880:360+slot*14,.08)
  previousSlot=slot
 }
 if(elapsed>(reduced?.45:2.72))reveal()
}
function reveal(){
 if(!spinning())return
 $('#reel').hidden=true
 phase='reward';started=clock;hud()
 const {prize,dupe,amount}=result
 visible(['rarity','name','detail','take']);display(prize)
 $('#detail').textContent=result.origin?(prize.base?'Evolved! Original kept':'Added to your collection!'):dupe?'Duplicate · +'+amount+' blocks including '+dupe+' bonus':'New!  ·  +'+amount+' blocks'
 if(prize.rarity==='mythic')for(let i=0;i<6;i++)tone(330*2**(i/3),.45,i*.083)
 announce(prize.rarity)
}

let width,height,aspect,rotation=0
const flare=batch(root,3.5,11.13,-21)
glow(0,0,0,gold,17);bake()
const burst=new T.PointLight(0xffc331,0,17)
scene.add(burst)
const sparks=new T.InstancedMesh(specks,new T.MeshBasicMaterial({color:0xfff69b}),64)
sparks.frustumCulled=false
scene.add(sparks)
const dot=new T.Object3D()
renderer.autoClear=false
screen.renderOrder=-4
function view(zoom){
 const distance=25*max(1,1.34/aspect)*(1-zoom)+12*max(1,.74/aspect)*zoom
 const x=chestX[chosen]*zoom,y=4.55-.65*zoom,z=1.35*zoom
 camera.position.set(x,y+distance*.158,z+distance)
 camera.lookAt(x,y,z);camera.updateMatrixWorld()
 scene.fog.near=distance+9;scene.fog.far=distance+60
}
function positionButtons(){
 view(0)
 document.querySelectorAll('.chest').forEach((button,i)=>{
  const x=chestX[i],p=V(x,1.02,3.56).project(camera)
  const w=(V(x+4.5,1.02,3.56).project(camera).x-p.x)*width/2
  Object.assign(button.style,{top:(1-p.y)*height/2+'px',left:(1+p.x)*width/2+'px',width:w+'px',
   height:(V(x,5.6,1).project(camera).y-p.y)*height/2+'px',fontSize:w*.12+'px'})
 })
}
function resize(){
 width=innerWidth;height=innerHeight;aspect=width/height
 renderer.setPixelRatio(min(1.65,devicePixelRatio,Math.sqrt(2000000/(width*height))))
 renderer.setSize(width,height,false)
 for(const c of [camera,front]){c.aspect=aspect;c.updateProjectionMatrix()}
 screen.scale.set(17*aspect,17,1);positionButtons()
}
function treasure(age){
 const small=tab&&aspect<=1
 const x=tab&&!small?-.27*10.72*aspect:0,y=(small?.244:tab?.11:.09)*10.72
 const pop=tab?1:ease(age/.51)
 rotation+=(angle-rotation)*.2
 showpiece.position.set(x,y+.066*sin(clock*2.8),0)
 showpiece.rotation.set(.09,rotation+.37*sin(clock*1.62)+(1-pop)*TAU,0)
 showpiece.scale.setScalar(showpiece.userData.scale*(small?.41:tab?.73:min(.93,aspect*1.7))*max(.001,pop))
 rays.position.set(x*1.15,y*1.15,-3);rays.rotation.z=clock*.13
 motes.position.set(x,y,0)
 motes.children.forEach(m=>{
  const [a,u,v]=m.userData,r=(1+v*6)*(tab?.52:pop)
  m.position.set(r*cos(a),r*sin(a)+sin(clock+v*10)*.45,-1+2*u)
  m.rotation.set(a+clock,clock*3,u)
  m.scale.setScalar((.61+.53*sin(a+clock*4))*(tab?.54:1))
 })
 renderer.clearDepth();renderer.render(showcase,front)
}
function frame(ms){
 if(ms-clock*1000<30&&(phase==='idle'||phase==='gallery')){requestAnimationFrame(frame);return}
 clock=ms*.001
 worn?.(clock)
 previewAura?.(clock)
 const legendary=result?.prize.rarity==='legendary',duration=legendary?1.55:1.04
 if(phase==='opening'&&clock-started>=duration)startReel()
 if(phase==='reel')spin()
 const opening=spinning(),age=phase==='reel'?duration:clock-started,active=opening||phase==='charge'||phase==='reward'
 const zoom=active?(phase==='charge'?ease(age/.45):1):0
 view(zoom)
 const power=opening?ease(age/duration*1.63):0
 const night=legendary?power:power*.4
 dir.intensity=2.23-night*1.8;hemi.intensity=1.79-night*1.52;rim.intensity=1.65-night
 scene.fog.color.copy(col(0x91e4ff)).lerp(col(0x24225a),night)
 $('#scene').style.backgroundColor='rgba(6,9,50,'+night*.85+')'
 flare.visible=night>.1
 burst.position.set(chestX[chosen],4.53,2.95);burst.intensity=active?taps*2+power*85:0
 foam.position.y=-(clock*3%1);ripples.position.x=.34*sin(clock)
 tiger.position.y=5.57+.16*sin(clock*2.3);tiger.rotation.y=.26*sin(clock*1.6)
 rivet.rotation.y=.41+.19*sin(clock*1.9)
 boxes.forEach(({o,lid,lock,light},i)=>{
  const selected=active&&chosen===i,shake=selected?1-ease((clock-lastTap)/.44):0
  const drop=selected&&opening?ease(age/.48):0
  o.rotation.z=.062*shake*sin(clock*53)
  lock.position.y=1.52-3*drop;lock.rotation.z=drop*PI;lock.visible=drop<.92
  lid.rotation.x=selected&&opening?-1.83*ease((age/duration-.26)*2.14):0
  light.visible=selected&&phase!=='reward'
 })
 for(let i=0;i<sparks.count;i++){
  const a=i*2.4,t=(i*.618+clock*.47)%1,r=1.6+sin(i)*.64+power*2
  dot.position.set(chestX[active?chosen:2]+cos(a)*r,2.9+t*(3.77+power*4),1.65+r*sin(a))
  dot.scale.setScalar(sin(PI*t)*(active?1.2: .68));dot.rotation.set(a,clock*3,a)
  dot.updateMatrix();sparks.setMatrixAt(i,dot.matrix)
 }
 sparks.instanceMatrix.needsUpdate=true
 renderer.clear();renderer.render(scene,camera)
 if(tab||phase==='reward')treasure(age)
 requestAnimationFrame(frame)
}
addEventListener('resize',resize)
resize();idle()
if(host){
 host.ready()
 const index=types.indexOf(host.initial)
 if(index>=0&&state.chests[index])document.querySelectorAll('.chest')[index].click()
}
requestAnimationFrame(frame)
}
startVault()
