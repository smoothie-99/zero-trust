import {createLinux,linuxCommand,type Linux} from './linux';
import {experiment,comparisonComplete,type Experiment,type Sample,type Mode} from './inputLab';
import {company} from './companies';
import {health,serviceStatus,architecture,type Infrastructure} from './infra';
import {guest,demoEmployee,profile,documentResponse,type Session} from './portal';
import {missions,missionInfra,type MissionId,type Finding} from './missions';
export type {Finding,MissionId};
export const domain='orbit.example.test',address='192.0.2.40',duration=300000;
export type Phase='ready'|'running'|'won'|'lost';
export type Asset='domain'|'web'|'api'|'docs'|'db'|'cloud';
export type Page='/'|'/status'|'/policy'|'/restricted'|'/login'|'/api/profile'|'/api/documents'|'/architecture'|'/audit/cloud'|'/audit/health';
export type Response={method:'GET'|'POST';path:Page|'/logout';status:number;headers:Record<string,string>;body:string;role:string;at:number};
export type Lab={mission:MissionId;limit:number;pressure:number;infra:Infrastructure;session:Session;phase:Phase;elapsed:number;assets:Asset[];observations:string[];evidence:string[];requests:Response[];risk:number;page:Page;proof:boolean;finding:Finding|null;log:string[];reason:string;attempts:number;experiments:Experiment[];linux:Linux};
export const initial=(mission:MissionId='authorization',limit=duration,pressure=20):Lab=>({mission,limit,pressure,infra:missionInfra(mission),session:guest(),phase:'ready',elapsed:0,assets:['domain'],observations:[],evidence:[],requests:[],risk:0,page:'/',proof:false,finding:null,log:[],reason:'',attempts:0,experiments:[],linux:createLinux()});
export const start=(mission:MissionId='authorization',limit=duration,pressure=20):Lab=>({...initial(mission,limit,pressure),phase:'running',log:['승인된 가상 훈련 범위: '+company(mission).domain]});
export function tick(s:Lab,elapsed:number):Lab{if(s.phase!=='running')return s;const t=s.limit===0?Math.max(s.elapsed,elapsed):Math.min(s.limit,Math.max(s.elapsed,elapsed));return s.limit>0&&t>=s.limit?{...s,elapsed:t,phase:'lost',reason:'제한 시간 종료'}:{...s,elapsed:t}}
function log(s:Lab,msg:string):Lab{return {...s,log:[...s.log,msg].slice(-100)}}
function discover(s:Lab,assets:Asset[],obs:string,evidence?:string):Lab{return log({...s,assets:[...new Set([...s.assets,...assets])],observations:[...new Set([...s.observations,obs])],evidence:evidence?[...new Set([...s.evidence,evidence])]:s.evidence},obs)}
function risk(s:Lab,msg:string):Lab{const value=Math.min(100,s.risk+s.pressure);return log({...s,risk:value,phase:value===100?'lost':s.phase,reason:value===100?'가상 방어 시스템이 세션을 차단함':s.reason},msg+' · 탐지 위험 +'+s.pressure)}
export const paths:Page[]=['/','/status','/policy','/restricted','/login','/api/profile','/api/documents','/architecture','/audit/cloud','/audit/health'];
function response(s:Lab,path:Response['path'],status:number,body:string,method:Response['method']='GET'):Response{return {method,path,status,headers:{'Content-Type':path.startsWith('/api/')||path.startsWith('/audit/')?'application/json; charset=utf-8':'text/plain; charset=utf-8','X-Training-Environment':company(s.mission).name,'Cache-Control':'no-store'},body,role:s.session.role,at:s.elapsed}}
function record(s:Lab,q:Response):Lab{return {...s,requests:[...s.requests,q].slice(-80)}}
export function request(s:Lab,path:Page):{state:Lab;response:Response}{
 const h=health(s.infra),docs=documentResponse(s.session,s.mission);
 const dependencyFailure=!h.web||((path.startsWith('/api/')||path==='/login')&&!h.api)||(path==='/api/documents'&&docs.status===200&&(!h.db||!h.cloud));
 const status=dependencyFailure?503:path==='/restricted'&&!s.proof?403:path==='/api/documents'?docs.status:200;
 const bodies:Record<Page,string>={'/':company(s.mission).name+' corporate portal | public service status: /status | employee demo login: /login','/status':serviceStatus(s.infra),'/policy':JSON.stringify({policy:'Guest document access denied',auditSnapshot:s.mission==='authorization'?'Guest document-read granted':'Guest document-read denied',source:'synthetic read-only audit'},null,2),'/restricted':s.proof?'LAB-PROOF-'+s.mission.toUpperCase()+' | Training verification complete':'Forbidden: training proof has not been verified.','/login':'Normal employee demo login is provided for comparison.','/api/profile':JSON.stringify(profile(s.session),null,2),'/api/documents':docs.body,'/architecture':architecture(s.infra),'/audit/cloud':JSON.stringify({resource:company(s.mission).bucket,publicAccessBlock:s.infra.storagePrivate,source:'approved synthetic audit'},null,2),'/audit/health':JSON.stringify({dependencies:h,source:'approved synthetic health report'},null,2)};
 const q=response(s,path,status,dependencyFailure?'Service Unavailable: a required virtual dependency is unavailable.':bodies[path]);
 if(s.phase!=='running')return {state:s,response:q};
 let n=record({...s,page:path},q);
 if(status!==503)n={...n,assets:[...new Set<Asset>([...n.assets,'web'])]};
 if(path==='/status'&&status===200)n=discover(n,['api','docs'],'서비스 상태 응답 확보','inventory');
 if(path==='/architecture'&&status===200)n=discover(n,['api','db','cloud'],'승인된 인프라 구성 자료 확보','architecture');
 if(path==='/policy'&&status===200)n=discover(n,[],'접근 정책 및 감사 스냅샷 확보','policy');
 if(path==='/audit/cloud'&&status===200)n=discover(n,['cloud'],'Cloud 감사 설정 확보','cloud-policy');
 if(path==='/audit/health'&&status===200)n=discover(n,['db','cloud'],'서비스 의존성 상태 확보','health');
 if(path==='/api/profile'&&status===200)n=discover(n,['api'],'현재 세션 역할 확인: '+s.session.role);
 if(path==='/api/documents')n=discover(n,['api','docs'],'문서 API 접근 검사: '+s.session.role+' / HTTP '+status,s.session.role==='guest'&&status===403?'guest-docs':s.session.role==='employee'&&(status===200||status===503)?'employee-docs':undefined);
 n=status===403&&path==='/restricted'?risk(n,'제한된 증표 접근 거부'):log(n,'HTTP '+status+' '+path);
 if(path==='/restricted'&&status===200&&n.proof)n=log({...n,phase:'won',reason:'훈련 목표 증표 확인'},'훈련 증표 확인 완료');
 return {state:n,response:q}
}
export function loginDemo(s:Lab):Lab{if(s.phase!=='running')return s;if(!health(s.infra).api)return log(s,'로그인 실패: API 서비스 장애');if(s.session.role==='employee')return s;const session=demoEmployee(s.mission);const q=response({...s,session},'/login',200,JSON.stringify(profile(session),null,2),'POST');return log(record({...s,session},q),'제공된 직원 데모 계정으로 정상 로그인')}
export function logout(s:Lab):Lab{if(s.phase!=='running'||s.session.role==='guest')return s;return log(record({...s,session:guest(),page:'/login'},response(s,'/logout',200,'Session closed','POST')),'가상 세션 종료')}
export function runExperiment(s:Lab,sample:Sample,mode:Mode):Lab{if(s.phase!=='running'||!s.assets.includes('api'))return s;const result=experiment(s.mission,sample,mode);if(!result)return s;const experiments=[...s.experiments.filter(x=>x.sample!==sample||x.mode!==mode),result];const n=log({...s,experiments},'입력 처리 비교: '+sample+' / '+mode+' / '+result.outcome);return comparisonComplete(s.mission,experiments)?discover(n,[],'입력 경계 비교 실습 완료','input-comparison'):n}
export function runLinux(s:Lab,raw:string):{state:Lab;out:string}{if(s.phase!=='running'||s.mission!=='linux'||!s.assets.includes('api'))return {state:s,out:'가상 서버를 조사하려면 NEXUS 서비스 상태를 확인하세요.'};const r=linuxCommand(s.linux,raw);let n={...s,linux:r.state};for(const e of r.state.evidence)if(!n.evidence.includes(e))n=discover(n,[],'Linux 감사 증거: '+e,e);return {state:n,out:r.out}}
export function verify(s:Lab,finding:Finding):Lab{if(s.phase!=='running'||s.proof)return s;const mission=missions[s.mission];const missing=mission.evidence.filter(e=>!s.evidence.includes(e));if(missing.length)return log(s,'검증 불가: 추가 증거 '+missing.length+'개 필요');
 const actual= s.mission==='linux'&&s.linux.files.some(f=>f.path==='/srv/training/operations-note.txt'&&(f.mode&4)!==0)?'permission-drift':s.mission==='authorization'?'policy-conflict':s.mission==='cloud'&&!s.infra.storagePrivate?'cloud-exposure':s.mission==='availability'&&!health(s.infra).db?'outage':'consistent';
 if(finding!==actual||finding!==mission.finding)return risk({...s,finding,attempts:s.attempts+1},'검증 실패: 증거와 분류 불일치');
 return log({...s,finding,proof:true,attempts:s.attempts+1},'증거 검증 통과. 별도의 훈련 증표가 해제되었습니다. 실제 권한은 변경되지 않습니다.')}
