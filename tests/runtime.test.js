import test from 'node:test'
import assert from 'node:assert/strict'
import {compile,evaluate} from '../src/formula.js'
import {Lattice,readFileText} from '../src/runtime.js'
import {openDemo,demos,xor,trainXor,scoreXor,discover,develop} from '../src/lab.js'
const calc=s=>evaluate(compile(s).ast,{A1:3},{A1:2})
test('operators, functions, component access and previous state',()=>{
  assert.equal(calc('=-A1*2+PREVIOUS(A1)/2'),-5)
  assert.equal(calc('DOT(VEC(2,3),VEC(4,5))'),23)
  assert.equal(calc('AT(SOFTMAX(VEC(1000,1000)),1)'),.5)
  assert.deepEqual(compile('=A1+PREVIOUS(A1)').delayed,['A1'])
})
test('invalid syntax, unsafe names, bounds and numerical faults',()=>{
  for(const s of ['1/0','SQRT(-1)','1E999','SOFTMAX(3)','AT(VEC(1),3)','DOT(VEC(1),VEC(1,2))','globalThis','constructor(1)','A1.x','ADD(2)','1 '.repeat(150),'('.repeat(600)])assert.throws(()=>calc(s))
})
test('dependency and import validation',()=>{
  const m=openDemo('Living connectome')
  for(const formula of ['D1','Z9','B1/0'])assert.throws(()=>m.edit(f=>f.cells.find(c=>c.id==='D1').formula=formula))
  assert.throws(()=>readFileText('['));assert.throws(()=>readFileText('x'.repeat(1000001)))
  assert.throws(()=>m.edit(f=>f.cells[0].value=Array(129).fill(1)))
  assert.throws(()=>m.edit(f=>f.edges.push(f.edges[0])))
})
test('failed tick leaves prior state, nested state and weights intact',()=>{
  const m=openDemo('Recursive cell').edit(f=>f.cells.push({id:'Z1',type:'formula',formula:'=1/(2-PREVIOUS(Z2))'},{id:'Z2',type:'formula',formula:'=PREVIOUS(Z2)+1'}))
  m.step();m.step();const before=m.snapshot();assert.throws(()=>m.step());assert.deepEqual(m.snapshot(),before)
})
test('exact passive membrane trajectory and spike reset',()=>{
  const m=new Lattice({format:'slat/1',cells:[{id:'A1',type:'lif',formula:'=2',tau:4,threshold:1.5}]})
  for(let t=1;t<=5;t++){m.step();assert.ok(Math.abs(m.membrane.A1-2*(1-Math.exp(-t/4)))<1e-12)}
  assert.equal(m.step().A1,1);assert.equal(m.membrane.A1,0)
})
test('Hebbian update and delayed transmission',()=>{
  const m=new Lattice({format:'slat/1',cells:[{id:'A1',type:'constant',value:1},{id:'B1',type:'neuron',formula:'=0'}],edges:[{from:'A1',to:'B1',weight:1,rate:.1}]})
  m.step();assert.equal(m.outputs.B1,Math.tanh(1));assert.equal(m.edges[0].weight,1+.1*Math.tanh(1))
})
test('SGD follows finite-difference descent on the first truth-table pass',()=>{
  const model=new Lattice(xor(1)),eps=1e-5
  for(const id of ['B1','C2','D3']){
    function loss(offset){const m=model.branch();m.cells.get(id).value+=offset;return 2*scoreXor(m).mse}
    const grad=(loss(eps)-loss(-eps))/(2*eps),m=model.branch(),before=m.cells.get(id).value
    trainXor(m,1,1e-7);assert.ok(Math.abs((before-m.cells.get(id).value)/1e-7-grad)<2e-6)
  }
})
test('training changes spreadsheet parameters and fits XOR seed 1',()=>{
  const m=new Lattice(xor(1));const b=m.snapshot();trainXor(m,500);assert.equal(scoreXor(m).accuracy,1);assert.notDeepEqual(m.snapshot().cells,b.cells)
})
test('branch mutation, graph indexes, and bounded nesting',()=>{
  const m=openDemo('Developmental network'),n=develop(m,1)
  assert.equal(m.edges.length,0);assert.equal(n.edges.length,1);assert.equal(n.incoming.get(n.edges[0].to).length,1)
  let child=openDemo('Recursive cell').snapshot()
  for(let i=0;i<4;i++){const f=openDemo('Recursive cell').snapshot();f.cells[1].child=child;child=f}
  assert.throws(()=>new Lattice(child))
})
test('graft projection and rate coding',()=>{
  const m=openDemo('Graft laboratory');let spikes=0;for(let i=0;i<40;i++)spikes+=m.step().C1
  assert.equal(m.outputs.B1,2.2);assert.ok(spikes>0&&spikes<40)
})
test('deterministic discovery and valid selected expressions',()=>{
  const a=discover(42);assert.deepEqual(a,discover(42));compile(a.formula);assert.ok(Number.isFinite(a.testMse))
})
test('independent attention and layer-normalization reference',()=>{
  const m=openDemo('Transformer transparency'),o=m.step(),t=[o.A1,o.A2]
  const norm=a=>{const u=(a[0]+a[1])/2,s=Math.sqrt(a.reduce((v,x)=>v+(x-u)**2,0)/2+1e-5);return a.map(x=>(x-u)/s)}
  t.forEach((q,i)=>{
    const exp=t.map(k=>Math.exp(k.reduce((s,x,j)=>s+x*q[j],0)/Math.sqrt(2))),sum=exp[0]+exp[1]
    const z=norm(q.map((x,j)=>x+t.reduce((s,k,n)=>s+exp[n]*k[j]/sum,0)))
    const h=Math.max(0,.7*z[0]+.1),out=norm([z[0]+.4*h,z[1]-.4*h])
    for(let j=0;j<2;j++){assert.ok(Math.abs(out[j]-o['J'+(i+1)][j])<1e-12);assert.ok(Math.abs(exp[j]/sum-o['C'+(i+1)][j])<1e-12)}
  })
})
for(const name of Object.keys(demos))test(name+' · 100 ticks and checkpoint continuation',()=>{
  const a=openDemo(name),b=openDemo(name)
  for(let i=0;i<50;i++){a.step();b.step()}
  const c=readFileText(JSON.stringify(b.snapshot()))
  for(let i=0;i<50;i++){a.step();c.step()}
  assert.deepEqual(a.snapshot(),c.snapshot())
})
