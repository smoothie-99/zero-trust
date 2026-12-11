# ZERO TRUST

3D 사이버 보안 교육용 시뮬레이션 게임. 플레이어는 Blue Team으로 가상 기업 인프라를 보호합니다.

## 실행
Node.js 22 LTS 권장.
```sh
npm install
npm run dev
npm run build
```
현재 초기 화면: 서버 랙 클릭, 카메라 회전 및 확대/축소. 게임 기능은 아직 미구현.

## 개발 계획
- MVP: 규칙 기반 공격 AI, 정상 업무 이벤트, 로그 분석, 가상 터미널, 탐지 및 대응, 게임 루프, 기록 저장, 음소거.
- 검증: 해상도 2종, 연속 입력, 포커스, 일시정지, 10분 실행, 난이도 변경 전후 각 10회, 저장 복구, 공개 안전성.
- 고도화 우선순위: MVP 이후 LLM 기반 공격 AI, 이후 Red/Blue 역할 전환 및 AI 방어.
- 모든 공격 및 명령어는 브라우저 내부 가상 상태에 한정한다. 실제 네트워크 스캔, 셸 실행, 외부 대상 공격은 수행하지 않는다. 향후 LLM은 허용된 가상 행동만 선택하며 API 비밀값은 서버에서 관리한다.

## 기술
React, TypeScript, Vite, Three.js, React Three Fiber, Drei.

## 라이선스
MIT — LICENSE 참조.