export function score(s:Lab):number{return s.phase==='won'?Math.max(0,1000-Math.floor(s.elapsed/1000)-s.risk*2):0}
export function command(s:Lab,raw:string):{state:Lab;out:string}{
 const {domain,address,name}=company(s.mission);const cmd=raw.trim().replace(/\s+/g,' ');const result=(out:string,state=s)=>({state,out});
 if(cmd==='help')return result(['whois '+domain,'dig '+domain,'nslookup '+domain,'ping '+domain,'curl [-i] https://'+domain+'/<path>','hostname | whoami | pwd | ls | cat scope.txt | clear','모두 읽기 전용 가상 명령입니다. 페이지 경로는 포털에서 발견하세요.'].join('\n'));
 if(cmd==='hostname')return result('orbit-training-workstation');if(cmd==='whoami')return result('analyst');if(cmd==='pwd')return result('/home/analyst');if(cmd==='ls')return result('scope.txt');if(cmd==='cat scope.txt')return result('Authorized fictional scope: '+domain+'; no external network');if(cmd==='clear')return result('');
 if(s.phase!=='running')return result('임무를 시작하세요.');
 if(cmd==='whois '+domain)return result('Domain: '+domain+'\nOrganization: '+name+' (fictional)',discover(s,[],'가상 도메인 등록 정보 확보'));
 if(cmd==='dig '+domain||cmd==='nslookup '+domain)return result(domain+' 60 IN A '+address,discover(s,['web'],'DNS A 레코드 확인: '+address));
 if(cmd==='ping '+domain||cmd==='ping '+address)return result('SIMULATED ICMP: '+address+(health(s.infra).web?' reachable':' unreachable'),discover(s,['web'],'가상 호스트 연결 확인'));
 const match=/^curl( -i)? https:\/\/([^/ ]+)(\/[^ ]*)?$/.exec(cmd);
 if(match&&match[2]!==domain)return result('훈련 범위 밖의 대상입니다.');
 if(match){const path=match[3]??'/';if(!paths.includes(path as Page))return result('HTTP/1.1 404 Not Found');const x=request(s,path as Page);return result((match[1]?'HTTP/1.1 '+x.response.status+' '+({200:'OK',403:'Forbidden',503:'Service Unavailable'}[x.response.status]??'')+'\n'+Object.entries(x.response.headers).map(([k,v])=>k+': '+v).join('\n')+'\n\n':'')+x.response.body,x.state)}
 return result('지원하지 않는 명령 또는 훈련 범위 밖 대상입니다. help를 확인하세요.');
}
