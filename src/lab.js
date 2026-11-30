import {Lattice} from './runtime.js'
import {transformer,agent} from './scenarios.js'
import {compile,evaluate} from './formula.js'
export function random(seed){
  let state=seed>>>0
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
}
const constant=(id,label,value)=>({id,type:'constant',label,value})
const cell=(id,type,label,formula,options={})=>({id,type,label,formula,...options})
const sheet=(title,cells,edges=[])=>({format:'slat/1',title,cells,edges})
export function living(){
  return sheet('Living connectome',[
    constant('A1','Tonic drive',1.8),constant('A2','Oscillator rate',0.18),
    cell('B1','formula','Phase','=PREVIOUS(B1)+A2'),cell('B2','formula','Oscillation','=SIN(B1)'),
    cell('C1','lif','Relay α','=A1+B2',{tau:4}),cell('C2','lif','Relay β','=A1-B2',{tau:6}),
    cell('D1','neuron','Readout','=B2*0.35'),cell('D2','formula','Firing trace','=PREVIOUS(D2)*0.92+(C1+C2)*0.08')
  ],[{from:'C1',to:'D1',weight:0.8,rate:0.002},{from:'C2',to:'D1',weight:-0.6,rate:0.002},{from:'D1',to:'C2',weight:0.4,rate:0}])
}
export function graft(){
  return sheet('Graft laboratory',[constant('A1','Dense input',[0.4,0.9]),cell('B1','graft','Linear encoder','=A1',{weights:[1,2]}),cell('C1','lif','Spike encoder','=B1'),cell('D1','formula','Rate decoder','=0.9*PREVIOUS(D1)+0.1*C1')])
}
export function nested(){
  return sheet('Recursive cell',[constant('A1','Stimulus',0.4),cell('B1','nested','Embedded filter','=A1',{input:'A1',output:'B1',child:sheet('Low-pass filter',[constant('A1','Input',0),cell('B1','formula','Memory','=0.8*PREVIOUS(B1)+0.2*A1')])})])
}
const patterns=[[0,0,-1],[0,1,1],[1,0,1],[1,1,-1]]
export function xor(seed=1){
  const rng=random(seed)
  const cells=[constant('A1','Input x',0),constant('A2','Input y',1)]
  for(let row=1;row<=3;row++){
    for(const col of ['B','C','D'])cells.push(constant(col+row,col==='D'?'Bias':'Weight',2*rng()-1))
    cells.push(cell('E'+row,'neuron',row===3?'XOR output':'Hidden '+row,row===3?'=E1*B3+E2*C3+D3':'=A1*B'+row+'+A2*C'+row+'+D'+row))
  }
  return sheet('Neural XOR',cells)
}
// Online backpropagation on the declared 2–2–1 tanh topology.
export function trainXor(model,epochs=100,lr=0.08){
  const reference=xor()
  for(const c of reference.cells){
    const actual=model.cells.get(c.id)
    if(actual?.type!==c.type||actual.formula!==c.formula||actual.type==='neuron'&&(actual.gain!==1||actual.bias!==0)||actual.type==='constant'&&typeof actual.value!=='number')throw Error('Training requires the reference XOR topology')
  }
  if(model.cells.size!==reference.cells.length||model.edges.length)throw Error('Unexpected XOR topology')
  if(!Number.isInteger(epochs)||epochs<1||epochs>10000)throw Error('Invalid epoch budget')
  const g=id=>model.cells.get(id)
  let updates=0
  const losses=[]
  for(let epoch=0;epoch<epochs;epoch++){
    let loss=0
    for(const [x,y,target] of patterns){
      g('A1').value=x;g('A2').value=y
      const {E1:h,E2:k,E3:p}=model.step(),delta=(target-p)*(1-p*p)
      const deltas=[delta*g('B3').value*(1-h*h),delta*g('C3').value*(1-k*k),delta]
      deltas.forEach((d,index)=>{
        const row=index+1
        g('B'+row).value+=lr*d*(row===3?h:x)
        g('C'+row).value+=lr*d*(row===3?k:y)
        g('D'+row).value+=lr*d
      })
      loss+=(target-p)**2;updates++
    }
    losses.push(loss/4)
  }
  model.step()
  return {losses,updates}
}
export function scoreXor(model){
  const copy=model.branch()
  const predictions=patterns.map(([x,y])=>{copy.cells.get('A1').value=x;copy.cells.get('A2').value=y;return copy.step().E3})
  return {predictions,accuracy:predictions.filter((p,i)=>(p>=0)===(patterns[i][2]>0)).length/4,mse:predictions.reduce((s,p,i)=>s+(p-patterns[i][2])**2,0)/4}
}
export function discover(seed,budget=64,variant='evolution'){
  const rng=random(seed), samples=n=>Array.from({length:n},()=>rng()*4-2)
  const train=samples(24),validation=samples(24),test=samples(48)
  function score(expr,data){
    const {ast}=compile(expr)
    return data.reduce((s,x)=>s+(evaluate(ast,{A1:x},{})-(x*x+x))**2,0)/data.length
  }
  let parent='A1',best=parent,fitness=score(parent,train),bestValidation=score(best,validation)
  const lineage=[]
  for(let i=0;i<budget;i++){
    const base=rng()<0.2?'A1':parent
    const op=['+','*','-'][Math.floor(rng()*3)],arg=['A1','1','2'][Math.floor(rng()*3)]
    const expr='('+base+op+arg+')'
    if(expr.length>80)continue
    const loss=score(expr,train)
    if(variant==='random'||loss<fitness){fitness=loss;parent=expr;lineage.push({generation:i,parent:base,expr,loss})}
    const valid=score(expr,validation)
    if(valid<bestValidation){bestValidation=valid;best=expr}
  }
  return {formula:best,testMse:score(best,test),lineage}
}
export function develop(model,seed){
  const rng=random(seed), candidates=[...model.cells.keys()].filter(id=>typeof model.outputs[id]==='number')
  const targets=[...model.cells.values()].filter(c=>['neuron','lif'].includes(c.type))
  const available=candidates.flatMap(from=>targets.filter(c=>!model.edges.some(e=>e.from===from&&e.to===c.id)).map(c=>({from,to:c.id})))
  if(!available.length)throw Error('No available synapse')
  const pair=available[Math.floor(rng()*available.length)]
  return model.edit(file=>file.edges.push({...pair,weight:0.25,rate:0.001}))
}
export const demos={'Living connectome':living,'Neural XOR':xor,'Graft laboratory':graft,'Recursive cell':nested,
  'Formula discovery':()=>sheet('Formula discovery',[constant('A1','Input',0.75),cell('B1','formula','Candidate','=A1')]),
  'Developmental network':()=>({...living(),title:'Developmental network',edges:[]}),
  'Neural time machine':()=>({...living(),title:'Neural time machine'})}
export const openDemo=name=>new Lattice(demos[name]())
Object.assign(demos,{'Heterogeneous agent':()=>agent(false),'Computational imagination':()=>agent(true),'Transformer transparency':transformer})
