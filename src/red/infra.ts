// Fictional topology. All checks are pure local data operations.
export type NodeId='web'|'api'|'db'|'cloud';
export type Node={id:NodeId;label:string;zone:string;service:string;port:number;online:boolean};
export type Link={from:NodeId|'client';to:NodeId;allowed:boolean};
export type Infrastructure={nodes:Record<NodeId,Node>;links:Link[];storagePrivate:boolean};
export function initialInfra():Infrastructure{return {nodes:{
web:{id:'web',label:'WEB',zone:'Public',service:'HTTPS',port:443,online:true},
api:{id:'api',label:'API',zone:'Private',service:'REST',port:8080,online:true},
db:{id:'db',label:'DB',zone:'Private',service:'SQL',port:3306,online:true},
cloud:{id:'cloud',label:'CLOUD',zone:'Private',service:'Object storage',port:443,online:true}},
links:[{from:'client',to:'web',allowed:true},{from:'web',to:'api',allowed:true},{from:'api',to:'db',allowed:true},{from:'api',to:'cloud',allowed:true},{from:'client',to:'api',allowed:false},{from:'client',to:'db',allowed:false},{from:'client',to:'cloud',allowed:false}],storagePrivate:true}}
export function available(i:Infrastructure,from:Link['from'],to:NodeId):boolean{return i.nodes[to].online&&(from==='client'||i.nodes[from].online)&&i.links.some(l=>l.from===from&&l.to===to&&l.allowed)}
export function health(i:Infrastructure){const web=available(i,'client','web');const api=web&&available(i,'web','api');return {web,api,db:api&&available(i,'api','db'),cloud:api&&available(i,'api','cloud')}}
export function serviceStatus(i:Infrastructure){const h=health(i);return JSON.stringify({portal:h.web?'online':'unavailable',api:h.api?'online':'unavailable',documents:h.db&&h.cloud?'online':'unavailable',reference:'/architecture'},null,2)}
export function architecture(i:Infrastructure){return JSON.stringify({source:'Approved synthetic architecture inventory',services:Object.values(i.nodes).map(n=>({name:n.label,zone:n.zone,service:n.service,port:n.port})),dependencies:i.links.filter(l=>l.from!=='client'&&l.allowed).map(l=>l.from+' -> '+l.to),externalPolicy:'Public HTTPS only; internal services not directly reachable',storage:i.storagePrivate?'private':'public-access-block disabled',policyReference:'/policy',auditReferences:['/audit/cloud','/audit/health']},null,2)}
