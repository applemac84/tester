// Voxel island. Coordinates also drive tap targets, focus and pet paths.
export const plots={
 dock1:[-2.3,6],dock2:[0,6],dock3:[2.3,6],
 c_beds:[-4.8,2.8],c_feed:[0,2.8],c_pool:[4.8,2.8],
 c_play:[-7,-1.45],c_course:[-2.35,-1.45],c_reef:[2.35,-1.45],c_dino:[7,-1.45],
 c_tree:[-5,-5.8],c_hero:[0,-5.8],c_dragon:[5,-5.8]
}
const sea=0x0dccda,sun=0xffcc31,white=0xfff7d7,wood=0xab572c,red=0xff4352,blue=0x2763cd,
 navy=0x162756,lime=0x91e034,pink=0xfa439b,mint=0x32e4b6,orange=0xff8024,stone=0x714866
export const elevation=z=>z<-3.5?2:z<.5?.92:0
export function islandCove({batch,b,beam,animate,hit,tree,flower,rand,pick,has,perfect,resident,night,glow,moving}){
 batch()
 const lantern=(x,y,z)=>{
   b(x,y+.36,z,.16,.72,.16,wood)
   b(x,y+.82,z,.28,.32,.28,0xffdb52,true)
   b(x,y+1.03,z,.4,.12,.4,navy)
   if(night)glow(x,y+.82,z,0xffac27,2.1)
 }
 const crystal=(x,y,z,c)=>{
   for(const i of [-1,0,1]){
     const h=i?.7:1.35
     beam([x+i*.23,y,z],[x+i*.49,y+h,z],.32,c,.32,true)
     b(x+i*.49,y+h+.08,z,.17,.2,.17,white,true)
   }
   if(night)glow(x,y+.8,z,c,3.6)
 }
 for(let x=-11;x<=11;x++)for(let z=-9;z<=9;z++){
   const r=(x/11.3)**2+(z/9.2)**2,ax=Math.abs(x)
   if(r>1.04)continue
   const wet=(r>.83&&ax>9)||z>=5||z===4&&ax>6
   const top=wet?-.3:elevation(z)
   const depth=1+(1-r)*3+rand()*1.2
   b(x,(top-.44-depth)/2,z,1,depth+top-.44,1,pick([stone,0x534167,0x724754]))
   b(x,top-.22,z,1,.44,1,wet?pick([0x04a3c3,sea,0x21dedd]):z===4?0xffdc87:pick([lime,0x72c943,0x93d741]))
   if(wet&&rand()<.36)b(x,-.28,z,.62,.04,.09,0xbaffff,true)
   if(!wet&&(z===-4||z===0||z===4)){
     b(x,top-.49,z+.51,.98,.33,.06,pick([0xb96535,wood,0xc78242]))
     b(x,top-.17,z+.53,.69,.42+rand()*.26,.1,0x4ba73d)
   }
 }
 for(const side of [-1,1]){
   tree(side*7.8,0,2.68,.63)
   tree(side*7.57,2,-5.05,.81,true)
   crystal(side*8.63,2,-4.38,0x33eaff)
   crystal(side*7.22,0,3.7,0xfc79ff)
   for(let i=0;i<16;i++){
     const z=i%2?.12:-3.77
     flower(side*(.42+rand()*6.9),elevation(z),z,.72)
   }
   // Two stepped falls feed the lagoon on either side.
   for(let j=0;j<3;j++){
     const x=side*[9.15,9.27,8.67][j],z=[-3.5,.5,3.5][j],h=[2,.92,0][j],low=[.92,0,-.3][j]
     const run=j===0?1.45:j===1?4:3
     b(x,h+.04,z-run/2,1.27,.1,run,sea,true)
     for(let k=-1;k<=1;k++){
       b(x+k*.4,(h+low)/2,z+.09,.41,h-low+.18,.23,k?sea:0x90fbff,true)
       b(x+k*.42,low+.12,z+.32,.38,.16,.4,0xdfffff,true)
     }
     for(let k=0;k<4;k++)b(x+side*.72,h-.26,z-k*.44,.42,.8+rand()*.36,.45,stone)
   }
   for(const [cx,z,h,start] of [[2.43,.5,.92,0],[4.67,-3.5,2,.92]]){
     const x=cx*side
     for(let j=-4;j<=4;j++){
       const y=h+(start-h)*(j+4)/8+.17
       b(x,y,z+j*.23,.95,.16,.225,j%2?0xf5a34f:0xf7c878)
       if(Math.abs(j)===4)lantern(x+side*.48,y,z+j*.23)
     }
     for(const k of [-1,1])beam([x+k*.45,h+.68,z-.92],[x+k*.45,start+.68,z+.92],.09,wood)
     for(let j=0;j<6;j++)b(x+.14*Math.sin(j),start+.04,z+1.15+j*.38,.69,.08,.29,0xffcd89)
   }
 }
 const foam=batch()
 for(const side of [-1,1])for(let i=0;i<16;i++){
   const j=i%2
   b(side*((j?9.27:9.15)+rand()-.5),(.92+j*-0.92)+rand()*.69,(j?.5:-3.5)+.24,.09,.2,.06,white,true)
 }
 if(moving)animate(foam,t=>{foam.position.y=.31-(t*1.6)%.31})
 batch()
 for(let i=0;i<13;i++)b(0,.04,4.05+i*.27,i<4?2.35:7.35,.22,.25,i%2?0xe4974d:0xf9b969)
 for(let x of [-3.55,3.55])for(let z of [5.2,7.4]){
   b(x,.19,z,.32,1.6,.32,wood);b(x,1,z,.44,.24,.44,white)
   b(x,1.26,z,.29,.42,.29,sun,true);if(night)glow(x,1.26,z,0xffad2c,2.7);b(x,1.53,z,.44,.14,.44,red)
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
   const dock=id.startsWith('dock'),o=batch(undefined,x,elevation(z),z)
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
   if(!dock){
     const turf=['c_dino','c_tree','c_play','c_course'].includes(id)
     pad(.1,3.88,3.2,turf?0x348a4b:wood)
     pad(.25,3.77,3.1,turf?0xabe750:id==='c_dragon'?stone:0xffd283,.15)
     for(const a of [-1,1])for(const k of [-1,1])box(a*1.81,.22,k*1.49,.24,.24,.24,sun)
   }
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
     for(let i=-3;i<=3;i++){
       box(i*.43,.47,1.56,.42,.25,.09,0x129ac8,true)
       box(i*.43,.49,1.62,.12,.08,.03,i%2?white:mint,true)
     }
     if(night)glow(0,1,.22,sea,3.4)
     for(let x of [-1.4,1.4])for(let z of [-.9,.6])box(x,.79,z,.3,.07,.12,white,true)
     break
    case 'c_play':
     for(let a of [-1,1])box(a*1.3,1.46,-.42,.18,2.32,.18,blue)
     for(let j=0;j<7;j++)box(-1.38+j*.46,2.28-j*.29,0,.49,.3,1.65,[red,orange,sun,lime,mint,blue,pink][j])
     break
    case 'c_tree':
     box(0,1.34,-.4,.76,2.1,.78,wood)
     for(let i=-1;i<=1;i++)box(i,3.4,-.74-.03*Math.abs(i),1.69,1.66-Math.abs(i)*.52,1.9,i?0x22ab52:lime)
     for(let i=-2;i<=2;i++){
       box(i*.64,4.17-.19*Math.abs(i),-.93-.04*Math.abs(i),.81,.66,1.61,i%2?lime:0x5dd442)
       box(i*.64,3.36+.07*Math.abs(i),.27,.14,.17,.14,i%2?sun:white,true)
     }
     for(const k of [-1,1])beam([0,1,-.4],[k*1.34,1.95,.33],.24,wood)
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
     for(let a of [-1,1]){
       box(a*.42,2.97,-.18,.37,.32,.1,navy)
       box(a*.42,2.97,-.11,.17,.17,.05,sun,true)
       beam([a*.71,3.11,-.66],[a*1.13,3.72,-.78],.28,white)
     }
     for(let i=-2;i<=2;i++)box(i*.39,2.45,-.5,.22,.44,.38,white)
     break
    case 'c_dragon':
     for(let j=0;j<5;j++){
       box(0,.65+j*.54,-.55,3.42-j*.5,.58,1.83-j*.14,stone)
       box(.22*(j%2),.65+j*.54,.38-j*.07,.45,.56,.13,orange,true)
     }
     for(const a of [-1,1]){
       beam([a*.44,2.32,-.64],[a*1.36,3.51,-.82],.39,stone)
       box(a*1.36,3.63,-.82,.32,.34,.34,orange,true)
     }
     glow(0,3.51,-.2,orange,3.8)
     box(0,3.18,-.55,1.68,.36,1.32,red,true)
     for(let i=-1;i<=1;i++)box(i*.39,3.6,-.53,.26,i?.57:1.23,.28,sun,true)
     break
    case 'c_hero': {
     // Winged launch deck with a lightning crest and twin ion engines.
     pad(.38,3.78,2.89,navy);pad(.5,3.41,2.46,blue)
     box(0,3.45,-1.09,2.2,3.52,.55,navy)
     box(0,4.65,-.76,1.97,1.85,.19,sun,true)
     box(0,4.65,-.63,1.68,1.59,.18,red)
     for(let i=0;i<3;i++)box(0,5.6+i*.19,-.95,1.84-i*.59,.2,.51,sun)
     for(const a of [-1,1]){
       box(a*1.44,1.8,0,.86,1.17,1.47,navy)
       box(a*1.44,1.18,0,.73,.26,1.12,blue)
       box(a*1.44,.85,0,.48,.57,.75,sea,true)
       glow(a*1.44,.94,.45,sea,2.2)
       box(a*1.58,3.15,-.46,.82,2.42,1.54,blue)
       for(let j=0;j<5;j++)box(a*1.58,2.91+j*.29,.33,.62,.13,.09,0x45faff,true)
       box(a*1.58,4.41,-.46,.97,.28,1.64,red)
       box(a*1.58,4.72,-.46,.32,.36,.31,sun,true)
       for(let i=0;i<4;i++){
         box(a*(1.19+i*.45),4.25+i*.4,-1.22,.47,1.66-i*.23,.42,sun)
         box(a*(1.19+i*.45),4.82+i*.29,-.99,.46,.19,.08,white,true)
       }
       box(a*1.73,2.55,1.1,.34,.43,.46,red)
     }
     pad(2.26,3.96,2.61,navy,.42);pad(2.53,3.7,2.42,blue)
     box(0,2.38,1.32,3.74,.14,.08,sea,true)
     box(0,2.59,1.16,2.44,.11,.18,sun,true)
     const bolt=batch(o,0,4.72,-.42)
     beam([.3,.72,0],[-.37,0,0],.29,white,.16,true)
     box(0,0,0,.86,.26,.17,white,true)
     beam([.37,0,0],[-.31,-.72,0],.29,white,.16,true)
     glow(0,0,.16,sun,1.82)
     if(moving)animate(bolt,t=>{bolt.position.y=4.72+.09*Math.sin(t*3)})
     break
    }
   }
   const height=dock?1.4:id==='c_hero'?6:id==='c_tree'||id==='c_dragon'?4:2.45
   hit(o,'plot:'+id,0,height/2,0,dock?2:3.85,height,dock?2:3.1)
   resident(id,x,z)
 }
}

// A visit is replayable. No resources, timers or care requirements persist.
export function pathFor(site,u){
 const jump=Math.sin(Math.PI*u),wave=Math.sin(2*Math.PI*u)
 switch(site){
  case 'c_beds': return [-.55*jump,.83+.47*jump,0,-1.23*jump]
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
