import type {Game,Asset} from './engine';
export function command(input:string,s:Game,asset:Asset):string {switch(input.trim()){
case 'help':return 'help | ip -br addr | ss -tuln | journalctl | firewall-cmd --list-all | policy';
case 'ip -br addr':return 'lo UNKNOWN 127.0.0.1/8\nens192 UP 10.10.10.'+({WEB:10,DB:20,DNS:30}[asset])+'/24';
case 'ss -tuln':return 'SIMULATED LISTEN: '+({WEB:'22/tcp 80/tcp',DB:'22/tcp 3306/tcp',DNS:'53/udp 53/tcp'}[asset]);
case 'journalctl':return s.event?.asset===asset?'#'+s.event.id+' '+s.event.title+'\n'+s.event.evidence:'현재 선택 장비의 활성 경보 없음';
case 'firewall-cmd --list-all':return 'SIMULATED BLOCK LIST\n'+(s.blocked.join('\n')||'(empty)');
case 'policy':return '승인된 관리자/점검/백업 허용. 비인가 외부 접근 차단. DB 접근은 승인된 서비스만 허용.';
default:return '지원하지 않는 가상 명령입니다. help를 입력하세요.'}}
