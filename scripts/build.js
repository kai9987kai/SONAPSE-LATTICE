import fs from 'node:fs'
import {demos,openDemo} from '../src/lab.js'
fs.mkdirSync('dist',{recursive:true})
for(const path of ['src','index.html','ui.js','style.css','server.js','package.json','cli.js','experiments'])fs.cpSync(path,'dist/'+path,{recursive:true})
fs.mkdirSync('examples',{recursive:true})
for(const name of Object.keys(demos)){
  const m=openDemo(name);m.branch().step()
  fs.writeFileSync('examples/'+name.toLowerCase().replaceAll(' ','-')+'.slat',JSON.stringify(m.snapshot(),null,2)+'\n')
}
fs.cpSync('examples','dist/examples',{recursive:true})
console.log('Built workbench, headless runtime and '+Object.keys(demos).length+' validated projects')
