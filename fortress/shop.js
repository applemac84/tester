export const {parts,starters}=HOUSE_CATALOG
export const byId=Object.fromEntries(parts.map(p=>[p.id,p]))
export const own=(state,id)=>state.owned.includes(id)
export const locked=(state,it)=>it.needs && !own(state,it.needs)
export const isLook=it=>Object.hasOwn(starters,it.cat)
export function buy(state,id){
 const it=byId[id]
 if(!it||locked(state,it)||own(state,id)||state.balance<it.cost||it.hidden)return false
 state.balance-=it.cost
 state.owned.push(id)
 if(starters[id]){
  state.owned.push(starters[id])
  state.equipped[id]=starters[id]
 }
 if(isLook(it))state.equipped[it.cat]=id
 return true
}
export function frame(state){
 const has=id=>own(state,id)
 if(has('moat'))return 6
 if(has('p_dragon')||has('f_coaster')||has('floor3')||has('tower'))return 5
 if(has('floor2')||has('garage')||has('s_rocket')||has('r_racecar'))return 4
 return has('walls')?2:1
}

// Copy only catalogue IDs. Ignore reading logs, settings, bank and loot.
export function copyHouse(demo,source){
 if(!Array.isArray(source?.owned)||!source.owned.every(id=>typeof id==='string'))throw Error('No house purchases found in this backup.')
 const ids=new Set(source.owned),looks=source.equipped||{}
 for(const slot of Object.keys(starters)){
  const id=looks[slot]
  if(typeof id==='string'&&id)ids.add(id)
 }
 const missing=[...ids].filter(id=>!Object.hasOwn(byId,id))
 if(missing.length)throw Error(missing.length+' unknown house items. Nothing copied. First unknown item is '+missing[0].slice(0,40))
 const equipped={...demo.equipped},owned=new Set(demo.owned)
 for(const id of ids){
  owned.add(id)
  for(let need=byId[id].needs;need;need=byId[need].needs)owned.add(need)
 }
 for(const [slot,starter] of Object.entries(starters)){
  if(!owned.has(slot))continue
  owned.add(starter)
  if(byId[looks[slot]]?.cat===slot)equipped[slot]=looks[slot]
  else if(!equipped[slot])equipped[slot]=starter
 }
 return {count:ids.size,added:owned.size-demo.owned.length,owned:[...owned],equipped}
}
