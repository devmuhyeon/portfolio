# Interactive Portfolio — V5

V3 image assets are the only visual source of the interactive mode. The previous style.css and layout.css have been removed, not overridden.

- index.html: newly composed game and conventional resume markup
- assets/game-v5.css: independent layout, module skins and responsive rules
- assets/asset-map.js: switch PNG paths to SVG when replacement art is available
- assets/art/: original V3 image files (unchanged)
- assets/app.js: jQuery dialogue, search, navigation and focus management
- data/portfolio.js: public career data

Game screen: width 100%, height 100dvh; dialogue scrolls internally. Very short viewports may scroll to prevent inaccessible content. Pretendard is loaded from CDN with system fallback. Generated AI is not connected. Screen reader verification remains necessary.
