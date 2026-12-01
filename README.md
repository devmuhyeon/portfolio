# Interactive Portfolio — Asset-based clean replacement v4

이 버전은 기존 SVG 도형과 저해상도 WebP를 사용하지 않고 제공된 개별 PNG 47종을 사용합니다. 공개 경력 데이터 39개, jQuery 3.6.1, Pretendard CDN(실패 시 시스템 폰트), 3Depth 대화, 자연어 키워드 검색 및 일반 열람 모드를 유지합니다.

## 에셋 교체
- `assets/art/`: 원본 크기 개별 PNG. `character`, `room`, `ui`, `icons` 분류.
- `assets/asset-map.js`: 모든 이미지 경로를 연결하는 단일 매핑. HTML의 `data-asset` 또는 JS의 `icon()`은 키만 참조합니다. UI 스킨은 해당 매핑에서 생성된 CSS 변수로 적용합니다.
- `assets/style.css`: 공통 스타일 및 접근성, `assets/layout.css`: 원본 구도 및 반응형 레이아웃.
- PNG를 SVG로 교체하려면 예: `ui-choice-default` 키의 경로를 `assets/art/ui/choice-default.svg`로 변경하면 됩니다. SVG의 viewBox, 투명 여백, 원본 비율을 일치시키세요. 실제 벡터 변환은 별도 작업이며 PNG를 SVG에 임베드하는 방식은 벡터화가 아닙니다. `manifest.json`은 에셋 목록/크기 기록입니다.
- 입력창 바는 비율을 맞춰 원본 프레임을 쓰고 실제 input과 button을 위에 올립니다. 모바일에서는 분리된 프레임을 사용합니다.

## 실행/배포
index.html을 직접 열거나 정적 웹서버에서 실행합니다. 기존 GitHub 저장소에서는 기존 `assets/`, `data/`, `index.html`, `README.md`를 제거한 후 이 패키지의 동일 경로 전체를 복사합니다. `.git`은 보존합니다. 이전 `assets/pixel/`, SVG 도형 및 저해상도 WebP, `data/portfolio.json`을 포함하지 않습니다. 새 파일과 이전 파일을 병합하지 않습니다.

## 접근성
Tab/Shift+Tab, Enter, Space, 선택지 위/아래 및 메뉴 좌/우 방향키, ESC 이전 대화, 이전 선택지 포커스 복귀, 상태 안내, 본문 바로가기, 모션 감소, 일반 모드. 100dvh 레이아웃은 내부 대화 스크롤을 허용하며 아주 낮은 화면에서도 콘텐츠를 숨기지 않습니다. 정식 접근성 인증 및 실제 스크린리더 검증은 별도입니다.

가려진 배경과 일부 UI는 복원 에셋입니다. AI 답변 생성은 미연결이며 등록된 공개 정보 검색 방식입니다.
