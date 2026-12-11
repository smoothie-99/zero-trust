import {tick,type Lab} from './engine';
export type ExitDecision='withdraw'|'complete'|'arrest';
export function resolveExit(s:Lab,elapsed:number):{state:Lab;decision:ExitDecision}{const state=tick(s,elapsed);return {state,decision:state.phase==='lost'?'arrest':state.phase==='won'?'complete':'withdraw'}}
