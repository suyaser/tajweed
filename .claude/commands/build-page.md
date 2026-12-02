---
description: Implement approved Figma frames on web and Flutter, then /parity-check
argument-hint: <page>
---
1. Require approved frames for `$ARGUMENTS` in `design/parity-map.json`; otherwise stop.
2. `/sync-tokens` (must show zero drift).
3. Load `figma-design-to-code`; `get_design_context` per frame. Its React+Tailwind is reference only: build from the
   Code Connect components (`src/components/ui`, `kit`) and `design/component-map.json` widgets (`kit.dart`), tokens
   only (CLAUDE.md "Design"; `.claude/rules/web.md`, `mobile.md`). Strings through i18n, Arabic first.
4. Web `src/screens/`, Flutter `mobile/lib/screens/`; add the page to `mobile/tool/screens_test.dart` if missing.
5. `mobile/tool/check.sh`, then `/parity-check $ARGUMENTS`. Not done until every frame passes.
6. Run the `parity-reviewer` agent on the results before opening a PR. ✋ Stop at the PR for approval.
