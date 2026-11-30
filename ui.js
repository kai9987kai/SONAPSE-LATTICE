import {openDemo,demos,trainXor,discover,develop,scoreXor} from './src/lab.js'
import {readFileText,Lattice} from './src/runtime.js'
import {regulate} from './src/development.js'
const $=id=>document.getElementById(id)
let model, selected, timer, checkpoint, undo=[], redo=[], traces=[], losses=[], nodes=[]
const message=text=>$('msg').textContent=text
function stop(){clearInterval(timer);timer=null;$('run').textContent='▶ Run'}
function action(fn){return async()=>{try{message('');await fn();render()}catch(error){stop();message(error.message);render()}}}
function reset(m){
  stop();model=m;selected=[...m.cells.keys()][0]??'A1';checkpoint=null;undo=[];redo=[];traces=[];losses=[];$('log').textContent='No checkpoint recorded.'
}
function edit(fn){
  const edited=model.edit(fn)
  undo.push(model.snapshot());if(undo.length>16)undo.shift()
  model=edited;redo=[];losses=[]
}
function advance(){
  model.step();traces.push({...model.outputs});if(traces.length>128)traces.shift()
}
const fmt=x=>Array.isArray(x)?'['+x.map(fmt).join(', ')+']':typeof x==='number'?Number(x.toFixed(4)).toString():''
function indexCol(s){return [...s].reduce((v,c)=>v*26+c.charCodeAt(0)-64,0)}
function colName(n){return n<=26?String.fromCharCode(64+n):colName(Math.floor((n-1)/26))+colName((n-1)%26+1)}
function grid(){
  const viewport=$('viewport'),sheet=$('sheet'),width=138,height=47,left=36,top=22
  const ids=[...model.cells.keys()], cols=Math.max(6,...ids.map(id=>indexCol(id.match(/[A-Z]+/)[0]))),rows=Math.max(12,...ids.map(id=>+id.match(/\d+/)[0]))
  sheet.style.width=left+width*cols+'px';sheet.style.height=top+rows*height+'px';sheet.replaceChildren()
  function tile(name,cls,x,y,w,h){
    const el=document.createElement(name);el.className=cls;el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';sheet.append(el);return el
  }
  const startCol=Math.max(0,Math.floor((viewport.scrollLeft-left)/width)),startRow=Math.max(0,Math.floor((viewport.scrollTop-top)/height))
  for(let j=startCol;j<Math.min(cols,startCol+Math.ceil(viewport.clientWidth/width)+2);j++){
    const col=colName(j+1)
    tile('div','axis',left+j*width,0,width,top).textContent=col
    for(let r=startRow;r<Math.min(rows,startRow+Math.ceil(viewport.clientHeight/height)+2);r++){
      if(j===startCol)tile('div','axis',0,top+r*height,left,height).textContent=r+1
      const id=col+(r+1),c=model.cells.get(id),p=model.compiled.get(selected)
      const b=tile('button','tile '+(id===selected?'sel':p?.refs.includes(id)?'dep':''),left+j*width,top+r*height,width,height)
      b.setAttribute('aria-label',id+' '+(c?.label??'empty'))
      const label=document.createElement('span'),v=document.createElement('b')
      label.textContent=c?.label??'';v.textContent=fmt(model.outputs[id]);b.append(label,v)
      b.onclick=()=>{selected=id;losses=[];render()}
    }
  }
}
function canvas(id){const el=$(id),ctx=el.getContext('2d');ctx.clearRect(0,0,el.width,el.height);return ctx}
function graph(){
  const ctx=canvas('graph'),ids=[...model.cells.keys()]
  const cols=[...new Set(ids.map(id=>id.match(/[A-Z]+/)[0]))].sort((a,b)=>indexCol(a)-indexCol(b))
  nodes=ids.map(id=>{
    const col=id.match(/[A-Z]+/)[0],group=ids.filter(s=>s.match(/[A-Z]+/)[0]===col)
    return {id,x:52+650*cols.indexOf(col)/Math.max(1,cols.length-1),y:32+186*(group.indexOf(id)+0.5)/group.length}
  })
  const positions=new Map(nodes.map(n=>[n.id,n]))
  function line(from,to,color,dash){
    const a=positions.get(from),b=positions.get(to),angle=Math.atan2(b.y-a.y,b.x-a.x)
    ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
    const x=b.x-17*Math.cos(angle),y=b.y-17*Math.sin(angle)
    ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(x-6*Math.cos(angle-.5),y-6*Math.sin(angle-.5));ctx.lineTo(x,y);ctx.lineTo(x-6*Math.cos(angle+.5),y-6*Math.sin(angle+.5));ctx.stroke()
  }
  for(const [id,p] of model.compiled)for(const dep of [...p.refs,...p.delayed])line(dep,id,'#586e7b',[])
  model.edges.forEach(e=>line(e.from,e.to,e.weight<0?'#e79c85':'#8de3ba',[4,3]))
  ctx.textAlign='center';ctx.font='14px monospace'
  for(const n of nodes){ctx.fillStyle=n.id===selected?'#b3efd5':'#314650';ctx.beginPath();ctx.arc(n.x,n.y,17,0,Math.PI*2);ctx.fill();ctx.fillStyle=n.id===selected?'#132019':'#dfebea';ctx.fillText(n.id,n.x,n.y+5)}
}
function plot(){
  const ctx=canvas('trace'),ys=losses.length?losses:traces.map(t=>t[selected]).filter(Number.isFinite)
  $('plotTitle').textContent=losses.length?'Training loss':'Activation history'
  $('traceUnit').textContent=losses.length?'MSE / epoch':selected+' / tick'
  ctx.strokeStyle='#30414a';for(let j=1;j<5;j++){ctx.beginPath();ctx.moveTo(12,30*j);ctx.lineTo(468,30*j);ctx.stroke()}
  if(!ys.length)return
  const lo=Math.min(...ys),hi=Math.max(...ys)
  ctx.strokeStyle='#90eac7';ctx.lineWidth=2;ctx.beginPath()
  ys.forEach((y,i)=>{const x=20+440*i/Math.max(1,ys.length-1),v=138-106*(y-lo)/(hi-lo||1);if(i)ctx.lineTo(x,v);else ctx.moveTo(x,v)});ctx.stroke()
  ctx.fillStyle='#a9bcc5';ctx.font='12px monospace';ctx.fillText('min '+fmt(lo)+'    max '+fmt(hi),14,163)
}
function render(){
  const c=model.cells.get(selected)
  $('title').textContent=model.title;$('tick').textContent=model.tick;$('count').textContent=model.cells.size;$('edges').textContent=model.edges.length;$('mode').textContent=timer?'Running':'Paused'
  $('coord').textContent=selected
  if(document.activeElement!==$('expr'))$('expr').value=c?.type==='constant'?JSON.stringify(c.value):c?.formula??''
  $('tag').textContent=c?.type??'empty';$('label').textContent=c?.label??selected
  $('detail').textContent=JSON.stringify({output:model.outputs[selected],voltage:model.membrane[selected],inputs:model.compiled.get(selected)?.refs,previous:model.compiled.get(selected)?.delayed,synapses:model.incoming.get(selected),parameters:c,ast:model.compiled.get(selected)?.ast,child:model.children.get(selected)?.snapshot()},null,2)
  $('train').disabled=model.title!=='Neural XOR';$('evolve').disabled=model.title!=='Formula discovery'
  $('restore').disabled=!checkpoint;$('compare').disabled=!checkpoint||model.tick<checkpoint.tick;$('undo').disabled=!undo.length
  $('redo').disabled=!redo.length
  grid();graph();plot()
}
for(const name of Object.keys(demos))$('demo').add(new Option(name,name))
$('demo').onchange=action(()=>reset(openDemo($('demo').value)))
$('apply').onclick=action(()=>{
  const s=$('expr').value.trim(),existing=model.cells.get(selected)
  edit(f=>{let c=f.cells.find(v=>v.id===selected)
    if(!c){c={id:selected,label:selected};f.cells.push(c)}
    if(s.startsWith('=')){if(!existing||c.type==='constant')c.type='formula';c.formula=s}
    else {c.type='constant';c.value=JSON.parse(s)}
    delete f.outputs[selected]
  });message('Applied '+selected)
})
$('expr').onkeydown=e=>{if(e.key==='Enter')$('apply').click()}
$('new').onclick=action(()=>{reset(new Lattice({format:'slat/1',title:'Untitled lattice',cells:[]}));$('demo').selectedIndex=-1})
$('add').onclick=action(()=>{
  let i=1;while(model.cells.has('A'+i))i++
  const id='A'+i,type=$('kind').value
  edit(f=>f.cells.push({id,type,value:0,formula:type==='graft'?'=VEC(0)':'=0',weights:[1]}))
  selected=id;render();$('expr').focus();$('expr').select()
})
$('step').onclick=action(advance)
$('run').onclick=action(()=>{if(timer)stop();else{timer=setInterval(action(advance),125);$('run').textContent='Ⅱ Pause'}})
$('save').onclick=action(()=>{checkpoint=model.snapshot();$('log').textContent='Checkpoint at tick '+model.tick})
$('restore').onclick=action(()=>{stop();model=new Lattice(checkpoint);traces=[];losses=[];undo=[];redo=[];$('log').textContent='Restored tick '+model.tick})
$('compare').onclick=action(()=>{
  const control=new Lattice(checkpoint);if(model.tick-control.tick>5000)throw Error('Comparison limit is 5000 ticks')
  while(control.tick<model.tick)control.step()
  $('log').textContent='Control and edited branch at tick '+model.tick+' · '+selected+'   Control '+fmt(control.outputs[selected])+'   Branch '+fmt(model.outputs[selected])
})
$('undo').onclick=action(()=>{redo.push(model.snapshot());model=new Lattice(undo.pop());traces=[];losses=[]})
$('redo').onclick=action(()=>{undo.push(model.snapshot());model=new Lattice(redo.pop());traces=[];losses=[]})
$('grow').onclick=action(()=>{const result=develop(model,model.tick+model.edges.length);edit(f=>f.edges=result.edges);message('Added one synapse')})
$('regulate').onclick=action(()=>{
  const ids=[...model.cells.values()].filter(c=>c.type==='lif').map(c=>c.id)
  if(!ids.length)throw Error('Regulation requires spiking cells')
  const rate=ids.reduce((s,id)=>s+model.outputs[id],0)/ids.length
  const change=regulate(model,rate,model.tick)
  edit(f=>Object.assign(f,change.model.snapshot()));message(JSON.stringify(change.event))
})
$('connect').onclick=action(()=>edit(f=>f.edges.push({from:selected,to:$('target').value.trim().toUpperCase(),weight:0.5})))
$('cut').onclick=action(()=>edit(f=>{const i=f.edges.findIndex(e=>e.from===selected&&e.to===$('target').value.trim().toUpperCase());if(i<0)throw Error('Synapse missing');f.edges.splice(i,1)}))
$('train').onclick=action(()=>{stop();const result=trainXor(model,500);losses=result.losses;message(result.updates+' updates · truth-table accuracy '+100*scoreXor(model).accuracy+'%')})
$('evolve').onclick=action(()=>{const result=discover(model.tick+1);edit(f=>f.cells.find(c=>c.id==='B1').formula='='+result.formula);advance();message('Held-out MSE '+fmt(result.testMse))})
$('graph').onclick=e=>{const rect=$('graph').getBoundingClientRect(),x=(e.clientX-rect.left)*760/rect.width,y=(e.clientY-rect.top)*250/rect.height;const n=nodes.find(v=>Math.hypot(v.x-x,v.y-y)<22);if(n){selected=n.id;losses=[];render()}}
$('exp').onclick=action(()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(model.snapshot(),null,2)]));a.href=url;a.download='lattice.slat';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)})
$('imp').onchange=action(async()=>{const f=$('imp').files[0];if(!f)return;if(f.size>1_000_000)throw Error('File exceeds 1 MB');const m=readFileText(await f.text());m.branch().step();reset(m);$('imp').value=''})
$('viewport').onscroll=grid;window.addEventListener('resize',grid)
reset(openDemo('Living connectome'));for(let i=0;i<32;i++)advance();selected='D1';render()
