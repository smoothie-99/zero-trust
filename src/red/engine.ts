import {initialInfra,health,serviceStatus,architecture,type Infrastructure} from './infra';
import {guest,demoEmployee,profile,documentResponse,type Session} from './portal';
export const domain='orbit.example.test';
export const address='192.0.2.40';
export const duration=300000;
export type Phase='ready'|'running'|'won'|'lost';
export type Finding='consistent'|'policy-conflict'|'outage';
export type Asset='domain'|'web'|'api'|'docs'|'db'|'cloud';
export type Page='/'|'/status'|'/policy'|'/restricted'|'/login'|'/api/profile'|'/api/documents'|'/architecture';
export type Response={method:'GET'|'POST';path:Page;status:number;headers:Record<string,string>;body:string};
export type Lab={infra:Infrastructure;session:Session;phase:Phase;elapsed:number;assets:Asset[];observations:string[];requests:Response[];risk:number;page:Page;proof:boolean;finding:Finding|null;log:string[];reason:string};
export const initial=():Lab=>({infra:initialInfra(),session:guest(),phase:'ready',elapsed:0,assets:['domain'],observations:[],requests:[],risk:0,page:'/',proof:false,finding:null,log:[],reason:''});
export const start=():Lab=>({...initial(),phase:'running',log:['승인된 가상 훈련 범위: '+domain]});
export function tick(s:Lab,elapsed:number):Lab{if(s.phase!=='running')return s;const t=Math.min(duration,Math.max(s.elapsed,elapsed));return t>=duration?{...s,elapsed:t,phase:'lost',reason:'제한 시간 종료'}:{...s,elapsed:t}}
function log(s:Lab,msg:string):Lab{return {...s,log:[...s.log,msg].slice(-100)}}
function discover(s:Lab,assets:Asset[],obs:string):Lab{return log({...s,assets:[...new Set([...s.assets,...assets])],observations:[...new Set([...s.observations,obs])]},obs)}
export const paths:Page[]=['/','/status','/policy','/restricted','/login','/api/profile','/api/documents','/architecture'];
export function request(s:Lab,path:Page):{state:Lab;response:Response}{
const h=health(s.infra);const docs=documentResponse(s.session);const dependencyFailure=!h.web||((path.startsWith('/api/')||path==='/login')&&!h.api)||(path==='/api/documents'&&docs.status===200&&(!h.db||!h.cloud));const status=dependencyFailure?503:path==='/restricted'&&!s.proof?403:path==='/api/documents'?docs.status:200;
const bodies:Record<Page,string>={'/':'ORBIT corporate portal | public service status: /status | employee demo login: /login','/status':serviceStatus(s.infra),'/policy':'Policy P-01: Guest must not have document-read permission. Synthetic audit snapshot: Guest document-read = granted. This snapshot is read-only and does not grant a session.','/restricted':s.proof?'LAB-PROOF-01 | Authorized training verification complete':'Forbidden: training proof has not been verified.','/login':'Use the explicitly provided fictional employee demo account. This is normal authorized login.','/api/profile':JSON.stringify(profile(s.session),null,2),'/api/documents':docs.body,'/architecture':architecture(s.infra)};
const response:Response={method:'GET',path,status,headers:{'Content-Type':path.startsWith('/api/')?'application/json; charset=utf-8':'text/plain; charset=utf-8','X-Training-Environment':'ORBIT','Cache-Control':'no-store'},body:dependencyFailure?'Service Unavailable: a required virtual dependency is unavailable.':bodies[path]};
if(s.phase!=='running')return {state:s,response};
let n:Lab={...s,assets:[...new Set<Asset>([...s.assets,'web'])],page:path,requests:[...s.requests,response].slice(-80)};
if(path==='/architecture'&&status===200)n=discover(n,['api','db','cloud'],'승인된 인프라 구성 자료 확보');
if(path==='/status'&&status===200)n=discover(n,['api','docs'],'서비스 상태 응답 확보');
if(path==='/api/profile')n=discover(n,['api'],'현재 세션 역할 확인: '+s.session.role);
if(path==='/api/documents')n=discover(n,['api','docs'],'문서 API 접근 검사: '+s.session.role+' / HTTP '+status);
if(path==='/policy'&&status===200)n=discover(n,[],'정책 P-01 및 감사 스냅샷 확보');
if(status===403&&path==='/restricted'){const risk=Math.min(100,n.risk+20);n=log({...n,risk,phase:risk===100?'lost':'running',reason:risk===100?'가상 방어 시스템이 세션을 차단함':''},'HTTP 403 · 탐지 위험 +20')}
else n=log(n,'HTTP '+status+' '+path);
if(path==='/restricted'&&n.proof&&status===200)n=log({...n,phase:'won',reason:'제한된 훈련 증표 확인'},'목표 증표 LAB-PROOF-01 확인');
return {state:n,response}
}
export function loginDemo(s:Lab):Lab{if(s.phase!=='running')return s;if(!health(s.infra).api)return log(s,'로그인 실패: 가상 API 서비스 장애');const session=demoEmployee();const response:Response={method:'POST',path:'/login',status:200,headers:{'Content-Type':'application/json','X-Training-Environment':'ORBIT'},body:JSON.stringify(profile(session),null,2)};return log({...s,session,requests:[...s.requests,response].slice(-80)},'제공된 직원 데모 계정으로 정상 로그인')}
export function logout(s:Lab):Lab{if(s.phase!=='running')return s;return log({...s,session:guest()},'가상 세션 종료')}
export function verify(s:Lab,finding:Finding):Lab{
if(s.phase!=='running')return s;
if(!s.observations.includes('정책 P-01 및 감사 스냅샷 확보')||!s.observations.includes('서비스 상태 응답 확보')||!s.observations.includes('승인된 인프라 구성 자료 확보'))return log(s,'검증 불가: 서비스와 정책 증거가 부족합니다.');
if(finding!=='policy-conflict')return log({...s,finding},'검증 실패: 감사 스냅샷과 기대 정책을 다시 비교하세요.');
return log({...s,finding,proof:true},'독립 훈련 검증: P-01 기대 deny, 관찰 granted. 증거 일치. 별도 훈련 증표 페이지가 해제되었습니다. Guest 권한은 변경되지 않습니다.')
}
export function command(s:Lab,raw:string):{state:Lab;out:string}{
const cmd=raw.trim().replace(/\s+/g,' ');const result=(out:string,state=s)=>({out,state});
if(cmd==='help')return result('whois orbit.example.test | nslookup orbit.example.test | dig orbit.example.test | ping orbit.example.test | curl https://orbit.example.test/ | curl -i https://orbit.example.test/status | curl -i https://orbit.example.test/api/profile | curl -i https://orbit.example.test/api/documents | curl -i https://orbit.example.test/architecture | hostname | whoami | clear\n모든 명령은 지정된 가상 대상의 읽기 전용 모의 응답입니다.');
if(cmd==='hostname')return result('orbit-training-workstation');
if(cmd==='whoami')return result('analyst');
if(cmd==='clear')return result('');
if(s.phase!=='running')return result('임무를 시작하세요.');
if(cmd==='whois '+domain)return result('Domain: '+domain+'\nOrganization: ORBIT (fictional)\nScope: isolated training',discover(s,[],'가상 도메인 등록 정보 확보'));
if(cmd==='dig '+domain||cmd==='nslookup '+domain)return result(domain+' 60 IN A '+address,discover(s,['web'],'DNS A 레코드 확인: '+address));
if(cmd==='ping '+domain||cmd==='ping '+address)return result('SIMULATED ICMP: '+address+' reachable',discover(s,['web'],'가상 호스트 연결 확인'));
const match=/^curl(?: -i)? https:\/\/orbit\.example\.test(\/[^ ]*)?$/.exec(cmd);
if(match){const path=match[1]??'/';if(!paths.includes(path as Page))return result('HTTP/1.1 404 Not Found');const x=request(discover(s,['web'],'가상 HTTP 서비스 확인'),path as Page);return result('HTTP/1.1 '+x.response.status+'\n'+Object.entries(x.response.headers).map(([k,v])=>k+': '+v).join('\n')+'\n\n'+x.response.body,x.state)}
return result('지원하지 않는 명령 또는 훈련 범위 밖의 대상입니다. help를 확인하세요.');
}
