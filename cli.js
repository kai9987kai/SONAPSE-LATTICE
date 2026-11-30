#!/usr/bin/env node
import fs from 'node:fs'
import {fit} from './src/optimization.js'
import {createHash} from 'node:crypto'
import {Lattice,readFileText} from './src/runtime.js'
import {xor,living,discover,scoreXor,trainXor} from './src/lab.js'
const [command,path,arg,count]=process.argv.slice(2)
function load(file){
  if(fs.statSync(file).size>1e6)throw Error('File exceeds 1 MB')
  return readFileText(fs.readFileSync(file,'utf8'))
}
const hash=obj=>createHash('sha256').update(JSON.stringify(obj)).digest('hex')
function limit(n,max){if(!Number.isInteger(n)||n<1||n>max)throw Error('Invalid run budget');return n}
function benchmark(){
  const cfg=JSON.parse(fs.readFileSync(path,'utf8'))
  limit(cfg.epochs,2000);limit(cfg.ticks,100000);limit(cfg.candidates,1000);limit(cfg.seeds.length,32)
  const records=[]
  for(const seed of cfg.seeds){
    if(!Number.isSafeInteger(seed))throw Error('Invalid seed')
    for(const variant of ['untrained','sgd','random','evolution','plastic','fixed']){
      const started=new Date().toISOString(),start=performance.now()
      const row={seed,variant,started,status:'completed'}
      try{
        if(['sgd','untrained'].includes(variant)){
          const m=new Lattice(xor(seed))
          if(variant==='sgd')Object.assign(row,trainXor(m,cfg.epochs))
          row.metrics=scoreXor(m);row.stateHash=hash(m.snapshot())
        }else if(['random','evolution'].includes(variant))Object.assign(row,discover(seed,cfg.candidates,variant))
        else {
          const f=living();f.cells[0].value+=seed/50
          if(variant==='fixed')f.edges.forEach(e=>e.rate=0)
          const m=new Lattice(f);let spikes=0
          for(let i=0;i<cfg.ticks;i++){m.step();spikes+=m.outputs.C1+m.outputs.C2}
          row.metrics={spikes,readout:m.outputs.D1};row.stateHash=hash(m.snapshot())
        }
      }catch(e){row.status='failed';row.error=e.message}
      row.ms=performance.now()-start;row.ended=new Date().toISOString();records.push(row)
    }
  }
  const sources=Object.fromEntries(['cli.js','src/formula.js','src/runtime.js','src/lab.js','src/scenarios.js'].map(p=>[p,createHash('sha256').update(fs.readFileSync(new URL(p,import.meta.url))).digest('hex')]))
  const result={runtime:process.version,config:cfg,configHash:hash(cfg),sources,records}
  fs.mkdirSync('research',{recursive:true})
  const file='research/smoke-'+Date.now()+'.json'
  fs.writeFileSync(file,JSON.stringify(result,null,2))
  console.log(file);if(records.some(r=>r.status==='failed'))process.exitCode=1
}
try{
  if(command==='benchmark')benchmark()
  else if(command==='compare'){
    const a=load(path),b=load(arg);console.log(JSON.stringify({ticks:[a.tick,b.tick],identical:hash(a.snapshot())===hash(b.snapshot()),outputs:[a.outputs,b.outputs]}))
  }else{
    const m=load(path)
    if(command==='validate'){m.branch().step();console.log('Valid '+m.title)}
    else if(command==='inspect')console.log(JSON.stringify(m.snapshot(),null,2))
    else if(command==='run'&&arg==='--ticks'){for(let i=0,n=limit(+count,100000);i<n;i++)m.step();console.log(JSON.stringify(m.snapshot()))}
    else if(command==='fit')console.log(JSON.stringify(fit(m,JSON.parse(fs.readFileSync(arg,'utf8')))))
    else if(command==='train'){const result=trainXor(m,limit(+arg,10000));console.log(JSON.stringify({updates:result.updates,metrics:scoreXor(m),checkpoint:m.snapshot()}))}
    else throw Error('Commands: validate FILE | inspect FILE | run FILE --ticks N | train XOR_FILE EPOCHS | compare FILE FILE | benchmark CONFIG')
  }
}catch(e){console.error(e.message);process.exitCode=1}
