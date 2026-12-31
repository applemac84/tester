// Voxel island. Coordinates also drive tap targets, focus and pet paths.
export const plots={
 dock1:[-2.3,6],dock2:[0,6],dock3:[2.3,6],
 c_beds:[-4.8,2.8],c_feed:[0,2.8],c_pool:[4.8,2.8],
 c_play:[-7,-1.45],c_course:[-2.35,-1.45],c_reef:[2.35,-1.45],c_dino:[7,-1.45],
 c_tree:[-5,-5.8],c_hero:[0,-5.8],c_dragon:[5,-5.8]
}
const sea=0x0dccda,sun=0xffcc31,white=0xfff7d7,wood=0xab572c,red=0xff4352,blue=0x2763cd,
 navy=0x162756,lime=0x91e034,pink=0xfa439b,mint=0x32e4b6,orange=0xff8024,stone=0x714866
export function islandCove({batch,b,beam,animate,hit,tree,flower,rand,pick,has,perfect,resident}){
 batch()
 for(let x=-11;x<=11;x++)for(let z=-9;z<=9;z++){
   const r=(x/11.3)**2+(z/9.2)**2
   if(r>1.04)continue
   const wet=r>.83||z>=5||z===4&&Math.abs(x)>6
   const path=(z===1||z===-4||Math.abs(x)===5&&z<1)
   const top=wet?-.3:0
   b(x,top-.28,z,1,.56,1,wet?pick([0x04a3c3,sea,0x21dedd]):r>.69||z===4?0xffdc87:path?0xf4bb72:pick([lime,0x72c943,0x93d741]))
   if(r>.67||wet){
     const depth=1+(1-r)*4+rand()*1.4
     b(x,top-.55-depth/2,z,1,depth,1,pick([stone,0x534167,0x724754]))
     if(wet&&rand()<.36)b(x,-.28,z,.62,.04,.09,0xbaffff,true)
   }
 }
 b(0,-2.2,0,15,3.1,11,stone)
 for(const side of [-1,1]){
   for(let i=0;i<2;i++)tree(side*(8.85-i*1.08),0,1.32+i*1.46,.55+i*.06)
   tree(side*7.6,0,-4.65,.8,true)
   for(let i=0;i<16;i++)flower(side*(.5+rand()*7),0,i%2?.65:-3.55,.76)
   for(let i=0;i<5;i++)b(side*(4.9+i*.52),-2.85-rand(),Math.round(Math.sqrt(1-((4.9+i*.52)/11.3)**2)*9.2)+.35,.53,5.2,.8,sea,true)
 }
 for(let i=0;i<13;i++)b(0,.04,4.05+i*.27,i<4?2.35:7.35,.22,.25,i%2?0xe4974d:0xf9b969)
 for(let x of [-3.55,3.55])for(let z of [5.2,7.4]){
   b(x,.19,z,.32,1.6,.32,wood);b(x,1,z,.44,.24,.44,white)
   b(x,1.26,z,.29,.42,.29,sun,true);b(x,1.53,z,.44,.14,.44,red)
 }
 // Earned pennants on the dock. No blocks or medals are consumed.
 for(let i=0;i<[1,5,10,20,30,47].filter(n=>perfect>=n).length;i++){
   const x=(i-2.5)*1.04
   b(x,.14,7.54,.78,.87,.14,[red,orange,sun,mint,blue,pink][i])
   b(x,.14,7.64,.29,.28,.06,white,true)
 }
 // Shoreline reeds and floating lily pads.
 for(const sign of [-1,1]){
   for(let i=0;i<4;i++){
     const x=sign*(5+i*.96),z=5.43+.33*Math.sin(i*4)
     b(x,-.24,z,.75,.12,.57,0x45b462)
     b(x,-.12,z,.32,.16,.32,i%2?white:pink)
     b(x,-.02,z,.13,.1,.13,sun)
   }
   for(let j=0;j<5;j++)b(sign*9.65,.05+j*.085,-1.7+j*.36,.24,.75+j*.12,.24,j%2?lime:mint)
 }
 for(const [id,[x,z]] of Object.entries(plots)){
   const dock=id.startsWith('dock'),o=batch(undefined,x,0,z)
   const box=(x,y,z,w,h,d,c,lit)=>b(x,y,z,w,h,d,c,lit)
   const pad=(y,w,d,c,h=.2)=>box(0,y,0,w,h,d,c)
   const bar=(a,end,w,c)=>beam(a,end,w,c)
   if(!dock&&!has(id)){
     pad(.035,3.36,2.5,0x64aa39,.08)
     for(let a of [-1,1])for(let k of [-1,1])box(a*1.62,.2,k*1.18,.17,.4,.17,wood)
     box(0,.29,0,1,.15,.3,white);box(0,.29,0,.3,.15,1,white)
     hit(o,'plot:'+id,0,.18,0,3.4,.55,2.6)
     continue
   }
   if(!dock){pad(.1,3.9,3.25,wood);pad(.25,3.81,3.16,0xffd283,.15)}
   switch(id){
    case 'c_beds':
     pad(.49,3.25,2.6,red,.36);pad(.72,2.87,2.16,0xffb9a4)
     box(0,.95,-.86,2.8,.44,.6,white)
     for(const a of [-1,1])box(a*1.45,.85,0,.34,.6,2.4,red)
     break
    case 'c_feed':
     for(const x of [-1.48,1.48])box(x,1.48,-.67,.16,2.35,.16,wood)
     for(let i=-3;i<=3;i++){box(i*.47,2.61,-.59,.47,.18,1.6,i%2?red:white);box(i*.47,2.4,.16,.47,.38,.15,i%2?red:white)}
     box(0,.61,-.83,3,.6,.85,wood)
     for(let i=-2;i<=2;i++)box(i*.51,1.09,-.83,.41,.4,.41,i%2?lime:red)
     break
    case 'c_pool':
     pad(.42,3.8,3.1,blue);pad(.56,3.68,3,white);pad(.67,3.32,2.59,sea)
     for(let x of [-1.4,1.4])for(let z of [-.9,.6])box(x,.79,z,.3,.07,.12,white,true)
     break
    case 'c_play':
     for(let a of [-1,1])box(a*1.3,1.46,-.42,.18,2.32,.18,blue)
     for(let j=0;j<7;j++)box(-1.38+j*.46,2.28-j*.29,0,.49,.3,1.65,[red,orange,sun,lime,mint,blue,pink][j])
     break
    case 'c_tree':
     box(0,1.34,-.4,.76,2.1,.78,wood)
     for(let i=-1;i<=1;i++)box(i,3.4,-.74,1.69,1.66-Math.abs(i)*.52,1.9,i?0x22ab52:lime)
     pad(2,3.2,2.3,wood,.38)
     for(const a of [-1,1])box(a*1.4,2.45,.76,.18,.78,.18,sun)
     for(let i=0;i<6;i++)box(-1,.46+i*.29,1.05,.8,.12,.22,sun)
     break
    case 'c_reef':
     box(0,1.61,-.57,3.54,2.34,1.39,blue)
     box(0,1.66,.17,3.31,1.98,.18,sea)
     for(let x of [-1.2,-.95,1.2])box(x,1,.32,.18,.68,.17,x<0?pink:lime)
     for(let i=0;i<3;i++){
       const fish=batch(o,0,1.15+.53*i,.39)
       box(0,0,0,.5,.29,.17,i===1?red:sun);box(-.31,0,0,.15,.38,.15,orange);box(.14,.04,.1,.08,.08,.04,navy)
       animate(fish,t=>{fish.position.x=1.15*Math.sin(t+i*2);fish.rotation.y=Math.cos(t+i*2)>0?0:Math.PI})
     }
     break
    case 'c_course':
     for(let j=0;j<16;j++){
       const point=a=>[Math.sin(a*Math.PI/8)*1.15,1.65+Math.cos(a*Math.PI/8)*1.15,0]
       bar(point(j),point(j+1),.25,j%2?red:white)
     }
     for(let a of [-1,1])box(a*1.2,.55,0,.7,.5,.6,blue)
     break
    case 'c_dino':
     for(let a of [-1,1]){
       box(a*1.39,1.42,-.66,.55,2.28,.59,stone)
       for(let j=0;j<3;j++)box(a*(1.42-j*.26),2.32+j*.23,-.66,.59,.56,.78,white)
     }
     box(0,2.93,-.66,1.58,.69,.9,white)
     for(let i=-2;i<=2;i++)box(i*.39,2.45,-.5,.22,.44,.38,white)
     break
    case 'c_dragon':
     for(let j=0;j<5;j++){
       box(0,.65+j*.54,-.55,3.42-j*.5,.58,1.83-j*.14,stone)
       box(.22*(j%2),.65+j*.54,.38-j*.07,.45,.56,.13,orange,true)
     }
     box(0,3.18,-.55,1.68,.36,1.32,red,true)
     for(let i=-1;i<=1;i++)box(i*.39,3.6,-.53,.26,i?.57:1.23,.28,sun,true)
     break
    case 'c_hero':
     for(let a of [-1,1]){
       box(a*1.35,1.98,0,.84,2.12,1.64,navy)
       box(a*1.35,.78,0,.5,.9,.55,sea,true)
       box(a*1.35,2.85,0,.9,.48,1.7,red)
     }
     for(let side of [-1,1]){
       box(side*1.36,1.48,.86,.58,.24,.08,sea,true)
       box(side*1.36,1.86,.86,.58,.24,.08,sea,true)
     }
     pad(2.26,3.96,2.61,white,.42);pad(2.53,3.7,2.42,blue)
     for(let j=0;j<3;j++)box(0,3.13+j*.36,-.98,2.9-j*.68,.37,.42,sun,true)
     break
   }
   hit(o,'plot:'+id,0,dock?.65:1,0,dock?2:3.85,dock?1.4:2.45,dock?2:3.1)
   resident(id,x,z)
 }
}

