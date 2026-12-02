---
description: Diff code tokens with the Figma file's variables, report drift, apply only on approval
---
Code is upstream for values (`scripts/palette.mjs` → `src/styles/app.css` → `design/tokens.json`); Figma variables
mirror it. A value changed in Figma first is drift to bring back into `palette.mjs`/`app.css`, not a silent overwrite.

1. `node mobile/tool/gen_tokens.mjs` so `design/tokens.json` is current. Load the `figma-use` skill.
2. `create_session` on file `17dlF0hm9IdJf50XBMNRJv`, then read every local variable with `use_figma`
   (collections `color` and `mushaf` with modes light/dark, `spacing`, `radius`; values in px).
3. Diff: missing in Figma, missing in code, value differs (per mode). Write the report to
   `build/token-drift/<date>.md` and show it as a table.
4. ✋ Stop. On approval only: code→Figma differences are written with `use_figma` (create/update variables, keep
   ids so bindings survive); Figma→code differences go into `palette.mjs` or `app.css`, then
   `node scripts/palette.mjs --check --contrast`, `--muqim ~/athan/lib/theme.dart`, `gen_tokens.mjs`, and
   `docs/DESIGN.md` in the same task.
5. Re-read the variables and confirm zero drift.
