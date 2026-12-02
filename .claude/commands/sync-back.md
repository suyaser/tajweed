---
description: Code changed first — bring the Figma frames back in line, with library instances
argument-hint: <page>
---
1. Say what changed in code and why it went first (bug, edge case).
2. Load `figma-use` and `figma-generate-design`. Run the web app and capture the page with `generate_figma_design`
   at 375 / 768 / 1440 onto a scratch page: reference only.
3. Update the real frames of `$ARGUMENTS` with `use_figma` using library instances and variables (a new pattern →
   `/design-system` first). Lint as in `/design-page` step 4.
4. Delete the scratch capture, `/parity-check $ARGUMENTS`, and update `docs/ux/$ARGUMENTS.md` and `docs/DESIGN.md`
   if the change touches them. ✋ Stop for approval in Figma.
