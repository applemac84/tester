const assert=require('node:assert/strict')
const {catalog}=require('./catalog.cjs')
const {parts,starters}=catalog
const {items}=window.HOUSE
const code=require('esbuild').buildSync({entryPoints:['shop.js'],bundle:true,write:false,format:'cjs',define:{HOUSE_CATALOG:JSON.stringify(catalog)}}).outputFiles[0].text
const mod={exports:{}}
new Function('module',code)(mod)
const {buy,frame,byId}=mod.exports
const fresh=()=>({balance:25000,owned:[],equipped:{}})
assert.deepEqual(parts.filter(p=>p.cat==='build'),items.filter(p=>p.cat==='build'))
for(const it of parts){
 const s=fresh()
 if(it.hidden){
  assert.equal(buy(s,it.id),false)
  continue
 }
 if(it.needs){
  assert.equal(buy(s,it.id),false)
  assert.deepEqual(s,fresh())
  s.owned.push(it.needs)
 }
 s.balance=it.cost-1
 const before=structuredClone(s)
 assert.equal(buy(s,it.id),false)
 assert.deepEqual(s,before)
 s.balance++
 assert.equal(buy(s,it.id),true)
 assert.equal(s.balance,0)
 assert.ok(s.owned.includes(it.id))
 if(starters[it.id])assert.equal(s.equipped[it.id],starters[it.id])
 if(starters[it.cat])assert.equal(s.equipped[it.cat],it.id)
 s.balance=1000
 assert.equal(buy(s,it.id),false)
 assert.equal(s.balance,1000)
}
let s=fresh()
for(const it of parts.filter(it=>!it.hidden))assert.ok(buy(s,it.id),it.id)
assert.equal(frame(s),6)
assert.equal(s.owned.length,parts.length)
assert.equal(s.balance,25000-s.owned.reduce((sum,id)=>sum+byId[id].cost,0))
console.log('PASS',parts.length,'items including every live build part. Total cost',25000-s.balance)
