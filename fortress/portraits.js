import * as T from 'three'
// Reuse one atlas and one material for all three editions of each portrait.
export const depthBosses=['y','ue','unre','ful','tion','ture','ph','four']
const depthSheet='../adventure/depths-bosses.webp'
let depthMaterial
export function displayCard(models,p,x,y,z,it,s){
 const slot=depthBosses.indexOf(it.ref)
 const model=models.card(p,x,y,z,{...it,portrait:slot>=0},s)
 if(slot<0)return model
 if(!depthMaterial){
  const atlas=new T.TextureLoader().load(depthSheet)
  atlas.colorSpace=T.SRGBColorSpace
  depthMaterial=new T.MeshBasicMaterial({map:atlas,transparent:true,alphaTest:.12})
 }
 const plane=new T.PlaneGeometry(5.1,5.1),uv=plane.attributes.uv
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,(slot%4+uv.getX(i))/4,(1-Math.floor(slot/4)+uv.getY(i))/2)
 }
 const portrait=new T.Mesh(plane,depthMaterial)
 portrait.position.set(0,4.24,.7)
 model.add(portrait)
 return model
}
