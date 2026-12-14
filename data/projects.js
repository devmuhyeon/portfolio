/* 기본형과 대화형에서 함께 사용하는 공개 프로젝트 정보입니다. */
window.PORTFOLIO_PROJECTS = [
  {
    "id": "work24",
    "title": "고용24 통합 유지관리",
    "category": "공공서비스 운영",
    "text": "JSP 기반 대국민 고용서비스의 PC·모바일 화면을 구축하고 운영했습니다.",
    "url": "https://www.work24.go.kr/",
    "image": "assets/art/presentation/projects/work24-horizontal-logo.png",
    "imageType": "logo",
    "work": [
      "Figma 시안을 바탕으로 신규 서비스를 구현하고 기존 화면을 개선했습니다.",
      "디자인·개발 담당자와 공통 UI 적용 범위를 조율하고 변경 화면을 운영 환경에서 검수했습니다."
    ],
    "stack": "HTML · CSS · jQuery · JSP · Figma"
  },
  {
    "id": "cert",
    "title": "고용24 웹 접근성 대응",
    "category": "웹 접근성 품질인증",
    "text": "퍼블리싱팀 2명이 고용24 PC·모바일 화면 약 2,000페이지를 조사했습니다.",
    "image": "assets/art/presentation/projects/wa-certification-mark.png",
    "imageType": "logo",
    "imageAlt": "과학기술정보통신부 웹 접근성 품질인증(WA) 마크",
    "work": [
      "접근성 오류마다 재현 위치와 개선 기준을 정리해 담당 개발사에 전달하고 수정 화면을 재검수했습니다.",
      "2025년 고용24 웹접근성 품질인증 심사 결과는 PC 97.4%, 모바일 97.5%였습니다."
    ],
    "stack": "KWCAG · 키보드 탐색 · 시맨틱 마크업"
  },
  {
    "id": "ut",
    "title": "전체 메뉴 및 GNB 개선 사후평가",
    "category": "UI/UX 검증",
    "text": "전체 메뉴와 GNB 개선 사후평가를 온라인으로 전환하는 사용자 테스트 도구를 제작했습니다.",
    "image": "assets/art/presentation/projects/ut.svg",
    "work": [
      "과업 수행 시간, 클릭 경로, 설문 응답을 수집해 Google Sheets에 자동 저장했습니다.",
      "전체 메뉴 750명, GNB 730명이 참여했습니다. 온라인 전환으로 오프라인 참여자 섭외와 현장 진행 부담을 줄였습니다."
    ],
    "stack": "jQuery · Google Apps Script · Google Sheets",
    "imageCaption": "프로젝트 개념도"
  },
  {
    "id": "datepicker",
    "title": "공통 Datepicker 라이브러리",
    "category": "공통 UI 개선",
    "text": "캘린더 UI 개선을 위해 고용24 PC·모바일 공통 Datepicker를 구축했습니다.",
    "image": "assets/art/presentation/projects/datepicker.svg",
    "work": [
      "단일·다중 날짜, 월, 근무일 선택을 공통 구조로 구현하고 화면별 설정을 속성으로 제어했습니다.",
      "방향키 이동, Enter·Space 선택, Esc 닫기, 레이어 포커스 이동과 복귀를 구현했습니다."
    ],
    "stack": "jQuery 3.6.1 · JSP · 키보드 조작",
    "imageCaption": "프로젝트 개념도"
  },
  {
    "id": "automation",
    "title": "팀 통합 업무관리 시스템",
    "category": "업무 효율화",
    "text": "엑셀에 따로 입력하던 업무 요청을 한 화면에서 확인할 수 있도록 팀 업무관리 도구를 제작했습니다.",
    "image": "assets/art/presentation/projects/automation.svg",
    "work": [
      "JSON 업무 데이터를 업무보드, 일정, 주간보고 화면에 연결했습니다.",
      "요청에서 일정·보고까지 같은 데이터를 활용해 반복 입력을 줄였습니다."
    ],
    "stack": "JSON · jQuery · 업무 데이터 연동",
    "imageCaption": "프로젝트 개념도"
  },
  {
    "id": "jincheon",
    "title": "진천군청",
    "category": "공공기관 구축",
    "text": "진천군청 웹사이트의 메인·서브 화면 디자인과 부속사이트 반응형 퍼블리싱에 참여했습니다.",
    "url": "https://www.jincheon.go.kr/",
    "image": "assets/art/presentation/projects/jincheon-official-logo.png",
    "imageType": "logo",
    "work": [
      "공통 레이아웃과 UI 구조를 설계하고 화면별 콘텐츠를 시안에 맞게 구성했습니다."
    ],
    "stack": "웹 UI 디자인 · 반응형 퍼블리싱"
  }
];
