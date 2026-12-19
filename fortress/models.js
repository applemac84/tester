// Small collectibles use a common local grid with +Z facing the visitor.
const red=0xf23c43,pink=0xff8ca3,blue=0x259cec,sky=0x75eeff,purple=0x9056f2,
 orange=0xff861d,yellow=0xffd32c,green=0x70ce37,pine=0x10855c,mint=0x23d6b6,
 white=0xfff4de,black=0x16213b,grey=0x566480,silver=0xabbfd4,tan=0xe9aa63,brown=0x965128;
const fur={frog:green,hen:white,duck:yellow,bunny:white,turtle:green,pig:pink,dog:tan,cat:grey,fox:orange,horse:brown,penguin:black,panda:white,dino:mint};
const sides=[-1,1],{sin,cos,PI}=Math;
export function sculpt(id,b,line){
 const k=id.split('_')[1],is=(...names)=>names.includes(k);
 const box=(x,y,z,w,h,d,c)=>b(x,y,z,w,h,d,c);
 const cube=(x,y,z,w,c)=>box(x,y,z,w,w,w,c)
 const bar=(x,y,u,v,z,w,c)=>line([x,y,z],[u,v,z],w,c)
 const ring=(x,y,z,r,w,c,n=12)=>{
  const pt=i=>[x+r*sin(i*2*PI/n),y+r*cos(i*2*PI/n),z]
  for(let i=0;i<n;i++)line(pt(i),pt(i+1),w,c)
 }
 const disk=(x,y,z,r,c,d=1)=>{
  box(x,y,z,r*2,r*1.2,d,c);box(x,y,z,r*1.25,r*2,d,c);box(x,y,z,r*1.68,r*1.68,d,c)
 }
 const wheels=(r,span,z=0)=>{
  for(const s of sides)for(const a of sides){
   disk(s*span,r,z+a*2.1,r,black,1.35);disk(s*span,r,z+a*2.1+a*.73,r*.52,silver,.24)
  }
 }
 const flower=(c,h)=>{box(0,h/2,0,.75,h,.7,pine);bar(0,2,-2,4,0,.82,green);
  for(let i=0;i<8;i++)cube(sin(i*PI/4)*1.8,h+cos(i*PI/4)*1.8,0,1.54,c)
  disk(0,h,.8,1.28,c===yellow?brown:yellow)
 }
 if(id.startsWith('p_')||k==='teddy'){
  const c=k==='turtle'?0x26ca90:fur[k]??brown,bird=is('hen','duck','penguin'),long=is('horse','dino');
  const h=long?7:5.5;
  box(0,3,0,5,4,4.6,c);box(0,2.75,2.26,3,2.7,.55,is('frog','turtle','dino')?yellow:white)
  box(0,h,1,6.1,4.3,4,c)
  for(const s of sides){
   box(s*1.62,.77,.7,1.88,1.5,3.36,bird?orange:is('panda','horse')?black:c)
   box(s*2.87,3,.3,1.36,2.67,2.67,is('panda','penguin')?black:c)
   const eye=h+(k==='frog'?1.64:.32);
   if(k==='frog')cube(s*1.64,eye,1.7,2.23,c);
   if(k==='panda')box(s*1.55,eye,3,1.99,2.2,.51,black)
   if(k==='penguin')box(s*1.27,eye,3,2.52,3,.28,white)
   box(s*1.45,eye,3.3,.91,1.19,.4,black);cube(s*1.45-.15,eye+.27,3.56,.34,white)
   if(!bird&&!is('frog','turtle','dino')){
    const len=k==='bunny'?4.8:1.96
    box(s*2.05,h+1.92+len/2,1,1.61,len,1.62,is('dog','panda','horse')?black:c)
    if(!is('panda','dog'))box(s*2.05,h+1.94+len/2,1.87,.77,len*.71,.2,pink)
    if(is('cat','fox'))cube(s*2.42,h+4,1,.92,c)
   }
  }
  if(bird)box(0,h-.92,3.8,2.63,.94,2,orange)
  else if(is('pig','horse')){
   box(0,h-1,3.54,3,1.68,1.51,k==='pig'?0xed5b80:tan);for(const s of sides)cube(s*.74,h-1,4.34,.46,black)
  }else if(!is('frog','dino','turtle')){
   box(0,h-1,3.13,3.04,1.49,.84,white);box(0,h-.72,3.68,1,.68,.57,black)
  }else box(0,h-.67,3.08,1.84,.24,.23,black)
  if(k==='hen'){box(0,8,.83,1.27,1.84,2.4,red);cube(0,3.68,3,1.24,red)}
  if(k==='turtle'){box(0,3,-2,7.5,6,5,pine);box(0,3,-2,8,.85,5.5,tan)}
  if(is('cat','fox','dog','dino')){
   line([0,2,-1],[4.3,5,-3.5],1.64,c);cube(4.35,5,-3.5,1.7,white)
  }
  if(k==='dino')for(let i=0;i<4;i++)cube(0,9.38-i*.97,.88-i*1.22,1.48,orange)
  if(k==='horse')box(0,7,-1.16,1.52,5.4,2,black)
  if(k==='teddy')box(0,3,2.86,3,.9,1,red)
  return
 }
 switch(k){
 case 'tulip':case 'rose':case 'sunflower':
  flower(k==='rose'?red:k==='tulip'?pink:yellow,k==='sunflower'?7:5.65);break
 case 'carrot':case 'corn':case 'wheat':case 'herb':
  box(0,.43,0,5,.86,3,brown)
  for(let i=-1;i<=1;i++){
   const h=i===0?7:5;bar(i,1,i*2,h,0,.63,pine)
   if(k==='carrot'){
    for(let j=0;j<4;j++)box(i*1.66,1+j,1,.53+j*.35,1.12,1.61,orange)
   }else if(k==='herb'){box(i*2,h,0,2.34,4,2.33,green)}
   else for(let j=0;j<5;j++)box(i*2+(j%2)*.3,h-1+j*.7,0,k==='corn'?1.5:1,1,1.4,yellow)
   bar(i*1.66,3,i*2.6+1,5,.62,.65,green)
  }break
 case 'rock':box(0,1.74,0,6,3.48,5,grey);box(-1,3.81,0,3.95,1.5,4,silver);cube(2.41,1,2,2,silver);break
 case 'mushroom':box(0,2,0,3,4,3,white);box(0,4,0,7,2,7,red);box(0,5.8,0,5,2,5,red);for(let x of [-2,2])cube(x,4,3.42,1.21,white);cube(0,6,2.4,1.27,white);break
 case 'tree':case 'pine':case 'palm':
  box(0,3,0,1.65,6,1.61,brown)
  if(k==='palm'){
   for(let j=0;j<8;j++)for(let i=0;i<3;i++)box((1+i*1.65)*sin(j*PI/4),7-(i-1)**2,(1+i*1.65)*cos(j*PI/4),2.07,1.38,2.07,i%2?green:pine)
   cube(1,5,1,1.54,brown)
  }else for(let i=0;i<3;i++){const w=k==='pine'?8-2.5*i:[6,8,5][i];box(0,4+i*2,0,w,2.44,w,k==='pine'?pine:green)}
  break
 case 'pumpkin':
  for(let j=-2;j<=2;j++)box(j*1.42,3,0,1.46,6-Math.abs(j),7-Math.abs(j),j%2?orange:0xe56a13)
  box(0,6.55,0,1.24,1.55,1.2,pine);break
 case 'cactus':
  box(0,4,0,2.22,8,2.23,green)
  for(let s of sides){box(s*1.9,3+s,0,3,1.45,1.45,pine);box(s*3.1,4.4+s,0,1.4,4,1.46,pine)}
  cube(0,8.5,0,1.54,pink);break
 case 'car':case 'jeep':case 'truck':case 'tractor':case 'train':case 'skateboard':
  wheels(k==='skateboard'?.78:1.59,3.05)
  if(k==='skateboard'){box(0,1.7,0,10,.53,4.61,purple);for(let s of sides)box(s*4.8,2.11,0,1.21,.59,4.61,yellow);break}
  {const c={car:blue,jeep:green,truck:red,tractor:yellow,train:purple}[k];
   box(0,2.39,0,10,1.94,4.27,c)
   const x=is('truck','train')?-2.8:k==='tractor'?1.22:0
   box(x,4.32,0,4.18,2.34,3.91,black);box(x,4.5,0,4.3,1.54,4,sky)
   box(x,5.72,0,4.62,.62,4.51,c);box(x,4.58,0,.37,2.07,4.09,grey)
   if(k==='truck')box(2.2,4.41,0,5.24,2.9,4.24,silver)
   if(k==='train'){box(2.13,3.81,0,5,2.38,3.65,red);box(3.68,5.62,0,1.31,2.54,1.33,black);cube(3.68,7,0,1.99,yellow)}
   if(k==='tractor'){disk(2.66,2.43,2.21,2.4,black,1.42);disk(2.66,2.43,3,1.4,red);box(-3,4,0,.73,4,.8,grey)}
   if(k==='jeep')box(4.91,3.17,0,1.48,3.54,3.52,black)
   for(let s of sides)cube(-5,2.71,s*1.37,.85,yellow)
  }break
 case 'scooter':case 'bike':
  for(let x of [-3.4,3.4])ring(x,2,0,1.75,.63,black)
  bar(-3.4,2,2.5,2,0,.72,blue);bar(3.4,2,2,7,0,.64,silver);box(2,7,0,1,1,4,red)
  if(k==='bike'){bar(-3.4,2,-1,5,0,.7,red);bar(-1,5,2.33,5,0,.7,red);bar(-1,5,.49,2,0,.7,red);box(-1,5.68,0,2,.67,2,black)}
  break
 case 'ball':disk(0,3,0,3,white,4);disk(0,3,0,2,white,5);cube(0,3,2.54,1.62,black);for(let s of sides)cube(2*s,1.93,1.93,1.05,black);break
 case 'snowman':
  cube(0,2.34,0,4.72,white);cube(0,6.26,0,3.73,white);box(0,4.63,0,5,.73,5,red)
  for(let s of sides){cube(s*.93,6.82,1.9,.53,black);bar(s*1.5,2,s*4,4,0,.53,brown)}
  box(0,6,2.41,.69,.66,1.73,orange);box(0,8.35,0,5,.45,5,black);box(0,9,0,3,1.44,3,black);break
 case 'campfire':
  for(let s of sides){line([-3,.69,s*2],[3,.69,-s*2],1.43,brown);box(s*1.42,2.8,0,1.5,4,3,orange)}
  box(0,4,0,2.1,6,2,red);cube(0,2.7,1.2,2.64,yellow);break
 case 'hoop':
  box(0,4,0,.72,8,.72,grey);box(0,8,0,6,4,.64,white);box(0,8,.36,3,2,.2,red);
  for(let j=0;j<10;j++)cube(1.8*sin(j*PI/5),6.84,2.2+1.8*cos(j*PI/5),1.02,orange)
  break
 case 'tent':case 'circus':
  for(let j=0;j<5;j++){let w=9-1.69*j;box(0,1+j*1.28,0,w,1.36,k==='circus'?w:6,k==='circus'?(j%2?red:white):orange)}
  box(0,2,3.19,2.3,3.41,.5,black)
  if(k==='circus'){box(0,7.42,0,.44,3,.42,black);box(1.12,8.48,0,2.14,1.29,.45,red)}
  break
 case 'goal':
  for(let s of sides){box(s*4,3,1,.58,6,.58,white);line([4*s,6,1],[4*s,.32,-2],.5,white)}
  box(0,6,1,8.58,.6,.58,white);for(let i=-3;i<=3;i++)line([i,6,1],[i,0,-2],.18,sky);break
 case 'pingpong':
  for(let s of sides)box(s*3,1.8,0,.64,3.6,5,grey)
  box(0,3.77,0,10,.56,6,blue);box(0,4.92,0,.19,1.98,6.32,white);cube(-1.9,5.16,.73,.81,orange);break
 case 'fountain':
  box(0,.66,0,8,1.33,8,grey);box(0,1.39,0,7,.36,7,sky);box(0,3,0,1.18,4,1.18,silver)
  box(0,4.81,0,4,.7,4,silver);box(0,5.41,0,3.64,.5,3.64,sky)
  for(let s of sides){bar(0,7,s*2.48,5,0,.58,sky);box(2.5*s,3.21,0,.63,3.6,.69,sky)}break
 case 'statue':
  box(0,1,0,6,2,6,grey);box(0,4.23,0,2.5,4.6,2.21,silver);cube(0,7,0,3.53,silver);bar(-3,7,2.5,4,0,1.21,silver);box(0,7,1.78,2.66,.8,.32,yellow);break
 case 'wheel':
  for(let s of sides)bar(0,5,s*3,0,0,.81,blue)
  ring(0,5.12,1,4,.53,yellow)
  for(let i=0;i<8;i++){let x=4*sin(i*PI/4),y=5.12+4*cos(i*PI/4);bar(0,5.12,x,y,1,.32,red);cube(x,y,1.86,1.48,[red,mint,yellow,purple][i%4])}
  break


 case 'cloud':box(0,3,0,10,2.5,4,white);cube(1,5,0,4.44,white);cube(-2.31,4,0,3.47,white);break
 case 'star':case 'sun':case 'moon':case 'planet':case 'comet':
  if(k==='star'){
   for(let i=0;i<5;i++)bar(0,5,4*sin(i*2*PI/5),5+4*cos(i*2*PI/5),0,1.64,yellow)
   cube(0,5,0,4,yellow);break
  }
  disk(0,5,0,3.3,k==='planet'?purple:k==='sun'?orange:white,3.8)
  if(k==='sun')for(let i=0;i<8;i++)cube(4.5*sin(i*PI/4),5+4.5*cos(i*PI/4),0,1.46,yellow)
  if(k==='moon'){cube(1,6,1.74,1.79,silver);cube(-1.46,4,1.89,1.08,silver)}
  if(k==='planet')bar(-5,3.51,5,6.49,2,.91,yellow)
  if(k==='comet')for(let j=0;j<3;j++)bar(-1,5+j,6-j,8+j,0,1.12,j===1?red:orange)
  break
 case 'balloon':
  box(0,1,0,2.67,2,2.65,brown)
  for(let s of sides){bar(s,1,s*2,5,0,.37,black);box(s*2.19,7,0,2.21,4.66,4.73,red)}
  box(0,7,0,2.41,6.76,5.98,yellow);break
 case 'bird':case 'eagle':
  for(let s of sides){bar(0,4,s*3,6,0,1.52,k==='bird'?blue:brown);bar(s*3,6,s*5,5.77,0,1.15,k==='bird'?sky:black)}
  box(0,4,0,2.68,2.7,5,k==='bird'?blue:brown);cube(0,4.84,2,2.74,white);cube(0,4.39,3.71,1.05,yellow);for(let s of sides)cube(s*.68,5.32,3.4,.5,black);break
 case 'kite':for(let i=-3;i<=3;i++)box(0,6+i,0,7-2*Math.abs(i),1.04,.51,i>0?red:yellow);bar(0,3,2,0,0,.33,blue);cube(2,0,0,1.04,pink);break
 case 'rainbow':
  for(let i=0;i<5;i++)for(let j=0;j<16;j++){const point=a=>[(5-.69*i)*cos(a*PI/16),2+(5-.69*i)*sin(a*PI/16),0];line(point(j),point(j+1),.75,[red,orange,yellow,green,blue][i])}
  for(let s of sides)box(s*4,1.4,0,3.86,2.18,2.67,white);break
 case 'smallplane':case 'plane':case 'copter':
  box(0,4,0,2.87,2.46,8,white);box(0,4.89,2,2.48,1.72,2.92,sky)
  box(0,5,-3.5,.63,3.35,1.8,red)
  if(k==='copter'){box(0,6.65,0,.71,3.04,.71,grey);box(0,8,0,11,.44,1.05,black);box(0,8,0,.94,.42,10,black);box(0,2,0,5,.48,4.49,grey)}
  else{box(0,4,.53,11,.71,2.2,k==='smallplane'?yellow:blue);box(0,5,-3.3,5,.5,1.34,red)
   if(k==='smallplane'){box(0,4,4.28,5,.62,.37,grey);cube(0,4,4.63,1.07,red)}else for(let s of sides)box(s*3,3,1,1.37,1.58,3,grey)}
  break
 case 'ufo':
  box(0,4,0,9,2,7,grey);box(0,4,0,7,2,9,silver);box(0,6,0,5.43,2.37,5.43,sky);cube(0,6.81,0,3.14,mint)
  for(let j=-2;j<=2;j++)cube(1.51*j,4,4.5,.86,j%2?pink:yellow);break
 case 'clock':
  disk(0,4,0,4,red,2);disk(0,4,1.1,3.3,white);bar(0,4,0,6.65,1.77,.52,black);bar(0,4,1.5,3,1.77,.52,black);break
 case 'lamp':
  box(0,.54,0,5,1,5,brown);box(0,4,0,.75,8,.75,brown);box(0,6.22,0,7,2.53,7,yellow);box(0,8,0,5,1.59,5,orange);break
 case 'pizza':
  for(let i=0;i<6;i++)box(0,1,i-3,1.46+i*1.28,.98,1.06,i===5?brown:yellow)
  for(let [x,z] of [[0,-2],[1,0],[-1.4,.73]])box(x,1.59,z,1.36,.36,1.36,red);break
 case 'cupcake':
  box(0,2,0,5,4,5,purple);box(0,4.43,0,6,1.69,6,pink);box(0,5.82,0,4,1.46,4,white);cube(0,7,0,1.75,red);break
 case 'donut':
  ring(0,4,0,2.84,2.39,brown);ring(0,4,1,2.8,1.61,pink);
  for(let i=0;i<8;i++)cube(2.83*sin(i*PI/4),4+2.83*cos(i*PI/4),1.92,.58,i%2?yellow:blue);break
 case 'pan':box(-1,1,0,6,2,6,grey);box(3,1,0,6,1,1.34,black);box(-1,2,0,4,.6,4,white);cube(-1,2.76,0,1.73,yellow);break
 case 'burger':case 'pancakes':
  (k==='burger'?[tan,green,brown,yellow,red,tan]:[tan,brown,tan,brown,tan,brown,tan]).forEach((c,j)=>box(0,.54+j*.92,0,6.8,1.02,6.86,c))
  if(k==='burger')box(0,5.86,0,5.43,1.01,5.37,tan);else box(0,6.93,0,2.53,.61,2.53,yellow);break
 case 'taco':
  for(let s of sides)disk(0,1.3,s*1.48,3.57,yellow,1.11)
  for(let i=-2;i<=2;i++)cube(1.37*i,4.57-.34*Math.abs(i),0,1.9,i%2?red:green);break
 case 'dice':
  cube(0,3,0,6,white);cube(0,3,3,.84,red);cube(0,6,0,1.12,black)
  for(let s of sides)for(let a of sides){cube(s*1.76,3+a*1.76,3,.89,black);cube(3*s,3+a*1.56,a*1.56,.85,black)}break
 case 'puzzle':
  for(let s of sides)for(let a of sides){const c=s>0?(a>0?green:yellow):(a>0?blue:red);box(1.67*s,3.55+1.67*a,0,3.21,3.21,1.41,c);cube(1.66*s,3.55+3.4*a,0,1.33,c)}
  break
 case 'chess':
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(j*2-3,.51,i*2-3,2,1,2,(i+j)%2?black:white)
  for(let s of sides){let c=s>0?white:black;cube(s*2,2,0,2.52,c);box(s*2,4.2,0,1.36,4.23,1.36,c);cube(s*2,6,0,2.35,c)}
  bar(2,7,2,9,0,.78,white);bar(1,8,3,8,0,.78,white);break
 case 'darts':for(let i=0;i<5;i++)disk(0,4,i*.2,4-i*.81,[grey,white,red,white,red][i]);line([0,4,1],[2,6,4],.4,black);cube(2,6,4,1.36,blue);break
 case 'game':case 'joystick':
  if(k==='game'){
   box(0,4,0,9,4,3,white);for(let s of sides)cube(s*3,2,0,3,white)
   box(-2.34,4,1.61,2.2,.66,.4,black);box(-2.34,4,1.61,.66,2.2,.4,black);cube(2,4,1.53,1,red);cube(3,5,1.53,1,blue)
  }else{box(0,1,0,7,2,5,grey);box(-1,4,0,.97,5,.97,black);cube(-1,7,0,3,red);cube(2,2,0,1.56,yellow)}
  break
 case 'tv':box(0,1,0,6,2,2.73,black);box(0,5,0,10,6.42,1.37,grey);box(0,5,.71,9,5,.38,sky);box(0,3.61,1,9,2.19,.2,green);cube(2,6,1,1.18,yellow);break
 case 'bowling':for(let i=-1;i<=1;i++){box(i*2.44,2.4,0,1.87,4.8,1.87,white);box(i*2.44,5,0,1.21,1,1.21,red);cube(i*2.44,6.32,0,1.64,white)}cube(0,1.73,2.6,3.45,purple);break
 case 'magnet':box(0,1,0,7,2,2,red);for(let s of sides){box(s*2.5,4,0,2,6,2,red);cube(s*2.5,8,0,2,silver)}break
 case 'tube':for(let i=-1;i<=1;i++){box(i*2.43,4,0,1.62,8,1.62,sky);box(i*2.43,2,0,1.74,4+i,1.74,[pink,green,blue][i+1]);box(i*2.43,8,0,2.21,.72,2.21,silver)}box(0,.41,0,8,.82,3.1,brown);break
 case 'scope':case 'telescope':
  if(k==='scope'){box(0,.65,0,7,1.3,5,grey);box(2,4,0,1.4,7,1.3,silver);bar(2,6,0,6,0,1.21,grey);box(-.63,3,0,4,.46,3,blue);bar(-1,5,.66,9,0,1.82,black)}
  else{for(let s of sides)bar(s*3,0,0,5,0,.7,grey);bar(-3,4,3,8,0,2.42,blue);bar(2.45,7.66,3.48,8.32,0,3.12,black)}
  break
 case 'robot':
  cube(0,3,0,4,blue);box(0,7,0,6,4,4,silver);box(0,7,2,5,3,.6,black)
  for(let s of sides){cube(s*1.34,7,2.54,1,sky);cube(s*1.63,.74,0,1.51,grey);box(s*2.68,3,0,1.12,3,1.22,yellow)}
  cube(0,9.45,0,1.25,red);break
 case 'trumpet':bar(-4,4,4,4,0,1.12,yellow);for(let i=0;i<3;i++){box(2+i,4,0,1,2+i*1.5,2+i*1.5,yellow);box(i-2,5,0,.57,3,.57,orange)}ring(-1,3,0,1.76,.64,yellow);break
 case 'drum':box(0,3,0,7,5,6,red);for(let y of [.6,5.52])box(0,y,0,7.43,1,6.5,white);for(let s of sides)bar(3*s,9,-s,5.94,0,.56,tan);break
 case 'guitar':box(0,2,0,5,4,2,orange);box(0,4.25,0,3.94,2,2,brown);box(0,7,0,1.16,5,1,brown);disk(0,3,1.22,1,black);cube(0,9.52,0,1.94,tan);break
 case 'piano':box(0,4.37,0,10,4.75,3,black);for(let i=0;i<9;i++){box(i-4,3,2,.93,.71,2,white);if(i%3)box(i-4.46,3.56,1.68,.45,.53,1.33,black)}for(let s of sides)box(s*4,1,0,1,2,2,black);break
 case 'coin':disk(0,4,0,4,orange,2);disk(0,4,1,3.34,yellow);box(0,4,1.64,1.48,4.86,.49,orange);break
 case 'key':ring(-2.4,4,0,2.17,1.2,yellow);bar(-1,4,5,4,0,1.23,yellow);for(let i of [2,4])box(i,3,0,1.07,2,1.14,yellow);break
 case 'gem':for(let j=-3;j<=3;j++){let w=7-1.68*Math.abs(j);box(0,4+j,0,w,1,w,j%2?sky:blue)}break
 case 'trophy':box(0,1,0,5,2,4,black);box(0,3,0,1.6,3,1.6,orange);cube(0,6,0,4.77,yellow);for(let s of sides)ring(2.7*s,6,0,1.66,.66,orange);break
 case 'crown':box(0,2,0,8,4,5,yellow);for(let i of [-1,0,1]){box(i*3,5,0,2,3,5,yellow);cube(i*3,3,2.72,1.32,i?blue:red)}break
 default:throw Error('No model for '+id)
 }
}

const permanent=['in_bed','in_computer','in_books','r_racecar','f_coaster','p_dragon','s_rocket']
export const collectible=it=>['inside','pets','sky','rides','fun','garden'].includes(it.cat)&&!permanent.includes(it.id)
