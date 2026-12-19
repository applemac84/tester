const assert=require('node:assert/strict')
const {catalog}=require('./catalog.cjs')
const {parts,starters}=catalog
const {items}=window.HOUSE
const code=require('esbuild').buildSync({entryPoints:['shop.js'],bundle:true,write:false,format:'cjs',define:{HOUSE_CATALOG:JSON.stringify(catalog)}}).outputFiles[0].text
const mod={exports:{}}
new Function('module',code)(mod)
const {buy,frame,byId}=mod.exports
const fresh=()=>({balance:25000,owned:[],equipped:{}})
assert.deepEqual(parts,items)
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

// Verify full and partial save copies including every finish and starter.
const {copyHouse}=mod.exports
const partial=copyHouse({owned:['p_fox','theme0'],equipped:{}},{owned:['roof_dome','door_gate'],equipped:{roof:'roof_dome',door:'door_gate'}})
assert.deepEqual(new Set(partial.owned),new Set(['theme0','p_fox','walls','walls_wood','roof','roof_red','roof_dome','door','door_wood','door_gate']))
assert.deepEqual(partial.equipped,{walls:'walls_wood',roof:'roof_dome',door:'door_gate'})
assert.equal(new Set(items.map(i=>i.id)).size,items.length)
const demo={...fresh(),owned:['theme0','pet0','walls','walls_wood'],equipped:{walls:'walls_wood'}}
for(const it of items){
 const source={owned:[it.id],equipped:starters[it.cat]?{[it.cat]:it.id}:{},log:['private'],bank:83}
 const initial=JSON.stringify(source)
 const copied=copyHouse(demo,source)
 assert.ok(copied.owned.includes(it.id))
 if(it.needs)assert.ok(copied.owned.includes(it.needs))
 if(starters[it.cat])assert.equal(copied.equipped[it.cat],it.id)
 assert.equal(JSON.stringify(source),initial)
 assert.equal(copied.log,undefined)
 assert.equal(copied.bank,undefined)
}
const copied=copyHouse(demo,s)
assert.equal(copied.count,items.length)
assert.equal(copied.owned.length,items.length+2)
assert.deepEqual(copied.equipped,s.equipped)
assert.equal(copyHouse(copied,s).added,0)
assert.deepEqual(demo.owned,['theme0','pet0','walls','walls_wood'])
for(const bad of [null,{},'broken',{owned:[2]},{owned:['walls','unknown']},{owned:['constructor']},{owned:['__proto__']}])assert.throws(()=>copyHouse(demo,bad))
const models={exports:{}}
new Function('module',require('esbuild').buildSync({entryPoints:['models.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(models)
const {sculpt,collectible}=models.exports
for(const it of parts.filter(collectible)){
 let count=0
 sculpt(it.id,(...a)=>{
  assert.ok(a.every(Number.isFinite)&&a.slice(3,6).every(n=>n>0),it.id)
  count++
 },(...a)=>{assert.ok(a.flat().every(Number.isFinite));count++})
 assert.ok(count>0,it.id)
}
console.log('PASS copy, starter recovery, unknown IDs and',parts.filter(collectible).length,'collectible models')
