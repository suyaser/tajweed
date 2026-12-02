---
description: Score every Figma frame against the implementation, fix, repeat until ≥ threshold
argument-hint: [page]
---
1. Mobile shots: `cd mobile && flutter test tool/screens_test.dart --plain-name <page>` (frame sizes, text scale 1.0).
   Web: preview_start `web` (port 5173).
2. `node --env-file=.env.local scripts/parity.mjs $ARGUMENTS` → table in the terminal, images in `build/parity/`.
3. For each frame below `threshold` (design/parity-map.json, 95): Read the Figma, implementation and diff PNGs, find
   the cause (a token, spacing, a Material default, a missing state), fix the code, never the map or the threshold.
   Repeat. If the frame itself is wrong, that is a design change: stop and ask.
4. Accessibility on web with the Playwright MCP at 375: focus order by Tab, every control labelled
   (`browser_snapshot`), contrast through `node scripts/palette.mjs --contrast`. Mobile: `flutter test test/a11y_test.dart`.
5. Report the final table (frame, score, diff path) and anything not checked.
