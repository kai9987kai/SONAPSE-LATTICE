import test from 'node:test'
import assert from 'node:assert/strict'
import {Lattice} from '../src/runtime.js'
import {compile,evaluate} from '../src/formula.js'
import {fit,gradient} from '../src/optimization.js'
import {regulate} from '../src/development.js'
import {openDemo} from '../src/lab.js'
test('event summation, checkpoint continuation and multi-rate hold',()=>{
  const m=new Lattice({format:'slat/1',cells:[{id:'A1',type:'event'},{id:'B1',type:'formula',period:2,formula:'=PREVIOUS(B1)+A1+1'}],events:[{to:'A1',at:1,payload:2},{to:'A1',at:1,payload:3},{to:'A1',at:3,payload:1}]})
  assert.deepEqual(m.step(),{A1:5,B1:6});const fork=m.branch()
  assert.deepEqual(m.step(),{A1:0,B1:6});assert.deepEqual(m.step(),{A1:1,B1:8})
  fork.step();fork.step();assert.deepEqual(fork.snapshot(),m.snapshot())
  assert.throws(()=>m.edit(f=>f.events=Array(257).fill({at:5,to:'A1',payload:1})))
})
test('refractory interval holds reset',()=>{
  const m=new Lattice({format:'slat/1',cells:[{id:'A1',type:'lif',formula:'=100',refractoryTicks:2}]})
  assert.deepEqual(Array.from({length:5},()=>m.step().A1),[1,0,0,1,0])
})
test('matrix product and invalid rank',()=>{
  const a=compile('MATMUL(A1,B1)').ast
  assert.deepEqual(evaluate(a,{A1:[[1,2],[3,4]],B1:[[2],[1]]},{}),[[4],[10]])
  assert.throws(()=>evaluate(a,{A1:[[1,2]],B1:[[2]]},{}))
})
test('formula reverse mode against central differences including repeated leaf',()=>{
  const ast=compile('TANH(A1*A1/B1)+SIN(B1)-SIGMOID(-A1)').ast,inputs={A1:.4,B1:.7}
  const {derivatives}=gradient(ast,inputs)
  for(const id of Object.keys(inputs)){
    const f=d=>evaluate(ast,{...inputs,[id]:inputs[id]+d},{})
    assert.ok(Math.abs((f(1e-5)-f(-1e-5))/2e-5-derivatives[id])<1e-8)
  }
})
for(const optimizer of ['sgd','momentum','adam'])test('affine regression using '+optimizer,()=>{
  const model=new Lattice({format:'slat/1',cells:[...['A1','B1','C1'].map(id=>({id,type:'constant',value:0})),{id:'D1',type:'formula',formula:'=A1*B1+C1'}]})
  const samples=[-1,0,1].map(x=>({inputs:{A1:x},target:2*x+1}))
  const r=fit(model,{optimizer,output:'D1',parameters:['B1','C1'],samples,epochs:300,rate:.03})
  assert.ok(r.losses.at(-1)<1e-7);assert.equal(model.cells.get('B1').value,0)
})
test('birth, pruning and independent controls',()=>{
  const m=openDemo('Living connectome'),born=regulate(m,.01,1)
  assert.equal(born.model.cells.size,m.cells.size+1)
  const pruned=regulate(born.model,.99,1);assert.equal(pruned.model.edges.length,m.edges.length)
})
