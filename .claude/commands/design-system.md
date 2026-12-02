---
description: Build or extend the Figma library from the code (variables, components, Code Connect, Flutter map)
argument-hint: [component…]
---
Load `figma-use` and `figma-generate-library`. File `17dlF0hm9IdJf50XBMNRJv`.

1. `/sync-tokens` first: every component binds to variables, never raw values. Text styles come from the type roles
   in `src/styles/app.css` (`@utility text-*`, Arabic and Latin sizes) and fonts Inter / Noto Sans Arabic / Noto Naskh
   Arabic / Amiri Quran.
2. Work in dependency order, simplest first: `src/components/ui` (button, badge, input, checkbox, switch, toggle,
   tabs, progress, select, card, dialog, sheet, accordion, …), then `src/components/kit`. $ARGUMENTS narrows it.
   Variants = the component's props (cva variants); same name as the code export.
3. For each component: build it, bind fills/strokes/radii/spacing/text to variables and styles, screenshot it
   (`get_screenshot`) next to the web render at `#/dev/components`, light and dark.
4. Web: Code Connect (`figma-code-connect` skill) → `src/components/**/<name>.figma.tsx`. Flutter: add
   `{ figma, nodeId, web, flutter, notes }` to `design/component-map.json` pointing at the `kit.dart` widget.
5. ✋ Stop after each batch (primitives, then composites) for review in Figma.
