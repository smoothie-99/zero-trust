import {score,type Lab} from './engine';
type Records={best:number;plays:number;wins:number};
const key='zero-trust-red-v1';
const defaults=():Records=>({best:0,plays:0,wins:0});
export function parseRecords(raw:string|null):Records{try{const x=JSON.parse(raw??'null');if(!x||![x.best,x.plays,x.wins].every(v=>Number.isSafeInteger(v)&&v>=0)||x.wins>x.plays)return defaults();return {best:x.best,plays:x.plays,wins:x.wins}}catch{return defaults()}}
export function readRecords():Records{try{return parseRecords(localStorage.getItem(key))}catch{return defaults()}}
export function writeRecord(s:Lab):Records{const r=readRecords();if(s.phase!=='won'&&s.phase!=='lost')return r;const next={best:Math.max(r.best,score(s)),plays:r.plays+1,wins:r.wins+(s.phase==='won'?1:0)};try{localStorage.setItem(key,JSON.stringify(next))}catch{}return next}
