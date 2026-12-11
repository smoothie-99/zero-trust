export type Host='workstation'|'web'|'db'|'dns'|'cloud'|'gateway';
export type Phase='ready'|'running'|'paused'|'won'|'lost';
export type Case={id:string;host:Host;alert:string;evidence:string;inspect:string;fix:string;verify:string;lesson:string};
export const cases:Case[]=[
{id:'ssh',host:'db',alert:'SSH 인증 이상',evidence:'203.0.113.42에서 반복 인증 실패. 정상 관리자는 등록된 키를 사용한다.',inspect:"journalctl -u sshd",fix:"sudo firewall-cmd --add-rich-rule='rule family=\"ipv4\" source address=\"203.0.113.42\" service name=\"ssh\" reject'",verify:"sudo firewall-cmd --list-rich-rules",lesson:'인증 로그 분석, 최소 권한, 접근 제한'},
{id:'network',host:'gateway',alert:'DB 네트워크 접근 정책 불일치',evidence:'가상 정책 검사: DB 접근 허용 범위가 승인된 WEB 서비스보다 넓다.',inspect:"sudo firewall-cmd --list-ports",fix:"sudo firewall-cmd --remove-port=3306/tcp",verify:"sudo firewall-cmd --list-rich-rules",lesson:'네트워크 분리, 방화벽, 서비스 연결 검증'},
{id:'backend',host:'web',alert:'API 접근 제어 경보',evidence:'테스트 계정 간 가상 리소스 접근 검사 실패. 인가 정책이 수정된 승인 버전은 배포되었으나 앱 서비스가 이전 설정을 유지 중.',inspect:"journalctl -u app",fix:"sudo systemctl restart app",verify:"curl -i http://localhost:8080/health",lesson:'인증과 인가, 백엔드 접근 제어'},
{id:'container',host:'web',alert:'컨테이너 서비스 장애',evidence:'가상 컨테이너 헬스체크 실패. 승인된 서비스 구성이 비활성 상태.',inspect:"docker logs app",fix:"docker restart app",verify:"docker ps",lesson:'Docker 로그, 헬스체크, 서비스 복구'},
{id:'cloud',host:'cloud',alert:'Cloud 접근 정책 위반',evidence:'가상 스토리지 공개 접근 검사 실패. 승인된 서비스 역할만 접근 가능해야 한다.',inspect:"aws s3api get-public-access-block --bucket training-assets",fix:"aws s3api put-public-access-block --bucket training-assets --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true",verify:"aws s3api get-public-access-block --bucket training-assets",lesson:'IAM, 스토리지 공개 접근 제한, 정책 검증'},
{id:'dns',host:'dns',alert:'내부 이름 해석 장애',evidence:'가상 DNS 서비스 상태 비정상. 승인된 내부 레코드의 이름 해석 실패.',inspect:"systemctl status named",fix:"sudo systemctl restart named",verify:"dig @localhost web.example.test",lesson:'DNS, 서비스 복구, 연결 검증'}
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
const c=current(s);if(cmd==='help')return result('hostname | whoami | pwd | ls | cat policy.txt | ip -br addr | ss -tuln | ping <host> | ssh analyst@<host> | exit | journalctl | systemctl status named | docker ps | docker logs app | firewall-cmd | curl | dig | aws s3api\\n지원되는 실제 CLI 구문만 가상 환경에서 처리합니다.');
if(cmd==='hostname')return result(s.host);if(cmd==='whoami')return result('analyst');if(cmd==='pwd')return result('/home/analyst');if(cmd==='ls')return result('policy.txt  incident.log');if(cmd==='cat policy.txt')return result('승인된 사용자 및 서비스만 허용. 정상 업무 유지. 사고 조사 후 제한, 복구 및 검증.');if(cmd==='ip -br addr')return result('ens192 UP '+ips[s.host]+'/24');if(cmd==='exit')return result('가상 연결 종료',{...s,host:'workstation'});
const ssh=/^ssh analyst@(web|db|dns|cloud|gateway)$/.exec(cmd);if(ssh)return result('Virtual session established: '+ssh[1],{...s,host:ssh[1] as Host});
const ping=/^ping (web|db|dns|cloud|gateway)$/.exec(cmd);if(ping)return result('SIMULATED: '+ips[ping[1] as Host]+' reachable (ICMP only)');
if(cmd==='ss -tuln')return result('SIMULATED LISTEN: '+({web:'22/tcp 443/tcp',db:'22/tcp 3306/tcp',dns:'53/udp 53/tcp',cloud:'443/tcp',gateway:'22/tcp',workstation:'none'}[s.host]));
// Supported CLI commands are interpreted locally; never executed on a real shell.
if(c&&s.host===c.host){
if(cmd===c.verify&&s.stage===2){
const completed=[...s.completed,c.id];const n=append({...s,completed,active:null,stage:0,score:s.score+100,integrity:Math.min(100,s.integrity+10),next:s.elapsed+1000},'검증 완료: '+c.id);
const outputs:Record<string,string>={ssh:'rule family="ipv4" source address="203.0.113.42" service name="ssh" reject',network:'rule family="ipv4" source address="10.10.10.10" port port="3306" protocol="tcp" accept',backend:'HTTP/1.1 200 OK\\n{"status":"UP","authorizationPolicy":"current"}',container:'CONTAINER ID   NAME   STATUS\\nabc123         app    Up (healthy)',cloud:'{"PublicAccessBlockConfiguration":{"BlockPublicAcls":true,"IgnorePublicAcls":true,"BlockPublicPolicy":true,"RestrictPublicBuckets":true}}',dns:'web.example.test. 60 IN A 10.10.10.10'};
return result(outputs[c.id],completed.length===cases.length?{...n,phase:'won',reason:'모든 사고 대응 및 검증 완료'}:n)}
if(cmd===c.inspect&&s.stage<2){const outputs:Record<string,string>={ssh:'sshd: Failed password from 203.0.113.42 (repeated)',network:'3306/tcp',backend:'app: approved authorization config deployed; restart required',container:'app: health check failed; transient startup error',cloud:'{"PublicAccessBlockConfiguration":{"BlockPublicAcls":false,"IgnorePublicAcls":false,"BlockPublicPolicy":false,"RestrictPublicBuckets":false}}',dns:'named.service - Active: failed'};
return result(outputs[c.id]+'\\n[실습 증거] '+c.evidence,s.stage===0?append({...s,stage:1},'증거 확보: '+c.id):s)}
if(cmd===c.fix){if(s.stage!==1)return result('먼저 관련 로그 또는 설정을 조사하세요.');return result(c.id==='cloud'?'':c.id==='container'?'app':c.id==='ssh'||c.id==='network'?'success':'',append({...s,stage:2},'대응 적용: '+c.id))}
}
if(cmd==='journalctl'||cmd==='cat incident.log')return result(c&&s.host===c.host?c.evidence:'활성 사고 로그 없음');
if(cmd==='docker ps')return result(s.host==='web'?'app '+(c?.id==='container'&&s.stage<2?'unhealthy':'healthy'):'Docker 호스트가 아닙니다.');
if(cmd==='curl -i http://localhost:8080/health')return result(s.host==='web'?'HTTP/1.1 '+(c?.id==='container'&&s.stage<2?'503 Service Unavailable':'200 OK'):'WEB 호스트에서 확인하세요.');
return result('지원하지 않는 명령 또는 현재 호스트/단계에서 실행할 수 없는 명령입니다. help를 입력하세요.');}
