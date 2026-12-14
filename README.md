# Interactive Portfolio — V6

Updated standalone room and character art, with native SVG UI frames and navigation/choice icons. The previous style.css and layout.css remain removed.

- index.html: newly composed game and conventional resume markup
- assets/game-v5.css: independent layout, module skins and responsive rules
- assets/asset-map.js: switch PNG paths to SVG when replacement art is available
- assets/art/: new 1536×1024 room and 815×1672 character PNGs; vector UI and icon assets; remaining unused or decorative original art
- assets/app.js: jQuery dialogue, search, navigation and focus management
- data/portfolio.js: public career data

Game screen: width 100%, height 100dvh; dialogue scrolls internally. Very short viewports may scroll to prevent inaccessible content. Pretendard is loaded from CDN with system fallback. Generated AI is not connected. Screen reader verification remains necessary.

## V7 — Native choice and question controls
Choice links/buttons, related results, question frame, input and send button are styled in CSS; only their icons are SVG. The six obsolete UI frame SVGs are removed. Dialogue bubble, profile and top navigation retain their existing art. No dialogue/search event changes.

## V8 — Native dialogue bubble
The speech bubble, tail and nameplate are rendered in CSS. Dialogue text remains real HTML with natural line wrapping and content-driven height. The two unused SVG skins are removed. Top profile, navigation, data and jQuery interaction logic are unchanged.

## 배경과 프로젝트 이미지 교체

- 대화형 배경은 `index.html`의 `.scene_background`에서 선택합니다. 좁고 긴 화면(650px 이하, 가로·세로 비율 9:20 이하), 일반 모바일 세로 화면, 태블릿, 데스크톱 순으로 분기합니다.
- 대표 이미지는 `data/projects.js`에서 프로젝트의 `image` 경로만 바꾸면 기본형과 대화형에 함께 반영됩니다. 실제 화면을 넣을 때는 `imageCaption`을 화면 설명으로 바꾸고, 본문에 없는 정보가 이미지에 있으면 `imageAlt`에 설명을 입력합니다.

- 대표 이미지 출처는 [진천군청 누리집](https://www.jincheon.go.kr/)의 진천군 로고와 [한국고용정보원 고용24 앱](https://apps.apple.com/kr/app/id6478366140)의 공식 아이콘입니다. 로고에는 `imageType: "logo"`를 지정합니다.
