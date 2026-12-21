import {sculpt} from '../fortress/models.js'
// Both scenes use the same pet skeletons, card frames and orbit effects.
export function companions({batch,b,beam,glow,shade,turn}){
const sides=[-1,1],cubeAt=(x,y,z,s,c,l)=>b(x,y,z,s,s,s,c,l)
const {sin,cos,PI}=Math
const dark=0x13203b,green=0x039754,white=0xfffbee,amber=0xffa015,yellow=0xffe26b,red=0xf73728
const ink=0x10172b,gold=0xffac13,lemon=0xffea65,cream=0xffe2ad,steel=0x29344a,ice=0x49fbff
function pet(parent,x,y,z,spec,scale){
 const id=spec.base||spec.id
 const o=batch(parent,x,y,z);o.scale.setScalar(scale)
 if(spec.base)armour(spec)
 if(spec.shape){animal(spec);return o}
 const alias={puppy:'dog',kitten:'cat',chick:'duck',trex:'dino',wolf:'dog',unicorn:'horse'}
 if(['puppy','kitten','frog','turtle','chick','bunny','fox','panda','penguin','trex','wolf','unicorn'].includes(id)){
  sculpt('p_'+(alias[id]||id),(...args)=>{if(id==='wolf'&&args[6]===0xe9aa63)args[6]=0x8a9ab4;if(id==='unicorn'&&args[6]===0x965128)args[6]=white;b(...args)},beam)
  if(id==='unicorn'){b(0,9,2,1,4,1,gold);cubeAt(0,11,2,.68,yellow);b(0,6,-1.73,2,7,1,0xff75dc)}
  if(id==='trex')for(let j=-2;j<=2;j++)cubeAt(j,6,3.19,.54,cream)
  return o
 }
 const c=({dragon:0x26c670,tiger:0xff8a0b,bee:gold,alien:0xa9f133,octopus:0xed5895,parrot:red,owl:0xa96332,mouse:0x9c8b9d,shark:0x4085d2,star:gold})[id]
 const is=(...a)=>a.includes(id)
 if(id==='star'){
  for(let j=0;j<5;j++){let u=j*2*PI/5;beam([0,5,0],[5*sin(u),5+5*cos(u),0],2.38,gold)}
  cubeAt(0,5,0,5,yellow)
 }else{
  b(0,3,0,5.3,4.33,5.16,c);b(0,3,2.63,3.67,3.42,.48,cream)
  b(0,6,1,6.42,4.61,4.9,c)
 }
 for(let a of sides){
  const zf=id==='star'?2.65:3.55
  if(!is('star','bee','octopus','shark')){b(a*1.77,.92,1,1.83,1.82,3.04,c);b(a*1.77,.57,2.58,1.8,1.13,.82,white)}
  if(is('owl','parrot'))cubeAt(a*1.54,6.4,3.04,2.58,white)
  if(is('tiger','dragon','mouse','owl')){cubeAt(2.42*a,8.43,1,2,c);cubeAt(2.42*a,8.46,2.01,1.21,id==='dragon'?yellow:ink)}
  if(is('tiger','dragon','bee','parrot','owl')){
   for(let j=0;j<3;j++){
    beam([a*2,2.86+j,0],[a*(4.8+j*.74),3.9+j*1.68,-1.3],1.33,is('dragon')?yellow:is('parrot')?0x2da1ff:white)
   }
  }
  if(is('bee','alien')){beam([a,8,1],[a*2.3,10.5,1],.52,dark);cubeAt(2.3*a,10.5,1,1.41,c)}
  if(id==='shark'){beam([a,3,0],[a*5,3,0],1.27,c);b(0,9,0,1.21,2.5,2,c)}
  if(id==='octopus')for(let j=0;j<3;j++)b(a*(.81+1.54*j),1+j*.26,0,1.32,3.16-j*.29,4,c)
  if(id==='tiger'){
   for(let j=0;j<3;j++)b(a*3.12,5+j*1.13,1,.38,.55,4.87,ink)
   b(a*1.34,4.54,3.52,3.58,1.74,.44,cream)
  }
  const h=id==='star'?5.12:6.24
  b(a*1.38,h,zf+(is('owl','parrot')?1:0),1.14,1.46,.59,ink)
  cubeAt(a*1.38-.19,h+.31,zf+(is('owl','parrot')?1:0)+.33,.4,white,true)
 }
 if(id==='tiger'){
  for(let i=0;i<3;i++)b(i-1,8.29,.96,.54,.25,4.96,ink)
  for(let j=0;j<7;j++)cubeAt(-2-j*.6,1.2+j*j*.104,-1,1.38,j%2?ink:amber)
 }
 if(id==='dragon'){b(0,5,3.87,4.35,1.84,2,0x76d443);for(let a of sides)cubeAt(a*1.41,4.05,4.71,.59,white)}
 else if(id!=='star')b(0,4.82,3.95,1.34,.85,.76,is('owl','parrot')?gold:ink)
 if(id==='bee')for(let h of [1.48,3.21])b(0,h,0,5.42,.76,5.97,ink)
 if(id==='tiger'){cubeAt(0,3.37,3,1.36,green);cubeAt(0,3.37,3.72,.67,ice,true)}
 return o
}
function card(parent,x,y,z,it,s){
 const o=batch(parent,x,y,z);o.scale.setScalar(s)
 const c=it.color,foil=it.kind==='mythic'?0xffcb31:it.kind==='shiny'?lemon:it.trim
 if(it.kind==='mythic'){
  for(const a of sides){
   for(let j=0;j<3;j++)beam([2.7*a,3+j,0],[a*(3.65+.38*j),4+j*1.43,0],.6,j===1?gold:0xbc46ff,.4,true)
   b(2.72*a,4,.43,.21,7.5,.22,0xc347ff,true)
  }
  for(let j=-1;j<=1;j++)b(j*1.38,8.1,.3,1,1.66-.6*Math.abs(j),.52,gold,true,turn(PI/4))
  glow(0,5,-.8,0xaf38ff,13)
 }
 b(0,4,-.25,5.54,7.53,.13,ink)
 for(const [size,dye,z] of [[3.5,foil,-.36],[2.8,c,-.42],[1.5,foil,-.49]])b(0,4,z,size,size,.08,dye,true,turn(PI/4))
 b(0,4,0,6,8,.46,foil);b(0,4,.25,5.54,7.53,.13,ink)
 for(let j=0;j<7;j++)b(0,j+1,.35,5.23,.98,.12,shade(c,.2+.1*j))
 if(it.portrait){
  const rim=it.kind==='card'?0x75e6ff:foil
  for(const a of sides){
   b(2.59*a,4,.47,.10,7.4,.14,rim,true)
   for(const j of [1,7])b(2.05*a,j,.54,.5,.5,.15,rim,true,turn(PI/4))
  }
  if(it.kind!=='card')for(const j of [-1,0,1]){
   b(j*.8,7.24,.52,.48,.48,.15,gold,true,turn(PI/4))
  }
  b(0,.97,.52,1.04,1.04,.12,rim,true,turn(PI/4))
  b(0,.97,.61,.65,.65,.12,c,true,turn(PI/4))
  return o
 }
 cubeAt(0,4.31,.51,3.87,c)
 for(let a of sides){
  beam([1.35*a,5.81,1],[a*2.16,7.24,1],.81,steel)
  b(a*.88,4.54,2.51,1.11,.74,.28,white,true,turn(a*.29));cubeAt(.78*a,4.48,2.71,.5,red,true)
  cubeAt(a*1.9,.74,.52,.46,foil,true)
 }
 b(0,3.3,2.51,2.55,.63,.29,ink)
 for(let j=-1;j<=1;j++)b(j*.84,3.42,2.71,.32,.36,.19,cream)
 b(0,.87,.57,1,1,.25,foil,true,turn(PI/4))
 return o
}

function armour(spec){
 const gem=spec.accent||ice
 for(const a of sides){
  b(a*3.22,3.1,0,2,2.1,5.9,steel)
  b(a*3.22,4,0,2.25,.45,6.2,gold)
  for(let j=0;j<3;j++){
   const tip=a*(4.3+j*1.35)
   beam([a*2.4,3.5+j,-2.2],[tip,7.1+1.95*j,-2.5],1.03,j===2?gold:steel)
   cubeAt(tip,7.1+1.95*j,-2.5,1.18,gem,true)
  }
  b(a*2,9.7,2.5,.92,2.2,.95,gold,true,turn(-a*.34))
 }
 b(0,8.66,2.5,5.7,.68,1,gold)
 b(0,9.63,2.5,1.42,1.42,1.2,gem,true,turn(PI/4))
 b(0,2.54,3.16,4.9,2.12,.5,steel)
 b(0,2.6,3.53,1.98,1.98,.28,gold,true,turn(PI/4))
 b(0,2.6,3.8,1.16,1.16,.32,gem,true,turn(PI/4))
 glow(0,2.6,4,gem,3.5)
}
function animal({id,shape,color:c,accent:g}){
 const is=k=>shape===k, bird=['falcon','phoenix','griffin','ptero'].includes(id)
 const trim=shade(c,.52)
 b(0,3,0,5,4.3,5,c);b(0,3,2.5,3.6,3.5,.3,cream)
 b(0,6,1,6.2,4.6,5,c)
 for(const a of sides){
  if(!['rotor','tentacles','fins'].includes(shape))b(1.63*a,1,1,2,1.7,3.7,trim)
  cubeAt(1.48*a,6.2,3.55,1.34,ink);cubeAt(1.48*a-.2,6.51,4.25,.44,white,true)
  b(1.47*a,7.32,3.58,2.09,.39,.25,g,true,turn(a*.19))
  if(is('wings')||id==='griffin')for(let j=0;j<3;j++){
   beam([a*2.2,2.6+j,0],[a*(5+j*1.1),3.7+j*2.1,0],1.15,j===2?g:c)
  }
  if(is('mane')||is('ears')||id==='bat'){
   b(a*2.12,8.93,1,1.72,2.56,2,c,false,turn(-.29*a))
   b(a*2.13,8.9,2,.86,1.5,.2,g)
   if(is('mane'))for(let j=0;j<4;j++)cubeAt(a*(3.2+sin(j)),3+j*1.6,1,2.3,trim)
  }
  if(is('horn')||is('spikes')||id==='wyvern')beam([2*a,7,1],[3*a,9.8,2],1.24,cream)
  if(is('claws')){
   beam([2*a,2,0],[5*a,4,1],1.31,c)
   cubeAt(5*a,5,1,2.3,c)
   for(let j of sides)b(5*a+j*.78,6.6,1,.83,1.5,1.3,g)
  }
  if(is('rotor')){
   b(4.4*a,6,0,2.8,1,2.8,steel);b(4.4*a,5.43,0,2,.5,2,g,true)
   if(id==='drone')b(4.4*a,7,0,4.5,.28,1.1,g)
   else cubeAt(4.4*a,3.6,1,2.4,c)
  }
  if(is('fins'))beam([2*a,3,0],[5*a,2,1],1.6,c)
  if(is('tentacles'))for(let j=0;j<3;j++)b(a*(.6+j),1+j*.35,1, .69,3.2,1,g,true)
  if(is('hydra')){
   beam([2*a,2,0],[5*a,5,1],1.3,c);cubeAt(5*a,5,1,3,c)
   for(let j of sides)cubeAt(5*a+j*.75,5,2.6,.61,g,true)
  }
 }
 if(is('horn'))beam([0,4,4],[0,6.3,5.62],1.05,white)
 if(is('spikes')||id==='scorpion'||is('ears'))for(let j=0;j<6;j++)cubeAt(2.5+j*.75,1+j*j*.22,-1.6,1.58,j%2?c:g)
 if(id==='phoenix'||is('spikes')||id==='mech')for(let j=-1;j<=1;j++)b(j*1.27,8.8,1,1,3-Math.abs(j),2,g)
 if(is('fins'))for(const a of sides)beam([0,8,1],[a*1.4,10,1],.73,ice,.73,true)
 if(id==='cobra')b(0,3.64,4,.43,1.89,.5,red)
 b(0,4.75,3.78,bird?1.92:1.23,bird?1.2:.64,bird?2:.76,bird?gold:ink)
}
function aura(parent,it){
 if(!it)return null
 const ring=batch(parent,0,1.48,0),mode=it.style%5
 for(let i=0;i<14;i++){
  const a=2*PI*i/14,r=1.39+.16*cos(i*7),x=r*cos(a),z=r*sin(a)
  const y=mode===0?.92*sin(3*a):mode===1?-.9+.23*sin(5*a):mode===2?1.36*cos(2*a):mode===3?i*.18-1.2:1.19+.25*sin(7*a)
  const c=i%3?it.color:it.accent||white
  if(it.ref==='set_bolt'){
   beam([x,y,z],[x+.14,y+.33,z],.085,c,.08,true);beam([x+.14,y+.33,z],[x-.07,y+.23,z],.08,c,.08,true)
  }else b(x,y,z,.15,mode===3?.37:.16,.15,c,true,turn(a))
  if(i%3===0)glow(x,y,z,it.color,.77)
 }
 return t=>{ring.rotation.y=t*(.68+mode*.23);ring.position.y=1.48+.17*sin(t*2.8)}
}
function suit(id,accent,body){
 const matches=(...names)=>names.includes(id)
 for(const a of sides){
  if(matches('bolt','comet','prism')){
   for(let j=0;j<3;j++)beam([a*.83,2+j*.11,-.1],[a*(1.61-.16*j),2.3+.22*j,-.3],.13,j===1?body:accent,.16,true)
  }else if(matches('cinder','obsidian','drake','knight')){
   beam([a*.57,2.48,0],[a*1.09,2.83,0],.28,body)
   beam([a*1.09,2.83,0],[a*.98,3.21,0],.19,accent,.19,true)
   cubeAt(a*.62,1.19,.1,.43,body)
  }else if(matches('nova','orbit','eclipse')){
   for(let j=0;j<12;j++){
    const t=j*PI/12
    cubeAt(1.14*a*cos(t),2.77+.16*a*cos(t),a*.83*sin(t),.145,j%3?accent:body,true)
   }
  }else if(matches('raptor','fossil')){
   for(let j=1;j<=3;j++)b(a*j*.25,2.7,0,.16,.78-.14*j,.72,accent)
   b(a*.44,1.58,.73,.14,.36,.17,cream)
  }else if(matches('smoke','nightfall')){
   b(0,2.42,.62,1.72,.16,.21,body)
   b(a*.28,2.24,.78,.4,.065,.08,accent,true,turn(a*.27))
   beam([-.84,2.4,0],[-1.75,2.2+a*.35,-.21],.14,body)
  }else if(matches('pixel','circuit')){
   b(a*.88,2.44,.2,.16,.92,.24,steel)
   cubeAt(a*.88,2.98,.2,.25,accent,true)
   b(a*.23,2.13,.8,.43,.06,.09,accent,true)
  }
 }
}
return {pet,card,aura,suit}
}
