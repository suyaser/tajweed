# Tajweed Path

A tajweed course: the web app in `src/` (React, Vite, Tailwind v4) and the phone app in `mobile/` (Flutter), one
design for both. Path-specific rules: `.claude/rules/web.md`, `mobile.md`, `content.md`.

## Design

- **Stitch is the hard design reference**: project "Tajweed Path Learning App" (`9221109099842782442`), design system
  "Sand & Ink". A design change is made in Stitch first, then implemented. Never design in code.
- Stitch regenerates role colours from its seeds (Dusky Green, Yellow Ocher, Venice Green, sand) and rewrites the
  designMd prose, so its screens show near values (primary `#003630`, surface `#f8faf8`). The exact values are
  `docs/DESIGN.md` and `src/styles/app.css`: map a Stitch colour to its role, never copy the hex.
  Restyling a screen with `apply_design_system` drifts further (cool grey neutrals, renamed app, invented controls):
  restyle or generate one screen, compare it with the app, and fix the prompt before doing more.
- **`docs/DESIGN.md` is the spec in words**: colour roles (light and dark), type scale per language, spacing, radius,
  heights, depth, ornament, motion, haptics, states and navigation. Motion, haptics and states come from it, not from
  taste.
- **Token changes go to three places together**: the theme (`scripts/palette.mjs` → `src/styles/app.css`, then
  `node mobile/tool/gen_tokens.mjs`), `docs/DESIGN.md`, and the Stitch design system (designMd, colour overrides,
  typography, spacing). Then `node scripts/palette.mjs --contrast` and `--muqim <~/athan/lib/theme.dart>` must pass:
  the sister app Muqim shares the palette exactly.
- **Before porting a Stitch screen**, read both its screenshot and its HTML. Save them under `build/stitch/<screen>/`
  (`screen.png`, `code.html`) and list every visual detail from both before writing code.
- **Map every detail to a theme token or a shared widget** (`src/components/ui`, `src/components/kit`,
  `mobile/lib/ui/kit.dart`). When nothing fits, stop and ask. Never hard-code a colour or a size in a screen: no hex,
  no `Color(0x…)`, no `text-[22px]`, no literal padding.
- **Keep the small details**: ornament (gold divider, ۞, ayah brackets, the current-step ring), hairlines, tints,
  letter-spacing, radii.
- **Every state is its own Stitch screen**: normal, first run, loading, empty, offline, permission denied, error
  (`docs/DESIGN.md` States). Design the states before porting.
- **Verify each ported screen** with the screenshot test, side by side with the Stitch screenshot, in light and dark,
  Arabic and English: `cd mobile && flutter test tool/screens_test.dart` (→ `mobile/build/screens/`), and the web
  screen at 390 px on the dev server.
- Gold is ornament and place, never a call to action. Teal leads. Arabic first: check RTL and mixed runs on anything
  with text.

## Checks

`mobile/tool/check.sh` runs everything (web tests, `tsc -b`, sync, token check, `flutter analyze`, `flutter test`).
