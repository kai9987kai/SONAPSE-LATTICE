export type CellId = string
export type Value = number | number[] | number[][]
type Base = {id: CellId; label?: string; period?: number}
export type Cell = Base & (
  {type:'constant';value:Value} |
  {type:'formula';formula:string} |
  {type:'neuron';formula:string;gain?:number;bias?:number} |
  {type:'lif';formula:string;tau?:number;threshold?:number;refractoryTicks?:number} |
  {type:'graft';formula:string;weights:number[]} |
  {type:'nested';formula:string;input:CellId;output:CellId;child:Snapshot} |
  {type:'event'}
)
export interface Synapse {from:CellId;to:CellId;weight:number;rate?:number}
export interface Event {at:number;to:CellId;payload:number}
export interface Snapshot {
  format:'slat/1';title?:string;tick?:number;cells:Cell[];edges?:Synapse[]
  outputs?:Record<CellId,Value>;membrane?:Record<CellId,number>
  refractory?:Record<CellId,number>;events?:Event[]
}
export class Lattice {
  constructor(file:Snapshot)
  title:string;tick:number;cells:Map<CellId,Cell>;edges:Synapse[]
  outputs:Record<CellId,Value>;children:Map<CellId,Lattice>
  step():Record<CellId,Value>
  edit(change:(draft:Snapshot)=>void):Lattice
  branch():Lattice
  snapshot():Snapshot
}
export function readFileText(text:string):Lattice
