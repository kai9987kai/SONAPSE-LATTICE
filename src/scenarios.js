// Two-token, single-head post-norm encoder. Identity Q,K,V and output projections.
export function transformer(){
  const cells=[]
  for(const [i,token] of [[1,[1,0.2]],[2,[0.3,0.9]]]){
    const add=(col,label,formula)=>cells.push({id:col+i,type:'formula',label,formula:'='+formula})
    cells.push({id:'A'+i,type:'constant',label:'Token '+i,value:token})
    add('B','Scaled scores','VEC(DOT(A'+i+',A1)/1.4142135623730951,DOT(A'+i+',A2)/1.4142135623730951)')
    add('C','Attention weights','SOFTMAX(B'+i+')')
    for(const [col,j] of [['D',0],['E',1]])add(col,'Attention + residual','AT(A'+i+','+j+')+AT(C'+i+',0)*AT(A1,'+j+')+AT(C'+i+',1)*AT(A2,'+j+')')
    // For two components, centered coordinates are d and -d; inverse sqrt via power-free norm cell.
    add('F','Centered coordinate','(D'+i+'-E'+i+')/2')
    add('G','Layer norm','F'+i+'/SQRT(F'+i+'*F'+i+'+0.00001)')
    add('H','FFN hidden','RELU(G'+i+'*0.7+0.1)')
    add('I','Residual difference','G'+i+'+0.4*H'+i)
    add('J','Encoder output','VEC(I'+i+'/SQRT(I'+i+'*I'+i+'+0.00001),-I'+i+'/SQRT(I'+i+'*I'+i+'+0.00001))')
  }
  return {format:'slat/1',title:'Transformer transparency',cells}
}
export function agent(planning){
  const cells=[]
  function expr(id,label,formula){cells.push({id,label,type:'formula',formula:'='+formula})}
  cells.push({id:'A1',type:'constant',label:'Goal position',value:4})
  expr('B1','Observed position','PREVIOUS(B1)+PREVIOUS(D1)')
  expr('B2','Observed displacement','B1-PREVIOUS(B1)')
  expr('B3','Learned step size','IF(GT(PREVIOUS(D1)*PREVIOUS(D1),0),0.5*PREVIOUS(B3)+0.5*B2*PREVIOUS(D1),PREVIOUS(B3))')
  expr('C1','Right candidate',planning?'B1+B3':'GT(A1,B1)')
  expr('C2','Left candidate',planning?'B1-B3':'GT(B1,A1)')
  expr('D1','Selected action',planning?'IF(GT((A1-B1)*(A1-B1),0),IF(GT((A1-C1)*(A1-C1),(A1-C2)*(A1-C2)),-1,1),0)':'C1-C2')
  expr('D2','Observed reward','-(A1-B1)*(A1-B1)')
  return {format:'slat/1',title:planning?'Computational imagination':'Heterogeneous agent',cells}
}
