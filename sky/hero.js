import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {companions} from '../vault/companions.js'

window.skyHero = function mount(stage,{skin,pet,aura}) {
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const camera=new T.OrthographicCamera(-3,3,4,0,.1,60),scene=new T.Scene()
 camera.position.z=15
 const {sin,cos,PI}=Math,V=(...a)=>new T.Vector3(...a)
 const turn=a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a)
 const shade=(c,k)=>new T.Color(c).multiplyScalar(k)
 let active
 function batch(parent,x=0,y=0,z=0){
  active=new T.Group();active.position.set(x,y,z);parent.add(active);return active
 }
 const materials=new Map(),geometries=new Map()
 function b(x,y,z,w,h,d,c,lit=false,q=null){
  const key=new T.Color(c).getHex()+':'+lit
  if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.46,metalness:.12}))
  const size=[w,h,d].join()
  if(!geometries.has(size))geometries.set(size,new RoundedBoxGeometry(w,h,d,1,.098*Math.min(w,h,d)*1.35))
  const obj=new T.Mesh(geometries.get(size),materials.get(key))
  obj.position.set(x,y,z);if(q)obj.quaternion.copy(q)
  active.add(obj);return obj
 }
 function beam(a,end,w,c,d=w,lit=false){
  const p=V(...a),v=V(...end).sub(p),m=p.addScaledVector(v,.5)
  return b(m.x,m.y,m.z,w,v.length()+.01,d,c,lit,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 }
 const map=document.createElement('canvas');map.width=map.height=64
 const ctx=map.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'white');gradient.addColorStop(.35,'rgba(255,255,255,.55)');gradient.addColorStop(1,'rgba(255,255,255,0)')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(map)
 function glow(x,y,z,color,size,shadow=false){
  const mat=new T.SpriteMaterial({color,map:tex,transparent:true,depthWrite:false,opacity:shadow?.82:.6,blending:shadow?T.NormalBlending:T.AdditiveBlending})
  const spr=new T.Sprite(mat);spr.position.set(x,y,z);spr.scale.set(size,shadow?.17*size:size,1);active.add(spr)
 }
 const model=companions({batch,b,beam,glow,turn,shade})
 const [orange,trim,body,eyes,tip]=skin.p.map((c,i)=>c.startsWith('url')?(i?'#4cfaff':'#ff489e'):c)
 const iron=0x34314a,black=0x04132b,red=0xe11a23
 const hero=batch(scene,pet?-.77:0,.26,0)
 for(const s of [-1,1]){
  b(s*.34,.44,0,.32,.6,.43,iron)
  b(s*.37,.23,.08,.59,.4,.82,orange)
  b(s*.37,.09,.08,.61,.16,.83,iron)
 }
 b(0,1,0,1.01,.94,.76,body)
 b(0,1.02,.42,.35,.28,.14,0xfff4d2)
 b(0,.64,0,1.05,.15,.82,iron)
 b(0,1.37,0,1.21,.24,.93,red,false,turn(-.04))
 model.suit(skin.id,tip,body)
 const cape=batch(hero,-.25,1.37,-.43)
 for(let i=0;i<14;i++){
  const a=i/13
  b(-a*1.28,-.69*a+.083*sin(a*5),-.37*a,.28,.37+.39*a,.12,red,false,turn(.42))
 }
 const arms=[]
 for(const s of [-1,1]){
  const arm=batch(hero,s*.51,1.18,0);arms.push(arm)
  b(0,-.34,0,.32,.71,.43,iron)
  b(0,-.7,0,.46,.24,.52,trim)
  b(0,-.92,.04,.46,.4,.51,orange)
  for(let j=-1;j<=1;j++)b(.145*j,-1.17,.03,.132,.27-.06*Math.abs(j),.22,orange)
  b(.235*s,-.96,.18,.22,.31,.24,orange)
 }
 const head=batch(hero,0,2.05,0)
 b(0,0,0,1.73,1.19,1.07,orange)
 b(0,0,.52,1.49,.92,.18,trim)
 b(0,0,.61,1.41,.84,.18,black)
 b(0,.8,0,.095,.5,.1,iron)
 b(0,1.1,0,.27,.27,.27,tip,true);glow(0,1.1,.18,tip,.83)
 const pupils=[]
 for(const s of [-1,1]){
  b(s*.92,0,0,.24,.48,.56,orange);b(s*1.04,0,0,.085,.31,.34,iron)
  pupils.push(b(s*.37,.045,.734,.14,.388,.082,eyes,true))
  glow(s*.37,.04,.8,eyes,.49)
  beam([0,-.185,.718],[s*.126,-.134,.718],.047,eyes,.044,true)
 }
 const orbit=model.aura(hero,aura)
 const buddy=pet?model.pet(scene,1.39,.26,.37,pet,.166):null
 if(buddy){
  const bounds=new T.Box3().setFromObject(buddy).getSize(V())
  buddy.scale.multiplyScalar(Math.min(1.98/bounds.x,1.92/bounds.y))
 }
 batch(scene);glow(hero.position.x,.23,-1,0x182604,2.65,true)
 if(buddy)glow(1.39,.23,-1,0x182604,2.2,true)
 scene.add(new T.HemisphereLight(0xfffaff,0xffdebb,1.85))
 for(const [x,y,z,c,k] of [[4,7,4,0xffecd8,2.37],[-4,1,2,0x93dfff,1.3],[2,4,-3,0xffed97,3.6]]){
  const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)
 }
 stage.append(canvas)
 const resize=()=>{
  const w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
  renderer.setSize(w,h,false)
  const height=Math.max(3.93,4.92*h/w)
  camera.top=height;camera.left=-height*w/h/2;camera.right=-camera.left;camera.updateProjectionMatrix()
 }
 const watcher=new ResizeObserver(()=>{resize();if(reduced)renderer.render(scene,camera)});watcher.observe(stage);resize()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame,last=-100,jump=-1000
 stage.onclick=()=>{jump=performance.now()}
 function draw(ms){
  if(!stage.isConnected||context.isContextLost())return
  if(!reduced)frame=requestAnimationFrame(draw)
  if(ms-last<32)return
  last=ms
  const t=reduced?0:ms*.001,q=Math.min(1,(ms-jump)/790)
  hero.position.y=.26+(reduced?0:.48*sin(PI*q))
  hero.rotation.y=.19+.06*sin(t*1.3)+2*PI*(reduced?1:q)
  hero.rotation.z=.085+.024*cos(t*2)
  head.rotation.z=.08+.056*sin(t*2.1)
  head.rotation.y=.084*cos(t*1.9)
  for(const eye of pupils)eye.scale.y=Math.max(.08,Math.min(1,Math.abs((t%4)-2)*12))
  cape.rotation.z=.09*cos(t*3)
  arms[0].rotation.z=-.71+.09*sin(t*1.7)
  arms[1].rotation.z=2.47+.18*sin(t*4)
  if(buddy){buddy.rotation.y=-.24+.17*sin(t*1.62);buddy.position.y=.26+.085*Math.abs(sin(t*2.18))}
  orbit?.(t);renderer.render(scene,camera)
 }
 canvas.addEventListener('webglcontextlost',()=>{stage.classList.remove('sky-3d');canvas.remove()})
 draw(performance.now());stage.classList.add('sky-3d')
 return ()=>{
  cancelAnimationFrame(frame);watcher.disconnect();stage.onclick=null
  scene.traverse(m=>{if(m.isSprite)m.material.dispose()})
  for(const obj of [...materials.values(),...geometries.values(),tex])obj.dispose()
  renderer.dispose();renderer.forceContextLoss()
 }
}
