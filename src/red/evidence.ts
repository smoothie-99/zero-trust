import {missions,type MissionId} from './missions';
const labels:Record<string,string>={inventory:'서비스 상태',architecture:'인프라 구성',policy:'정책 감사','guest-docs':'Guest 업무 문서 요청 (403)','employee-docs':'직원 업무 문서 요청','cloud-policy':'Cloud 감사 설정',health:'서비스 의존성','linux-policy':'Linux 감사 정책','linux-mode':'파일 소유권 및 모드','linux-read':'파일 읽기 확인'};
const hints:Record<MissionId,string>={authorization:'Guest와 직원의 문서 응답을 비교하고 정책 감사 자료를 확인하세요.',cloud:'저장소 공개 접근 차단 설정과 승인된 구성 자료를 비교하세요.',availability:'직원 문서 요청과 서비스 의존성 상태를 비교하세요.',linux:'Linux 서버 앱에서 감사 정책, 파일 소유권과 읽기 권한을 확인하세요.'};
export function evidenceRows(mission:MissionId,collected:string[]){return missions[mission].evidence.map(id=>({id,label:labels[id]??id,done:collected.includes(id)}))}
export function missionHint(mission:MissionId){return hints[mission]}
