import fs from 'node:fs'
import {Lattice} from '../src/runtime.js'
import {openDemo,random} from '../src/lab.js'
import {regulate} from '../src/development.js'
// Controls receive the identical stimuli, carrier simulation and two decoder parameters.
function reconstruction(seed,variant){
  const rng=random(seed),m=openDemo('Graft laboratory')
  const decoder=new Lattice({format:'slat/1',cells:[
    {id:'A1',type:'constant',value:[0,0]},{id:'B1',type:'graft',formula:'=A1',weights:[0,0]}]})
  const weights=decoder.cells.get('B1').weights
  let testError=0,spikes=0
  for(let i=0;i<320;i++){
    const x=rng(),y=rng(),target=.4*x+.9*y
    m.cells.get('A1').value=[x,y]
    // Reset between independent observations to prevent cross-split temporal carryover.
    m.membrane.C1=0;m.outputs.D1=0
    let count=0
    for(let k=0;k<16;k++)count+=m.step().C1
    spikes+=count
    const features=variant==='linear'?[x,y]:variant==='pulse'?[count/16,1]:[x,count/16]
    decoder.cells.get('A1').value=features
    const error=target-decoder.step().B1
    if(i<256)for(let j=0;j<2;j++)weights[j]+=.12*error*features[j]
    else testError+=error*error
  }
  return {testMse:testError/64,spikes,updates:256,carrierTicks:5120,decoderWeights:weights}
}
function navigation(seed,planning){
  const m=openDemo(planning?'Computational imagination':'Heterogeneous agent')
  m.cells.get('A1').value=seed%2===0?-seed:seed
  let reward=0,arrival=null
  for(let i=0;i<16;i++){const o=m.step();reward+=o.D2;if(o.B1===o.A1&&arrival===null)arrival=i+1}
  return {reward,arrival,ticks:16}
}
function growth(seed,adaptive){
  let m=openDemo('Developmental network')
  m.cells.get('A1').value=.9+seed*.1
  const events=[];let window=0,spikes=0
  for(let i=1;i<=128;i++){
    const ids=[...m.cells.values()].filter(c=>c.type==='lif').map(c=>c.id),out=m.step()
    const count=ids.reduce((s,id)=>s+out[id],0)
    window+=count/ids.length;spikes+=count
    if(i%16===0){
      if(adaptive){const result=regulate(m,window/16,seed+i,{low:.3,high:.65,maxNeurons:8});m=result.model;events.push({tick:i,...result.event})}
      window=0
    }
  }
  return {events,spikes,cells:m.cells.size,edges:m.edges.length}
}
const results=[]
for(const seed of [1,2,3,4,5]){
  for(const variant of ['linear','pulse','hybrid','reactive','planning','fixed','development']){
    const start=performance.now()
    try{
      const metrics=['linear','pulse','hybrid'].includes(variant)?reconstruction(seed,variant):['planning','reactive'].includes(variant)?navigation(seed,variant==='planning'):growth(seed,variant==='development')
      results.push({seed,variant,status:'completed',metrics,ms:performance.now()-start})
    }catch(e){results.push({seed,variant,status:'failed',error:e.message})}
  }
}
fs.mkdirSync('research',{recursive:true})
const path='research/mechanisms-'+Date.now()+'.json'
fs.writeFileSync(path,JSON.stringify(results,null,2));console.log(path)
if(results.some(r=>r.status==='failed'))process.exitCode=1
