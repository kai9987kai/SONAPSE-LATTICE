import {address,compile,evaluate,finite,value} from './formula.js'
const kinds=new Set(['constant','formula','neuron','lif','graft','nested','event'])
function check(ok,message){if(!ok)throw Error(message)}
function integer(x,low,high){return Number.isSafeInteger(x)&&x>=low&&x<=high}
export function readFileText(text){
  check(typeof text==='string'&&text.length<=1_000_000,'File exceeds 1 MB')
  return new Lattice(JSON.parse(text))
}
export class Lattice {
  constructor(file,depth=0,budget={cells:0,edges:0}){
    check(file?.format==='slat/1'&&depth<=3,'Unsupported format or nesting')
    this.title=String(file.title??'Untitled').slice(0,100)
    this.tick=file.tick??0
    check(integer(this.tick,0,Number.MAX_SAFE_INTEGER-1),'Invalid tick')
    check(Array.isArray(file.cells)&&file.cells.length<=256,'Cell budget')
    check((budget.cells+=file.cells.length)<=256,'Total cell budget')
    this.cells=new Map();this.compiled=new Map();this.children=new Map()
    this.outputs={};this.membrane={};this.refractory={};this.incoming=new Map();this.outgoing=new Map()
    const dependencies=new Map()
    for(const raw of file.cells){
      const {id,type}=raw
      check(typeof id==='string'&&address.test(id)&&!this.cells.has(id)&&kinds.has(type),'Invalid cell ID or type')
      const c={id,type,label:String(raw.label??id).slice(0,80)}
      if(raw.period!==undefined){check(integer(raw.period,1,1024)&&type!=='event','Invalid update period');c.period=raw.period}
      if(type==='constant')c.value=value(raw.value)
      else if(type!=='event'){
        c.formula=raw.formula??'=0'
        this.compiled.set(id,compile(c.formula))
      }
      if(type==='lif'){
        c.tau=finite(raw.tau??5);c.threshold=finite(raw.threshold??1)
        check(c.tau>=0.1&&c.threshold>0,'Invalid membrane parameters')
        this.membrane[id]=finite(file.membrane?.[id]??0)
        c.refractoryTicks=raw.refractoryTicks??0
        check(integer(c.refractoryTicks,0,1024),'Invalid refractory period')
        this.refractory[id]=file.refractory?.[id]??0
        check(integer(this.refractory[id],0,c.refractoryTicks),'Invalid refractory state')
      }
      if(type==='neuron'){c.gain=finite(raw.gain??1);c.bias=finite(raw.bias??0)}
      if(type==='graft'){c.weights=value(raw.weights);check(Array.isArray(c.weights)&&c.weights.every(Number.isFinite),'Expected graft weight vector')}
      if(type==='nested'){
        const child=new Lattice(raw.child,depth+1,budget)
        check(child.cells.get(raw.input)?.type==='constant'&&child.cells.has(raw.output),'Invalid child ports')
        this.children.set(id,child);c.input=raw.input;c.output=raw.output
      }
      this.cells.set(id,c);this.outputs[id]=value(file.outputs?.[id]??(type==='constant'?c.value:0))
      dependencies.set(id,this.compiled.get(id)?.refs??[])
      this.incoming.set(id,[]);this.outgoing.set(id,[])
    }
    for(const p of this.compiled.values())for(const id of [...p.refs,...p.delayed])check(this.cells.has(id),'Unknown reference '+id)
    const events=file.events??[]
    check(Array.isArray(events)&&events.length<=256,'Event queue budget')
    this.events=events.map(({at,to,payload})=>{
      check(integer(at,this.tick+1,Number.MAX_SAFE_INTEGER)&&this.cells.get(to)?.type==='event','Invalid event')
      return {at,to,payload:finite(payload)}
    })
    this.order=[]
    const seen=new Set(),active=new Set()
    const visit=id=>{
      check(!active.has(id),'Instantaneous cycle at '+id)
      if(seen.has(id))return
      active.add(id);dependencies.get(id).forEach(visit);active.delete(id);seen.add(id);this.order.push(id)
    }
    for(const id of this.cells.keys())visit(id)
    const edges=file.edges??[]
    check(Array.isArray(edges)&&(budget.edges+=edges.length)<=1024,'Total edge budget')
    const pairs=new Set()
    this.edges=edges.map(raw=>{
      const {from,to}=raw, key=from+'>'+to
      check(this.cells.has(from)&&['lif','neuron'].includes(this.cells.get(to)?.type)&&!pairs.has(key),'Invalid or duplicate synapse')
      pairs.add(key)
      const e={from,to,weight:finite(raw.weight),rate:finite(raw.rate??0)}
      check(Math.abs(e.weight)<=4&&Math.abs(e.rate)<=1,'Weight or plasticity range')
      this.incoming.get(to).push(e);this.outgoing.get(from).push(e);return e
    })
  }
  snapshot(){
    return structuredClone({format:'slat/1',title:this.title,tick:this.tick,cells:[...this.cells.values()].map(c=>this.children.has(c.id)?{...c,child:this.children.get(c.id).snapshot()}:c),edges:this.edges,outputs:this.outputs,membrane:this.membrane,refractory:this.refractory,events:this.events})
  }
  branch(){return new Lattice(this.snapshot())}
  step(){
    const prior=this.outputs,next={},membrane={...this.membrane},refractory={...this.refractory},children=new Map(this.children)
    const delivered={}
    const pending=this.events.filter(e=>{
      if(e.at!==this.tick+1)return true
      delivered[e.to]=finite((delivered[e.to]??0)+e.payload);return false
    })
    for(const id of this.order){
      const c=this.cells.get(id)
      if(c.period && this.tick%c.period){next[id]=prior[id];continue}
      let x=c.type==='constant'?c.value:c.type==='event'?(delivered[id]??0):evaluate(this.compiled.get(id).ast,next,prior)
      if(c.type==='lif'||c.type==='neuron'){
        x=finite(x)
        for(const edge of this.incoming.get(id))x+=edge.weight*finite(prior[edge.from])
        finite(x)
        if(c.type==='neuron')x=Math.tanh(finite(c.gain*x+c.bias))
        else if(refractory[id]>0){refractory[id]--;x=0}
        else {
          const voltage=finite(membrane[id]+(x-membrane[id])*(-Math.expm1(-1/c.tau)))
          x=Number(voltage>=c.threshold);membrane[id]=x?0:voltage
          if(x)refractory[id]=c.refractoryTicks
        }
      } else if(c.type==='graft'){
        check(Array.isArray(x)&&x.length===c.weights.length,'Graft shape mismatch')
        x=x.reduce((s,v,i)=>s+c.weights[i]*finite(v),0)
      } else if(c.type==='nested'){
        const child=this.children.get(id).branch()
        child.cells.get(c.input).value=value(x);child.step();x=child.outputs[c.output];children.set(id,child)
      }
      next[id]=value(x)
    }
    const weights=this.edges.map(e=>e.rate?Math.max(-4,Math.min(4,finite(e.weight+e.rate*finite(prior[e.from])*finite(next[e.to])))):e.weight)
    check(Number.isSafeInteger(this.tick+1),'Tick limit')
    this.edges.forEach((e,i)=>e.weight=weights[i])
    this.outputs=next;this.membrane=membrane;this.children=children;this.refractory=refractory;this.events=pending;this.tick++
    return next
  }
  edit(change){
    const file=this.snapshot();change(file)
    const result=new Lattice(file)
    result.branch().step() // Validate dynamic ports and numerical behaviour before accepting edits.
    return result
  }
}
