export type Records={best:number;plays:number;wins:number;muted:boolean};
export const KEY='zero-trust-v1';
export const defaults:Records={best:0,plays:0,wins:0,muted:false};
export function parse(raw:string|null):Records {try{const v=JSON.parse(raw??'null');if(!v||typeof v!=='object'||!['best','plays','wins'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||v.wins>v.plays||typeof v.muted!=='boolean')return {...defaults};return {best:v.best,plays:v.plays,wins:v.wins,muted:v.muted}}catch{return {...defaults}}}
export function load():Records {try{return parse(localStorage.getItem(KEY))}catch{return {...defaults}}}
export function save(v:Records){try{localStorage.setItem(KEY,JSON.stringify(v))}catch{/* unavailable storage must not stop game */}}