// A visit is replayable. No resources, timers or care requirements persist.
export function pathFor(site,u){
 const jump=Math.sin(Math.PI*u),wave=Math.sin(2*Math.PI*u)
 switch(site){
  case 'c_beds': return [0,.83-.22*jump,0,-1.23*jump]
  case 'c_feed': return [wave,.34+.45*Math.abs(wave),.71,0]
  case 'c_pool': return [wave*.94,.49+.075*Math.sin(u*12),.43*jump,.15*wave]
  case 'c_play': return [-1.38+2.76*jump,2.46-1.74*jump,0,-.22*jump]
  case 'c_tree': return [-jump,2.2-1.86*jump,.55+1.14*Math.min(1,jump*6),0]
  case 'c_reef': return [wave,.34+.13*Math.abs(wave),1,-.1*wave]
  case 'c_course': return [wave*.38,.35+.92*Math.abs(wave),Math.cos(2*Math.PI*u),0]
  case 'c_dino': return [1.06*wave,.35+.25*Math.abs(wave),.43+.46*wave,0]
  case 'c_dragon': return [1.57*wave,.36+4*jump,1.21+.2*jump,-.35*wave]
  case 'c_hero': return [wave,2.65+2.54*jump,.4,-.55*wave]
  default:return [0,.18+.89*jump,0,.21*wave]
 }
}
