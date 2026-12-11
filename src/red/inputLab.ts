import type {MissionId} from './missions';
export type Sample='normal'|'punctuation'|'markup';
export type Mode='unsafe'|'safe';
export type Experiment={sample:Sample;mode:Mode;input:string;interpretation:string;outcome:string;boundaryPreserved:boolean};
export const samples:Record<Sample,{label:string;value:string}>={normal:{label:'일반 입력',value:'Orbit report'},punctuation:{label:'구두점 포함 입력',value:"O'Reilly report"},markup:{label:'서식 문자 포함 입력',value:'<b>Training</b>'}};
export function experiment(mission:MissionId,sample:Sample,mode:Mode):Experiment|null{
 if(mission==='cloud'||mission==='linux')return null;
 const input=samples[sample].value;
 if(mission==='authorization'){
 const broken=mode==='unsafe'&&sample==='punctuation';
 return {sample,mode,input,interpretation:mode==='safe'?'Parameter binding: input treated only as data':'Illustrative concatenation model: input may affect query parsing',outcome:broken?'Simulated parser error; input boundary lost':'Synthetic search completed; no private records returned',boundaryPreserved:!broken}
 }
 const broken=mode==='unsafe'&&sample==='markup';
 return {sample,mode,input,interpretation:mode==='safe'?'Text output: input remains literal data':'Illustrative markup interpretation model',outcome:broken?'Simulated markup formatting changed; no code executed':'Literal text displayed',boundaryPreserved:!broken}
}
export function comparisonComplete(mission:MissionId,results:Experiment[]):boolean{
 if(mission==='cloud'||mission==='linux')return true;
 const sample=mission==='authorization'?'punctuation':'markup';
 return results.some(r=>r.sample===sample&&r.mode==='unsafe'&&!r.boundaryPreserved)&&results.some(r=>r.sample===sample&&r.mode==='safe'&&r.boundaryPreserved)
}
