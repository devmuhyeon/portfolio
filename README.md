# 김무현 — Interactive Portfolio v0.1

게임의 NPC 대화처럼 경력과 프로젝트를 탐색하는 웹퍼블리셔 포트폴리오입니다.

## 구성
- 도트풍 SVG 사무실과 문 열림/캐릭터 등장 CSS 연출
- 최대 3단계 계층형 대화, 상단 메뉴, 현재 위치, 이전 대화, 처음으로
- 공개 정보 기반 키워드/유사어 검색 (생성형 AI 미연결)
- 일반 열람 모드 및 JavaScript 미사용 시 기본 경력
- URL 해시 기반 직접 접근, 브라우저 뒤로/앞으로
- jQuery 3.6.1, HTML5, CSS3, JSON

## 데이터 관리
`data/portfolio.json`에 대화와 경력 정보를 등록합니다.
id는 고유해야 하며 parent는 상위 id입니다. title, dialogue, detail, choice, url, keywords를 수정할 수 있습니다. 검색과 일반 열람 모드는 같은 데이터를 사용합니다. 공개 가능한 자료만 등록하세요.

## GitHub Pages
Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.
예정 URL: https://devmuhyeon.github.io/portfolio/

## 접근성
네이티브 링크/버튼, 본문 바로가기, 키보드 탐색, 명시적 레이블, 포커스 이동 및 복귀, 상태 알림, 모션 감소 설정 및 prefers-reduced-motion, 한글 IME 입력 처리. 실제 브라우저 및 보조기기 검증은 배포 후 필요합니다.

## 제한
- 자유 질문은 등록 정보 검색이며 LLM 답변 생성이 아닙니다.
- Datepicker 예제는 브라우저 기본 날짜 입력을 활용한 공개 데모입니다. 내부 라이브러리 원본을 포함하지 않습니다.
- 캐릭터는 임시 SVG 디자인입니다.
- 개인 연락처 및 내부 업무 데이터는 미포함.
- jQuery는 CDN에서 로드하며, 데이터는 HTTP(S) 환경에서 요청합니다.
