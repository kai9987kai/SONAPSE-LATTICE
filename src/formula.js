// Bounded scalar/vector language. All names resolve through explicit maps.
export const address = /^[A-Z]{1,2}[1-9][0-9]{0,2}$/
export function finite(x) {
  if (typeof x !== 'number' || !Number.isFinite(x)) throw Error('Expected a finite scalar')
  return x
}
export function value(x) {
  if (!Array.isArray(x)) return finite(x)
  if (!x.length || x.length > 128) throw Error('Vector length must be 1–128')
  if(Array.isArray(x[0])){
    const width=x[0].length
    if(x.length>8||width<1||width>8||!x.every(row=>Array.isArray(row)&&row.length===width))throw Error('Matrix must be rectangular, up to 8 × 8')
    return x.map(row=>row.map(finite))
  }
  return x.map(finite)
}
const functions = new Map(Object.entries({
  SQRT:[1,a=>Math.sqrt(finite(a))],
  MATMUL:[2,(a,b)=>{
    if(!Array.isArray(a?.[0])||!Array.isArray(b?.[0])||a[0].length!==b.length)throw Error('MATMUL shape mismatch')
    return a.map(row=>b[0].map((_,j)=>row.reduce((sum,x,k)=>sum+x*b[k][j],0)))
  }],
  ADD:[2,(a,b)=>finite(a)+finite(b)], MUL:[2,(a,b)=>finite(a)*finite(b)],
  SUB:[2,(a,b)=>finite(a)-finite(b)], DIV:[2,(a,b)=>finite(a)/finite(b)],
  NEG:[1,a=>-finite(a)], TANH:[1,a=>Math.tanh(finite(a))], SIN:[1,a=>Math.sin(finite(a))],
  RELU:[1,a=>Math.max(0,finite(a))], SIGMOID:[1,a=>1/(1+Math.exp(-finite(a)))],
  GT:[2,(a,b)=>Number(finite(a)>finite(b))], IF:[3,(c,a,b)=>finite(c)?a:b],
  VEC:[-1,(...xs)=>xs.map(finite)], DOT:[2,(a,b)=>{
    if (!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length) throw Error('DOT shape mismatch')
    return a.reduce((s,v,i)=>s+finite(v)*finite(b[i]),0)
  }], SOFTMAX:[1,a=>{
    if (!Array.isArray(a)) throw Error('SOFTMAX requires a vector')
    const maximum=Math.max(...a.map(finite))
    const exp=a.map(v=>Math.exp(v-maximum)), sum=exp.reduce((s,v)=>s+v,0)
    return exp.map(v=>v/sum)
  }], AT:[2,(a,i)=>{if(!Array.isArray(a)||!Number.isInteger(i)||i<0||i>=a.length)throw Error('Invalid component');return a[i]}]
}))
export function compile(source) {
  if(typeof source!=='string'||source.length>512) throw Error('Formula exceeds 512 characters')
  const input=source.trim().replace(/^=/,'').toUpperCase().trim()
  const tokens=input.match(/(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?|[A-Z][A-Z0-9_]*|[^\s]/g)||[]
  if(tokens.length>128) throw Error('Formula exceeds 128 tokens')
  let i=0
  const refs=[], delayed=[]
  function take(expected){if(tokens[i++]!==expected)throw Error('Expected '+expected)}
  function expression(priority=0){
    const token=tokens[i++]
    let node
    if(token==='-') node={op:'NEG',args:[expression(3)]}
    else if(token==='('){node=expression();take(')')}
    else if(token && /^[.0-9]/.test(token)) node={literal:finite(Number(token))}
    else if(token==='PREVIOUS'){take('(');const id=tokens[i++];if(!address.test(id))throw Error('Expected cell');take(')');delayed.push(id);node={previous:id}}
    else if(functions.has(token)){
      take('(');const args=[expression()]
      while(tokens[i]===','){i++;args.push(expression())}
      take(')');const [arity]=functions.get(token)
      if(arity!==-1&&args.length!==arity)throw Error('Wrong arity for '+token)
      node={op:token,args}
    }else if(typeof token==='string'&&address.test(token)){refs.push(token);node={ref:token}}
    else throw Error('Unknown token '+String(token))
    const ops=new Map([['+',[1,'ADD']],['-',[1,'SUB']],['*',[2,'MUL']],['/',[2,'DIV']]])
    while(ops.has(tokens[i])&&ops.get(tokens[i])[0]>priority){
      const [level,op]=ops.get(tokens[i++]);node={op,args:[node,expression(level)]}
    }
    return node
  }
  const ast=expression()
  if(i!==tokens.length)throw Error('Unexpected trailing token')
  return {ast,refs,delayed}
}
export function evaluate(node,current,previous){
  if('literal' in node)return node.literal
  if('ref' in node)return current[node.ref]
  if('previous' in node)return previous[node.previous]
  return value(functions.get(node.op)[1](...node.args.map(a=>evaluate(a,current,previous))))
}
