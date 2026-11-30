import {develop} from './lab.js'
// One structural proposal per observation window. The caller retains rejected branches.
export function regulate(model,activity,seed,{low=.15,high=.65,maxNeurons=12}={}){
  if(!Number.isFinite(activity)||activity<0||activity>1)throw Error('Invalid activity fraction')
  if(activity>high && model.edges.length){
    const weakest=model.edges.reduce((a,b)=>Math.abs(a.weight)<=Math.abs(b.weight)?a:b)
    return {model:model.edit(f=>{f.edges=f.edges.filter(e=>e.from!==weakest.from||e.to!==weakest.to)}),event:{kind:'prune',from:weakest.from,to:weakest.to}}
  }
  if(activity>=low)return {model,event:{kind:'hold'}}
  const neurons=[...model.cells.values()].filter(c=>c.type==='lif')
  if(neurons.length && neurons.length<maxNeurons && model.cells.size<256){
    let row=1;while(model.cells.has('N'+row))row++
    const id='N'+row,source=neurons[seed%neurons.length].id
    return {model:model.edit(f=>{
      f.cells.push({id,type:'lif',label:'Relay '+row,formula:'=0.8',tau:3,threshold:1})
      f.edges.push({from:source,to:id,weight:1.1,rate:0.001})
    }),event:{kind:'neurogenesis',source,id}}
  }
  return {model:develop(model,seed),event:{kind:'growth'}}
}
