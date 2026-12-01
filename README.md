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
