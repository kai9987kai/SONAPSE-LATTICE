import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const port=Number(process.env.LATTICE_PORT??8786)
const allowed=new Map([['/','index.html'],...['index.html','style.css','ui.js','src/formula.js','src/runtime.js','src/lab.js','src/scenarios.js','src/development.js'].map(p=>['/'+p,p])])
http.createServer(async(req,res)=>{
  const path=allowed.get(req.url.split('?')[0])
  if(!path){res.writeHead(404).end();return}
  try{
    const data=await readFile(fileURLToPath(new URL(path,import.meta.url)))
    res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html','x-content-type-options':'nosniff','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'"}).end(data)
  }catch{res.writeHead(500).end()}
}).listen(port,'127.0.0.1',()=>console.log('Workbench http://127.0.0.1:'+port))
