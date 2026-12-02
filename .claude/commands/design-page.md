---
description: Lay out a page in Figma from its approved brief, library instances only
argument-hint: <page>
---
1. Require `docs/ux/$ARGUMENTS.md` with Status: approved; otherwise stop and offer `/ux-brief`.
2. Load `figma-use` and `figma-generate-design`. `create_session` on `17dlF0hm9IdJf50XBMNRJv`.
   `search_design_system` for every part the brief needs; anything missing → `/design-system <name>` first.
3. Build page `$ARGUMENTS` with `use_figma`: frames at 375 and 768 (and 1440 for web), each state from the brief,
   light and dark, Arabic (RTL) and English. Only library instances, variables and text styles: no detached
   instances, no raw values, auto layout throughout. Frame names: `<page>/<state>/<breakpoint>/<theme>/<lang>`.
4. Lint the frames (`use_figma` read pass): auto layout everywhere, no absolute positioning unless intended, no
   detached instances, no unbound fills/strokes/radii/spacing, all states and breakpoints present. Fix, then report
   violations left with node links.
5. Run the `ux-critic` agent on the screenshots against the brief. If asked, offer 2–3 variants.
6. ✋ Stop for approval in Figma. Then add every frame to `design/parity-map.json` and the Figma URL to the brief.
