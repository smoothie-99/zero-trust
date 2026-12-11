export type Host='workstation'|'web'|'db'|'dns'|'cloud'|'gateway';
export type Phase='ready'|'running'|'paused'|'won'|'lost';
export type Case={id:string;host:Host;alert:string;evidence:string;fix:string;verify:string;lesson:string};
export const cases:Case[]=[
{id:'ssh',host:'db',alert:'SSH 인증 이상',evidence:'미승인 출발지의 반복 인증 실패. 정상 관리자는 등록된 키를 사용한다.',fix:'contain ssh',verify:'verify ssh',lesson:'인증 로그 분석, 최소 권한, 접근 제한'},
{id:'network',host:'gateway',alert:'DB 네트워크 접근 정책 불일치',evidence:'가상 정책 검사: DB 접근 허용 범위가 승인된 WEB 서비스보다 넓다.',fix:'restrict db',verify:'verify network',lesson:'네트워크 분리, 방화벽, 서비스 연결 검증'},
{id:'backend',host:'web',alert:'API 접근 제어 경보',evidence:'테스트 계정 간 가상 리소스 접근 검사 실패. 소유권 검증 정책 누락.',fix:'restore authorization',verify:'verify api',lesson:'인증과 인가, 백엔드 접근 제어'},
{id:'container',host:'web',alert:'컨테이너 서비스 장애',evidence:'가상 컨테이너 헬스체크 실패. 승인된 서비스 구성이 비활성 상태.',fix:'restore container',verify:'verify container',lesson:'Docker 로그, 헬스체크, 서비스 복구'},
{id:'cloud',host:'cloud',alert:'Cloud 접근 정책 위반',evidence:'가상 스토리지 공개 접근 검사 실패. 승인된 서비스 역할만 접근 가능해야 한다.',fix:'restrict storage',verify:'verify cloud',lesson:'IAM, 스토리지 공개 접근 제한, 정책 검증'},
{id:'dns',host:'dns',alert:'내부 이름 해석 장애',evidence:'가상 DNS 서비스 상태 비정상. 승인된 내부 레코드의 이름 해석 실패.',fix:'restore dns',verify:'verify dns',lesson:'DNS, 서비스 복구, 연결 검증'}
];
export type Lab={phase:Phase;elapsed:number;limit:number;interval:number;next:number;seed:number;host:Host;active:string|null;pending:string[];stage:0|1|2;completed:string[];score:number;integrity:number;availability:number;log:string[];reason:string};
export const duration=300000;
export function initial(interval=10000,seed=42):Lab{return {phase:'ready',elapsed:0,limit:duration,interval,next:0,seed:seed>>>0,host:'workstation',active:null,pending:cases.map(c=>c.id),stage:0,completed:[],score:0,integrity:100,availability:100,log:[],reason:''}}
function append(s:Lab,msg:string):Lab{return {...s,log:[...s.log,msg].slice(-80)}}
export function current(s:Lab){return cases.find(c=>c.id===s.active)}
export function advance(s:Lab,ms:number):Lab{if(s.phase!=='running')return s;let n={...s,elapsed:Math.min(s.limit,s.elapsed+Math.max(0,ms))};if(n.elapsed>=n.limit)return {...n,phase:'lost',reason:'전체 임무 시간 초과'};if(n.active&&n.elapsed>=n.next){const damage=n.stage<2?5:0;n={...n,integrity:Math.max(0,n.integrity-damage),next:n.elapsed+n.interval};if(damage)n=append(n,'AI 가상 사고 지속: 무결성 -5');if(!n.integrity)return {...n,phase:'lost',reason:'무결성 소진'}}if(!n.active&&n.pending.length&&n.elapsed>=n.next){const seed=(Math.imul(n.seed,1664525)+1013904223)>>>0;const index=seed%n.pending.length;const id=n.pending[index];n=append({...n,seed,active:id,pending:n.pending.filter(x=>x!==id),stage:0,next:n.elapsed+n.interval},'새 경보: '+cases.find(c=>c.id===id)!.alert)}return n}
export function start(interval=10000,seed=42){return advance({...initial(interval,seed),phase:'running'},0)}
export function pause(s:Lab):Lab{return s.phase==='running'?{...s,phase:'paused'}:s.phase==='paused'?{...s,phase:'running'}:s}
const ips:Record<Host,string>={workstation:'10.10.10.50',web:'10.10.10.10',db:'10.10.10.20',dns:'10.10.10.30',cloud:'10.20.0.10',gateway:'10.10.10.1'};
export function execute(s:Lab,raw:string):{state:Lab;out:string}{const cmd=raw.trim().replace(/ +/g,' ');const result=(out:string,state=s)=>({state,out});if(s.phase!=='running')return result('임무를 시작하거나 재개하세요.');
const c=current(s);if(cmd==='help')return result('hostname | whoami | pwd | ls | cat policy.txt | ip -br addr | ss -tuln | ping <host> | ssh analyst@<host> | exit | journalctl | docker ps | docker logs app | curl /health | cloud status | lab status | lab investigate | lab fix | lab verify\nlab 명령은 게임 전용 가상 대응 도구입니다.');
if(cmd==='hostname')return result(s.host);if(cmd==='whoami')return result('analyst');if(cmd==='pwd')return result('/home/analyst');if(cmd==='ls')return result('policy.txt  incident.log');if(cmd==='cat policy.txt')return result('승인된 사용자 및 서비스만 허용. 정상 업무 유지. 사고 조사 후 제한, 복구 및 검증.');if(cmd==='ip -br addr')return result('ens192 UP '+ips[s.host]+'/24');if(cmd==='exit')return result('가상 연결 종료',{...s,host:'workstation'});
const ssh=/^ssh analyst@(web|db|dns|cloud|gateway)$/.exec(cmd);if(ssh)return result('Virtual session established: '+ssh[1],{...s,host:ssh[1] as Host});
const ping=/^ping (web|db|dns|cloud|gateway)$/.exec(cmd);if(ping)return result('SIMULATED: '+ips[ping[1] as Host]+' reachable (ICMP only)');
if(cmd==='ss -tuln')return result('SIMULATED LISTEN: '+({web:'22/tcp 443/tcp',db:'22/tcp 3306/tcp',dns:'53/udp 53/tcp',cloud:'443/tcp',gateway:'22/tcp',workstation:'none'}[s.host]));
if(cmd==='lab status')return result(c?c.alert+' / 대상 '+c.host+' / '+['조사 필요','대응 필요','검증 필요'][s.stage]:'활성 사고 없음');
if(cmd==='journalctl'||cmd==='cat incident.log'||cmd==='docker logs app'||cmd==='cloud status'){if(cmd==='docker logs app'&&s.host!=='web'||cmd==='cloud status'&&s.host!=='cloud')return result('해당 서비스 호스트에 접속하세요.');return result(c&&s.host===c.host?(s.stage===2?'SIMULATED: 대응 적용 완료. 검증 필요.':c.evidence):'활성 사고 로그 없음');}
if(cmd==='docker ps')return result(s.host==='web'?'app '+(c?.id==='container'&&s.stage<2?'unhealthy':'healthy'):'Docker 호스트가 아닙니다.');
if(cmd==='curl /health')return result(s.host==='web'?(c?.id==='container'&&s.stage<2?'HTTP 503':'HTTP 200'):'WEB 호스트에서 확인하세요.');
if(cmd.startsWith('lab ')){if(!c||s.host!==c.host)return result('활성 사고의 대상 호스트에 먼저 가상 SSH 접속하세요.');if(cmd==='lab investigate'&&s.stage===0)return result(c.evidence+'\n대응 힌트: lab fix '+c.fix,append({...s,stage:1},'증거 확보: '+c.id));if(cmd==='lab fix '+c.fix&&s.stage===1)return result('가상 정책/서비스 대응 적용. 검증: lab verify '+c.verify,append({...s,stage:2},'대응 적용: '+c.id));if(cmd==='lab verify '+c.verify&&s.stage===2){const completed=[...s.completed,c.id];const n=append({...s,completed,active:null,stage:0,score:s.score+100,integrity:Math.min(100,s.integrity+10),next:s.elapsed+1000},'검증 완료: '+c.id);return result('정상 서비스 및 가상 보안 정책 검증 통과.',completed.length===cases.length?{...n,phase:'won',reason:'모든 사고 대응 및 검증 완료'}:n)}return result('현재 단계와 맞지 않는 명령입니다. lab status를 확인하세요.')}
return result('지원하지 않는 가상 명령어입니다. help를 입력하세요.');}
