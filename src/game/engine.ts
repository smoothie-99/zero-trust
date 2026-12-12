export type Asset = 'WEB' | 'DB' | 'DNS';
export type Phase = 'ready' | 'running' | 'paused' | 'won' | 'lost';
export type Incident = { id:number; asset:Asset; source:string; title:string; evidence:string; malicious:boolean; deadline:number };
export type Game = { phase:Phase; elapsed:number; next:number; interval:number; seed:number; serial:number; integrity:number; availability:number; score:number; event:Incident|null; stats:Record<'TP'|'TN'|'FP'|'FN',number>; logs:string[]; blocked:string[]; reason:string };
export const DURATION=120000;
export const INTERVAL=10000;
export function initial(seed=42,interval=INTERVAL):Game {return {phase:'ready',elapsed:0,next:0,interval,seed:seed>>>0,serial:0,integrity:100,availability:100,score:0,event:null,stats:{TP:0,TN:0,FP:0,FN:0},logs:[],blocked:[],reason:''}}
const scenarios=[
{asset:'WEB',source:'203.0.113.21',title:'포트 접근 급증',evidence:'승인 목록에 없는 외부 출발지. 가상 IDS에서 비인가 정찰 확인.',malicious:true},
{asset:'WEB',source:'192.0.2.10',title:'포트 접근 급증',evidence:'등록된 보안 점검 PC. 승인된 정기 점검 시간과 일치.',malicious:false},
{asset:'DB',source:'203.0.113.42',title:'SSH 인증 실패 반복',evidence:'외부 출발지, 승인 기록 없음. 가상 인증 공격 확인.',malicious:true},
{asset:'DB',source:'192.0.2.20',title:'대량 DB 접속',evidence:'등록된 백업 서버, 승인된 작업 일정과 일치.',malicious:false},
{asset:'DB',source:'198.51.100.30',title:'DB 접근 경보',evidence:'일반 사용자 구역에서 DB 직접 접근. 정책상 WEB 서버만 허용.',malicious:true},
{asset:'DNS',source:'192.0.2.30',title:'DNS 요청 급증',evidence:'승인된 내부 서비스의 정상적인 이름 조회.',malicious:false},
] as const;
export interface AttackPolicy { choose(state:Readonly<Game>):{index:number;seed:number} }
export const ruleAI:AttackPolicy={choose(s){const seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const pool=scenarios.map((v,i)=>({v,i})).filter(({v})=>!v.malicious||!s.blocked.includes(v.source));const weighted=pool.filter(({v})=>s.integrity<=40?v.malicious:v.malicious||s.availability<60);const choices=s.serial%2===0?pool:(weighted.length?weighted:pool);return {index:choices[seed%choices.length].i,seed}}};
function finish(s:Game):Game {return s.integrity===0||s.availability===0?{...s,phase:'lost',reason:s.integrity===0?'보안 무결성 소진':'서비스 가용성 소진',event:null}:s.elapsed>=DURATION?{...s,phase:'won',reason:'방어 임무 완료 · 출입문 해제',event:null}:s}
function resolve(s:Game,block:boolean,timeout=false):Game {if(!s.event)return s;const e=s.event;const key=e.malicious?(block?'TP':'FN'):(block?'FP':'TN');return {...s,event:null,stats:{...s.stats,[key]:s.stats[key]+1},score:s.score+(key==='TP'||key==='TN'?100:0),integrity:Math.max(0,s.integrity-(key==='FN'?25:0)),availability:Math.max(0,s.availability-(key==='FP'?25:0)),blocked:key==='TP'?[...s.blocked,e.source]:s.blocked,logs:[...s.logs, '#'+e.id+' '+key+' '+(timeout?'시간 초과 · 기본 허용':block?'차단':'허용')+' — '+e.evidence].slice(-60)}}
export function decide(s:Game,id:number,block:boolean):Game {return s.phase==='running'&&s.event?.id===id?finish(resolve(s,block)):s}
export function tick(s:Game,ms:number,policy:AttackPolicy=ruleAI):Game {if(s.phase!=='running')return s;let n={...s,elapsed:Math.min(DURATION,s.elapsed+Math.max(0,ms))};if(n.event&&n.elapsed>=n.event.deadline)n=resolve(n,false,true);n=finish(n);if(n.phase!=='running')return n;if(!n.event&&n.elapsed>=n.next){const choice=policy.choose(n);const v=scenarios[choice.index];if(!v)return n;const id=n.serial+1;n={...n,seed:choice.seed,serial:id,next:n.elapsed+n.interval,event:{...v,id,deadline:Math.min(DURATION,n.elapsed+n.interval)},logs:[...n.logs,'#'+id+' '+v.asset+' '+v.title].slice(-60)}}return n}
export function start(seed=42,interval=INTERVAL):Game{return tick({...initial(seed,interval),phase:'running'},0)}
