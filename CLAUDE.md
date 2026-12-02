# Tajweed Path

A tajweed course: the web app in `src/` (React, Vite, Tailwind v4) and the phone app in `mobile/` (Flutter), one
design for both. Path-specific rules: `.claude/rules/web.md`, `mobile.md`, `content.md`.

## Design

Figma file **"Tajweed Path"** (https://www.figma.com/design/17dlF0hm9IdJf50XBMNRJv) is the one source of truth for
design, for web and mobile alike. Stitch (project `9221109099842782442`) is retired to `/explore`: its output is
reference, never shipped and never ported directly.

- **Before UI work** read `docs/DESIGN.md` and the page's brief `docs/ux/<page>.md`. Never build UI that has no approved
  Figma frame. Changes go Figma first, then code; if code must change first (a bug, an edge case), update Figma in the
  same task (`/sync-back`). When unsure whether something is a design decision, ask. Never design in code.
- **Tokens exist once in Figma and once in code**, kept in step by tooling: `scripts/palette.mjs` → `src/styles/app.css`
  → `node mobile/tool/gen_tokens.mjs` (→ `tokens.g.dart` and `design/tokens.json`) → `/sync-tokens` (Figma variables,
  modes light/dark). `docs/DESIGN.md` changes in the same task. Then `node scripts/palette.mjs --contrast` and
  `--muqim <~/athan/lib/theme.dart>` must pass: the sister app Muqim shares the palette exactly.
- **Components are 1:1**: every Figma component has one code twin of the same name, variants = props. Web: Code Connect
  (`*.figma.tsx`). Flutter (no Code Connect): `design/component-map.json`, read it before writing a widget. A new
  component is made in Figma and both codebases together and added to the map.
- **Map every detail to a token or a shared component** (`src/components/ui`, `src/components/kit`,
  `mobile/lib/ui/kit.dart`). When nothing fits, stop and ask. Never hard-code a colour or a size in a screen: no hex,
  no `Color(0x…)`, no `text-[22px]`, no literal padding.
- **Keep the small details**: ornament (gold divider, ۞, ayah brackets, the current-step ring), hairlines, tints,
  letter-spacing, radii. Gold is ornament and place, never a call to action. Teal leads. Arabic first: check RTL and
  mixed runs on anything with text.
- **Every state is its own Figma frame**: normal, first run, loading, empty, offline, permission denied, error
  (`docs/DESIGN.md` States), at 375 and 768 (and 1440 for web), light and dark, Arabic and English.
- **Every UI change ends with `/parity-check`**; it is not done until every frame in `design/parity-map.json` scores
  ≥ 95. Approval gates: brief → Figma design → PR.
- Commands: `/ux-brief`, `/design-page`, `/build-page`, `/parity-check`, `/sync-tokens`, `/sync-back`, `/explore`.

## Checks

`mobile/tool/check.sh` runs everything (web tests, `tsc -b`, sync, token check, `flutter analyze`, `flutter test`).
`FIGMA_ACCESS_TOKEN` lives in `.env.local` (git-ignored) and the GitHub secret of the same name; never commit it.
