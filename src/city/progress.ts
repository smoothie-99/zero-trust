import {buildings,type TargetId} from './world';
const key='zero-city-completion-v1';
export function parseCompletion(raw:string|null):TargetId[]{try{const v:unknown=JSON.parse(raw??'[]');return Array.isArray(v)?[...new Set(v.filter((x:unknown):x is TargetId=>buildings.some(b=>b.id===x)))]:[]}catch{return []}}
export function loadDone():TargetId[]{try{return parseCompletion(localStorage.getItem(key))}catch{return []}}
export function award(done:TargetId[],id:TargetId):TargetId[]{return done.includes(id)?done:[...done,id]}
export function saveDone(done:TargetId[]){try{localStorage.setItem(key,JSON.stringify(done))}catch{}}
