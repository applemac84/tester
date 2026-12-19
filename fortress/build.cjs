const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
const {catalog:{parts,starters}}=require('./catalog.cjs')
const script=esbuild.buildSync({entryPoints:['game.js'],define:{HOUSE_CATALOG:JSON.stringify({parts,starters})},bundle:true,minify:true,write:false,format:'iife',target:'safari16',legalComments:'inline'}).outputFiles[0].text
const font=fs.readFileSync('node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2').toString('base64')
const notices=['three','@fontsource/nunito'].map(n=>fs.readFileSync('node_modules/'+n+'/LICENSE','utf8')).join('\n')
const html=fs.readFileSync('shell.html','utf8').replace('FONTDATA',font).replace('BUNDLE',()=>script.replace(/<\/script/gi,'<\\/script')).replace('CREDITS',()=>notices)
const dest='../docs/fortress/index.html'
fs.mkdirSync(path.dirname(dest),{recursive:true})
fs.writeFileSync(dest,html)
console.log('Built',dest,html.length,parts.length,'shop items')
