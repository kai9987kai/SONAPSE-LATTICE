import {evaluate,finite} from './formula.js'
// Reverse-mode tape for a single scalar formula and its direct scalar input ports.
export function gradient(ast,inputs){
  const tape=[]
  function visit(n){
    const parents=(n.args??[]).map(visit)
    const xs=parents.map(i=>tape[i].v)
    let v,partials=[]
    if('ref' in n)v=finite(inputs[n.ref])
    else if('literal' in n)v=n.literal
    else {
      if(!n.op)throw Error('Previous state is outside the gradient domain')
      v=finite(evaluate({op:n.op,args:xs.map(literal=>({literal}))},{},{}))
      switch(n.op){
        case 'ADD':partials=[1,1];break
        case 'SUB':partials=[1,-1];break
        case 'MUL':partials=[xs[1],xs[0]];break
        case 'DIV':partials=[1/xs[1],-xs[0]/(xs[1]*xs[1])];break
        case 'NEG':partials=[-1];break
        case 'TANH':partials=[1-v*v];break
        case 'SIGMOID':partials=[v*(1-v)];break
        case 'RELU':partials=[Number(xs[0]>0)];break
        case 'SIN':partials=[Math.cos(xs[0])];break
        default:throw Error('No derivative for '+n.op)
      }
    }
    return tape.push({v,parents,partials,ref:n.ref,adjoint:0})-1
  }
  const root=visit(ast);tape[root].adjoint=1
  const derivatives={}
  for(let i=root;i>=0;i--){
    const n=tape[i]
    if(n.ref)derivatives[n.ref]=finite((derivatives[n.ref]??0)+n.adjoint)
    n.parents.forEach((parent,j)=>tape[parent].adjoint=finite(tape[parent].adjoint+n.adjoint*n.partials[j]))
  }
  return {value:tape[root].v,derivatives}
}
export function fit(model,config){
  const {output,parameters,samples,epochs,optimizer='sgd',rate=.01}=config
  if(model.cells.get(output)?.type!=='formula'||!Array.isArray(parameters)||!parameters.length||new Set(parameters).size!==parameters.length)throw Error('Invalid scalar regression problem')
  const compiled=model.compiled.get(output),refs=new Set(compiled.refs)
  for(const id of refs)if(model.cells.get(id)?.type!=='constant'||typeof model.cells.get(id).value!=='number')throw Error('Expected direct scalar ports')
  if(parameters.some(id=>!refs.has(id)))throw Error('Unknown parameter')
  if(!Number.isInteger(epochs)||epochs<1||!Array.isArray(samples)||!samples.length||samples.length*epochs>100000||!['adam','momentum','sgd'].includes(optimizer)||finite(rate)<=0)throw Error('Invalid optimizer configuration')
  const copy=model.branch(),m={},v={},curve=[];let updates=0
  for(let epoch=0;epoch<epochs;epoch++){
    let loss=0
    for(const sample of samples){
      const inputs={}
      for(const id of refs)inputs[id]=parameters.includes(id)?copy.cells.get(id).value:finite(sample.inputs[id])
      const result=gradient(compiled.ast,inputs),error=finite(result.value-finite(sample.target));loss+=error*error;updates++
      for(const id of parameters){
        const g=2*error*result.derivatives[id];let step=g
        if(optimizer==='momentum'){m[id]=.9*(m[id]??0)+g;step=m[id]}
        if(optimizer==='adam'){
          m[id]=.9*(m[id]??0)+.1*g;v[id]=.999*(v[id]??0)+.001*g*g
          step=(m[id]/(1-.9**updates))/(Math.sqrt(v[id]/(1-.999**updates))+1e-8)
        }
        const c=copy.cells.get(id);c.value=finite(c.value-rate*step)
      }
    }
    curve.push(finite(loss/samples.length))
  }
  copy.step()
  return {checkpoint:copy.snapshot(),losses:curve,updates,optimizer}
}
