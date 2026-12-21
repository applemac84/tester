import * as T from 'three'
// Reuse one atlas and one material for all three editions of each portrait.
const sheets={
 depths:['y','ue','unre','ful','tion','ture','ph','four'],
 neon:['ea2','silent','ou2','dismis','ment','sion','able','homo'],
 wilds:['open','orar','stack','presub','roots','ous','ough','five']
}
const portraits=new Map()
for(const [chapter,ids] of Object.entries(sheets)){
 const url='../adventure/'+chapter+'-bosses.webp'
 ids.forEach((id,slot)=>portraits.set(id,{url,slot}))
}
export const portraitFor=id=>portraits.get(id)
const materials=new Map()
export function displayCard(models,p,x,y,z,it,s){
 const entry=portraitFor(it.ref)
 const model=models.card(p,x,y,z,{...it,portrait:!!entry},s)
 if(!entry)return model
 const {slot,url}=entry
 if(!materials.has(url)){
  const atlas=new T.TextureLoader().load(url)
  atlas.colorSpace=T.SRGBColorSpace
  materials.set(url,new T.MeshBasicMaterial({map:atlas,transparent:true,alphaTest:.12}))
 }
 const plane=new T.PlaneGeometry(5.1,5.1),uv=plane.attributes.uv
 for(let i=0;i<uv.count;i++){
  uv.setXY(i,(slot%4+uv.getX(i))/4,(1-Math.floor(slot/4)+uv.getY(i))/2)
 }
 const portrait=new T.Mesh(plane,materials.get(url))
 portrait.position.set(0,4.24,.7)
 model.add(portrait)
 return model
}
