import {initialInfra,type Infrastructure} from './infra';
export type MissionId='authorization'|'cloud'|'availability';
export type Finding='consistent'|'policy-conflict'|'outage'|'cloud-exposure';
export const missions={
 authorization:{title:'OPERATION ORBIT',subtitle:'Access control assessment',brief:'가상 업무 포털의 접근 정책과 실제 관찰 결과를 비교하고 보안 문제의 영향 범위를 검증하세요.',finding:'policy-conflict',evidence:['inventory','architecture','policy','guest-docs','employee-docs'],expected:'Guest 문서 접근 거부; 직원 접근 허용',observed:'감사 스냅샷에는 Guest 문서 읽기 허용이 표시되지만 실제 문서 API는 거부함',impact:'정책과 감사 정보 불일치. 실제 데이터 노출은 관찰되지 않음.',remediation:'인가 정책과 감사 데이터의 일관성 및 역할별 회귀 테스트를 확보하세요.'},
 cloud:{title:'OPERATION NIMBUS',subtitle:'Cloud policy assessment',brief:'가상 클라우드의 저장소 설정을 승인된 구성 자료와 비교하여 보안 위험을 평가하세요.',finding:'cloud-exposure',evidence:['inventory','architecture','cloud-policy'],expected:'가상 객체 저장소의 공개 접근 차단',observed:'승인된 감사 자료에서 공개 접근 차단 설정이 해제되어 있음',impact:'공개 접근 통제 약화 가능성. 실제 객체 공개 여부는 별도 검증 대상.',remediation:'공개 접근 차단 및 최소 권한을 적용하고 객체 정책을 함께 확인하세요.'},
 availability:{title:'OPERATION SIGNAL',subtitle:'Service dependency assessment',brief:'업무 문서 서비스 장애의 원인을 네트워크 및 의존성 정보로 좁혀 검증하세요.',finding:'outage',evidence:['inventory','architecture','employee-docs','health'],expected:'WEB, API, DB 및 Cloud 의존성이 정상',observed:'직원 문서 요청은 503이며 DB 의존성은 비정상',impact:'인증된 직원의 문서 서비스 이용 불가.',remediation:'DB 서비스와 API 연결 상태를 복구하고 엔드투엔드 헬스체크를 추가하세요.'}
} as const;
export function missionInfra(id:MissionId):Infrastructure{const i=initialInfra();if(id==='cloud')i.storagePrivate=false;if(id==='availability')i.nodes.db.online=false;return i}
