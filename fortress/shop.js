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
