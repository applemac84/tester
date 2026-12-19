const path=require('path')
const repo='..'
global.window={}
require(path.resolve(repo,'docs/house.js'))
const {items,starters}=window.HOUSE
const extras=['in_bed','in_computer','in_books','p_dragon','f_coaster','r_racecar','s_rocket']
const parts=items.filter(i=>i.cat==='build'||extras.includes(i.id)||i.tex||['peak','plain'].includes(i.shape)&&i.color!=='rainbow')
module.exports={repo,catalog:{parts,starters}}
