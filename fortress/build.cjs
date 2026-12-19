const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
const {catalog:{parts,starters}}=require('./catalog.cjs')
const font=fs.readFileSync('node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2').toString('base64')
const notices=['three','@fontsource/nunito'].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
const template=fs.readFileSync('shell.html','utf8')
for(const live of [false,true]){
 const define={HOUSE_CATALOG:JSON.stringify({parts,starters}),LIVE_HOUSE:String(live)}
 const script=esbuild.buildSync({entryPoints:['game.js'],define,bundle:true,minify:true,write:false,format:'iife',target:'safari16',legalComments:'inline'}).outputFiles[0].text
 const html=template.replace(/<!-- (live|demo) -->([\s\S]*?)<!-- end -->/g,(_,mode,content)=>(mode==='live')===live?content:'')
  .replace('FONTDATA',font).replace('BUNDLE',()=>script.replace(/<\/script/gi,'<\\/script')).replace('CREDITS',()=>notices)
 if(live&&/hq-demo|demo blocks|wordforge\.v1|Reset demo|Copy my house|\+500 demo/i.test(html))throw Error('Demo controls or direct save access in the live house')
 const dest='../docs/fortress/'+(live?'house':'index')+'.html'
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,html)
 console.log('Built',dest,html.length,parts.length,'shop items')
}
