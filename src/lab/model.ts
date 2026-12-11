export type Host='workstation'|'web'|'db'|'dns'|'cloud'|'gateway';
export type Phase='ready'|'running'|'won'|'lost';
export type Case={id:string;host:Host;alert:string;evidence:string;inspect:string;fix:string;verify:string;lesson:string};
export const cases:Case[]=[
{id:'ssh',host:'db',alert:'SSH 인증 이상',evidence:'203.0.113.42에서 반복 인증 실패. 정상 관리자는 등록된 키를 사용한다.',inspect:"journalctl -u sshd",fix:"sudo firewall-cmd --add-rich-rule='rule family=\"ipv4\" source address=\"203.0.113.42\" service name=\"ssh\" reject'",verify:"sudo firewall-cmd --list-rich-rules",lesson:'인증 로그 분석, 최소 권한, 접근 제한'},
{id:'network',host:'gateway',alert:'DB 네트워크 접근 정책 불일치',evidence:'가상 정책 검사: DB 접근 허용 범위가 승인된 WEB 서비스보다 넓다.',inspect:"sudo firewall-cmd --list-ports",fix:"sudo firewall-cmd --remove-port=3306/tcp",verify:"sudo firewall-cmd --list-rich-rules",lesson:'네트워크 분리, 방화벽, 서비스 연결 검증'},
{id:'backend',host:'web',alert:'API 접근 제어 경보',evidence:'테스트 계정 간 가상 리소스 접근 검사 실패. 인가 정책이 수정된 승인 버전은 배포되었으나 앱 서비스가 이전 설정을 유지 중.',inspect:"journalctl -u app",fix:"sudo systemctl restart app",verify:"curl -i http://localhost:8080/health",lesson:'인증과 인가, 백엔드 접근 제어'},
{id:'container',host:'web',alert:'컨테이너 서비스 장애',evidence:'가상 컨테이너 헬스체크 실패. 승인된 서비스 구성이 비활성 상태.',inspect:"docker logs app",fix:"docker restart app",verify:"docker ps",lesson:'Docker 로그, 헬스체크, 서비스 복구'},
{id:'cloud',host:'cloud',alert:'Cloud 접근 정책 위반',evidence:'가상 스토리지 공개 접근 검사 실패. 승인된 서비스 역할만 접근 가능해야 한다.',inspect:"aws s3api get-public-access-block --bucket training-assets",fix:"aws s3api put-public-access-block --bucket training-assets --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true",verify:"aws s3api get-public-access-block --bucket training-assets",lesson:'IAM, 스토리지 공개 접근 제한, 정책 검증'},
{id:'dns',host:'dns',alert:'내부 이름 해석 장애',evidence:'가상 DNS 서비스 상태 비정상. 승인된 내부 레코드의 이름 해석 실패.',inspect:"systemctl status named",fix:"sudo systemctl restart named",verify:"dig @localhost web.example.test",lesson:'DNS, 서비스 복구, 연결 검증'}
];
type Firewall={ports:string[];services:string[];rich:string[]};
const webRule='rule family="ipv4" source address="10.10.10.10" port port="3306" protocol="tcp" accept';
function firewalls():Record<Host,Firewall>{return {workstation:{ports:[],services:[],rich:[]},web:{ports:['8080/tcp'],services:['ssh','http','https'],rich:[]},db:{ports:[],services:['ssh'],rich:[webRule]},dns:{ports:[],services:['ssh','dns'],rich:[]},gateway:{ports:['443/tcp'],services:['ssh'],rich:[webRule]},cloud:{ports:[],services:[],rich:[]}}}
export type Lab={s3PublicBlocked:boolean;firewalls:Record<Host,Firewall>;phase:Phase;elapsed:number;limit:number;interval:number;next:number;seed:number;host:Host;active:string|null;pending:string[];stage:0|1|2;completed:string[];score:number;integrity:number;availability:number;log:string[];reason:string};
export const duration=300000;
export function initial(interval=10000,seed=42):Lab{return {s3PublicBlocked:true,firewalls:firewalls(),phase:'ready',elapsed:0,limit:duration,interval,next:0,seed:seed>>>0,host:'workstation',active:null,pending:cases.map(c=>c.id),stage:0,completed:[],score:0,integrity:100,availability:100,log:[],reason:''}}
function append(s:Lab,msg:string):Lab{return {...s,log:[...s.log,msg].slice(-80)}}
export function current(s:Lab){return cases.find(c=>c.id===s.active)}
export function advance(s:Lab,ms:number):Lab {
 if(s.phase!=='running')return s;
 const target=Math.min(s.limit,s.elapsed+Math.max(0,ms));
 let n=s;
 // Catch up scheduled events using their original timestamps even after tab throttling.
 while(n.phase==='running'&&n.next<=target&&n.next<n.limit){
  const at=Math.max(n.elapsed,n.next);
  if(n.active){
   const service=['dns','container','backend'].includes(n.active);
   const damage=n.stage<2?5:0;
   n={...n,elapsed:at,integrity:Math.max(0,n.integrity-(service?0:damage)),availability:Math.max(0,n.availability-(service?damage:0)),next:at+Math.max(1,n.interval)};
   if(damage)n=append(n,'AI 가상 사고 지속: '+(service?'가용성':'무결성')+' -5');
   if(!n.integrity||!n.availability)return {...n,phase:'lost',reason:!n.integrity?'무결성 소진':'가용성 소진'};
  }else if(n.pending.length){
   const seed=(Math.imul(n.seed,1664525)+1013904223)>>>0;
   const id=n.pending[seed%n.pending.length];
   if(id==='network'){const f=n.firewalls.gateway;n={...n,firewalls:{...n.firewalls,gateway:{...f,ports:[...new Set([...f.ports,'3306/tcp'])]}}}}
   if(id==='cloud')n={...n,s3PublicBlocked:false};
   n=append({...n,elapsed:at,seed,active:id,pending:n.pending.filter(x=>x!==id),stage:0,next:at+Math.max(1,n.interval)},'새 경보: '+cases.find(c=>c.id===id)!.alert);
  }else break;
 }
 return target>=n.limit?{...n,elapsed:n.limit,phase:'lost',reason:'전체 임무 시간 초과'}:{...n,elapsed:target};
}
export function start(interval=10000,seed=42){return advance({...initial(interval,seed),phase:'running'},0)}
const ips:Record<Host,string>={workstation:'10.10.10.50',web:'10.10.10.10',db:'10.10.10.20',dns:'10.10.10.30',cloud:'10.20.0.10',gateway:'10.10.10.1'};
export function execute(s:Lab,raw:string):{state:Lab;out:string}{let cmd=raw.trim().replace(/ +/g,' ');if(cmd.startsWith('firewall-cmd '))cmd='sudo '+cmd;if(cmd==='systemctl restart app'||cmd==='systemctl restart named')cmd='sudo '+cmd;if(cmd==='sudo docker ps'||cmd==='sudo docker logs app'||cmd==='sudo docker restart app')cmd=cmd.slice(5);if(cmd==='journalctl -u sshd -n 50'||cmd==='sudo journalctl -u sshd')cmd='journalctl -u sshd';if(cmd==='sudo journalctl -u app')cmd='journalctl -u app';const result=(out:string,state=s)=>({state,out});
const c=s.phase==='running'?current(s):undefined;if(cmd==='help')return result('clear | id | ls -l | hostname | whoami | pwd | ls | cat policy.txt | ip -br addr | ss -tuln | ping <host> | ssh analyst@<host> | exit | journalctl | systemctl status named | docker ps | docker logs app | firewall-cmd | curl | dig | aws s3api\n지원되는 실제 CLI 구문만 가상 환경에서 처리합니다.');
if(cmd==='clear')return result('');if(cmd==='id')return result('uid=1000(analyst) gid=1000(analyst) groups=1000(analyst),10(wheel)');if(cmd==='ls -l'||cmd==='ls -la')return result('-rw-r--r-- 1 root root 128 policy.txt\n-rw-r----- 1 root wheel 512 incident.log');if(cmd==='hostname')return result(s.host);if(cmd==='whoami')return result('analyst');if(cmd==='pwd')return result('/home/analyst');if(cmd==='ls')return result('policy.txt  incident.log');if(cmd==='cat policy.txt')return result('승인된 사용자 및 서비스만 허용. 정상 업무 유지. 사고 조사 후 제한, 복구 및 검증.');if(cmd==='ip -br addr')return result('ens192 UP '+ips[s.host]+'/24');if(cmd==='exit')return result('가상 연결 종료',{...s,host:'workstation'});
const ssh=/^ssh analyst@(web|db|dns|cloud|gateway)$/.exec(cmd);if(ssh)return result('Virtual session established: '+ssh[1],{...s,host:ssh[1] as Host});
const ping=/^ping (web|db|dns|cloud|gateway)$/.exec(cmd);if(ping)return result('SIMULATED: '+ips[ping[1] as Host]+' reachable (ICMP only)');
const firewall=s.firewalls[s.host];
const fwQuery=/^sudo firewall-cmd --(list-ports|list-services|list-rich-rules|list-all|state)$/.exec(cmd);
if(fwQuery){if(s.host==='cloud'||s.host==='workstation')return result('firewall-cmd: firewalld is not running');const outputs:Record<string,string>={'list-ports':firewall.ports.join(' '),'list-services':firewall.services.join(' '),'list-rich-rules':firewall.rich.join('\n'),'state':'running','list-all':['public (active)','  target: default','  interfaces: ens192','  services: '+firewall.services.join(' '),'  ports: '+firewall.ports.join(' '),'  rich rules:',...firewall.rich.map(v=>'    '+v)].join('\n')};if(c&&s.host===c.host&&cmd===c.verify&&s.stage===2){if(c.id==='network'&&firewall.ports.includes('3306/tcp'))return result(outputs[fwQuery[1]]+'\n[검증 실패] 광범위 포트 허용이 남아 있습니다.');if(c.id==='ssh'&&!firewall.rich.some(v=>v.includes('203.0.113.42')&&v.endsWith('reject')))return result('[검증 실패] 차단 규칙이 없습니다.');}else{const next=c&&s.host===c.host&&c.id==='network'&&s.stage===0&&(fwQuery[1]==='list-ports'||fwQuery[1]==='list-all')?append({...s,stage:1},'증거 확보: network'):s;return result(outputs[fwQuery[1]]||'(출력 없음)',next)}}
if(cmd==='ss -tuln')return result('SIMULATED LISTEN: '+({web:'22/tcp 443/tcp',db:'22/tcp 3306/tcp',dns:'53/udp 53/tcp',cloud:'443/tcp',gateway:'22/tcp',workstation:'none'}[s.host]));
if(/^aws 3sapi(?: |$)/.test(cmd))return result("aws: error: argument command: Invalid choice '3sapi'\nDid you mean 's3api'?");
const cloudCase=cases.find(v=>v.id==='cloud')!;
if(cmd===cloudCase.inspect){
 if(s.host!=='cloud')return result('aws: 이 가상 환경에서는 CLOUD 호스트에서 AWS CLI를 사용하세요.');
 const block=s.s3PublicBlocked;const out=JSON.stringify({PublicAccessBlockConfiguration:{BlockPublicAcls:block,IgnorePublicAcls:block,BlockPublicPolicy:block,RestrictPublicBuckets:block}},null,2);
 if(c?.id==='cloud'&&s.stage===2&&block){/* proceed to mission verification below */}
 else return result(out,c?.id==='cloud'&&s.stage===0?append({...s,stage:1},'증거 확보: cloud'):s);
}
// Supported CLI commands are interpreted locally; never executed on a real shell.
if(c&&s.host===c.host){
if(cmd===c.verify&&s.stage===2){
const completed=[...s.completed,c.id];const n=append({...s,completed,active:null,stage:0,score:s.score+100,integrity:Math.min(100,s.integrity+10),availability:Math.min(100,s.availability+10),next:s.elapsed+1000},'검증 완료: '+c.id);
const outputs:Record<string,string>={ssh:'rule family="ipv4" source address="203.0.113.42" service name="ssh" reject',network:'rule family="ipv4" source address="10.10.10.10" port port="3306" protocol="tcp" accept',backend:'HTTP/1.1 200 OK\n{"status":"UP","authorizationPolicy":"current"}',container:'CONTAINER ID   NAME   STATUS\nabc123         app    Up (healthy)',cloud:JSON.stringify({PublicAccessBlockConfiguration:{BlockPublicAcls:s.s3PublicBlocked,IgnorePublicAcls:s.s3PublicBlocked,BlockPublicPolicy:s.s3PublicBlocked,RestrictPublicBuckets:s.s3PublicBlocked}},null,2),dns:'web.example.test. 60 IN A 10.10.10.10'};
return result(outputs[c.id],completed.length===cases.length?{...n,phase:'won',reason:'모든 사고 대응 및 검증 완료'}:n)}
if(cmd===c.inspect&&s.stage<2){const outputs:Record<string,string>={ssh:'sshd: Failed password from 203.0.113.42 (repeated)',network:'3306/tcp',backend:'app: approved authorization config deployed; restart required',container:'app: health check failed; transient startup error',cloud:'{"PublicAccessBlockConfiguration":{"BlockPublicAcls":false,"IgnorePublicAcls":false,"BlockPublicPolicy":false,"RestrictPublicBuckets":false}}',dns:'named.service - Active: failed'};
return result(outputs[c.id]+'\n[실습 증거] '+c.evidence,s.stage===0?append({...s,stage:1},'증거 확보: '+c.id):s)}
if(cmd===c.fix){if(s.stage!==1)return result('먼저 관련 로그 또는 설정을 조사하세요.');const f=s.firewalls[s.host];const updated=c.id==='network'?{...f,ports:f.ports.filter(p=>p!=='3306/tcp')}:c.id==='ssh'?{...f,rich:[...new Set([...f.rich,'rule family="ipv4" source address="203.0.113.42" service name="ssh" reject'])]}:f;return result(c.id==='cloud'?'':c.id==='container'?'app':c.id==='ssh'||c.id==='network'?'success':'',append({...s,s3PublicBlocked:c.id==='cloud'?true:s.s3PublicBlocked,firewalls:{...s.firewalls,[s.host]:updated},stage:2},'대응 적용: '+c.id))}
}
if(cmd==='journalctl'||cmd==='cat incident.log')return result(c&&s.host===c.host?c.evidence:'활성 사고 로그 없음');
if(cmd==='docker ps')return result(s.host==='web'?'app '+(c?.id==='container'&&s.stage<2?'unhealthy':'healthy'):'Docker 호스트가 아닙니다.');
if(cmd==='curl -i http://localhost:8080/health')return result(s.host==='web'?'HTTP/1.1 '+(c?.id==='container'&&s.stage<2?'503 Service Unavailable':'200 OK'):'WEB 호스트에서 확인하세요.');
return result('지원하지 않는 명령 또는 현재 호스트/단계에서 실행할 수 없는 명령입니다. help를 입력하세요.');}
