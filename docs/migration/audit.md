# Migration audit: code → Figma (Phase 4, step 1)

2026-12-02. This is what the code holds before the Figma library is built from it. **Nothing here is changed yet**:
each proposal waits for the owner's decision (§5). The counts come from greps over `src/**/*.tsx` (tests excluded) and
`mobile/lib/{screens,app,ui/kit.dart}`; the commands are at the end.

## Summary

| Area | Web | Flutter | Verdict |
|---|---|---|---|
| Colour | 0 raw hex in components and screens | 0 `Color(0x…)` (2 `Colors.black`, both legitimate: a mask gradient and the theme's shadow) | clean |
| Font size | 1 raw (`text-[34px]`, Explainer, new work in progress) | 0 | clean |
| Spacing through tokens | 612 named (`gap-space-md` …) | 400 `Space.*` / `Radii.*` | mostly |
| Spacing **off the scale** (4/8/16/24/40) | 130 numeric classes | 37 `EdgeInsets` + ~19 `SizedBox` literals | **decide** |
| Raw bracketed sizes | ~40 (widths, line heights, rings) | — | **tokenise** |
| Component heights | numeric (`h-12`, `size-14` …) matching DESIGN.md Heights | literals in kit | **tokenise** |
| Duplicate components | 6 names defined twice, 4 local look-alikes | — | **merge** |
| Cross-platform names | — | 7 names differ from web | **decide** |
| Material defaults | — | ripple left on (`InkWell` ×33, no `splashFactory`) | **decide** |
| States in Figma | none yet | none yet | per page, in `/ux-brief` |

## 1. Tokens

### 1.1 Spacing off the scale — 130 web, ~56 Flutter

The scale is `space-xs 4 · sm 8 · md 16 · lg 24 · xl 40` plus gutters. What is used beside it:

| Value | Web uses | Flutter uses | Typical place |
|---|---|---|---|
| **6** | 43 (`gap-1.5` ×32, `p*-1.5`, `m*-1.5`) | 7 + 1 | icon ↔ label in chips and rows |
| **2** | 37 (`gap-0.5` ×23, `mt-0.5`, `p-0.5`) | 7 | title ↔ subtitle stacks |
| **12** | 30 (`px-3` ×11, `py-3`, `gap-3`) | 13 + 1 | control inner padding |
| 10 | 7 (`px-2.5`) | 2 + 1 | chips |
| 20 | 5 (`ps-5`) | — | step-list indent |
| 14 | 2 | 2 | — |
| 32 / 48 / 64 / 112 / 240 | 1–3 each | 48, 56, 64 (SizedBox) | page-level spacers, hero gaps |

**Proposal A (recommended): widen the scale to what the design actually uses, with no visual change.** Add
`space-2xs 2`, `space-xs-plus 6`, `space-sm-plus 12` (names open), and map 10/14/20 onto those or onto component
tokens below. Every class and literal becomes a token at its **current** value, so the before/after screenshots are
identical.
**Proposal B: snap to the existing scale** (6→4 or 8, 12→8 or 16, 2→4). Fewer tokens, but a visible change on most
screens, so it is a design change and goes through Figma first.

### 1.2 Content widths — 6 raw values, ~20 uses

`max-w-[480px]` (tab bar), `[560px]` (onboarding, recovery), `[640px]` (lesson, review ×6), `[680px]` (sheet, reading),
`[760px]` (reading, Play ×6), `[1120px]` (desktop grid), plus `[240px]` (Listen) and `[50ch]` (verse notes).
DESIGN.md already names these widths in prose. **Proposal:** Tailwind v4 `--container-*` tokens (`max-w-bar`,
`max-w-narrow`, `max-w-lesson`, `max-w-read`, `max-w-read-wide`, `max-w-desk`) and matching Figma number variables.
**Decision:** keep 680 and 760 as two widths, or merge them ("680–760" in DESIGN.md)?

### 1.3 Heights — numeric classes that match DESIGN.md "Heights"

Web uses 48 ×57, 44 ×26, 40 ×21, 56 ×17, 64 ×11, 28/32 ×25, and `min-h-[52px]` ×2 (Learn), all of which are rows
in the Heights table (button 48/44/52, segmented 48/40, play 56/64, chip 28–32, top bar 64, step node 32).
**Proposal:** height tokens on both platforms (`control`, `control-sm`, `control-lg`, `play`, `play-lg`, `chip`,
`topbar`, `tabbar`, `step`), as Figma number variables, so a resized button in Figma is a token change and not a hunt.
`--spacing-target 48` already exists.

### 1.4 Line heights and one-offs

- `leading-[1.3 … 2]` ×12 and `leading-relaxed/snug/tight` ×16: Arabic and Quran lines that override their type
  role. **Proposal:** fold each into a type role (DESIGN.md Type) or add one role per real need; review case by case.
- Rings and hairlines: `border-[1.5px]` (Progress), `outline-[1.5px]` (Settings), `shadow-[0_0_0_2px_gold]` (lesson),
  `shadow-[inset_3px_0_0_gold]` (Explainer). **Proposal:** `--border-ring 1.5`, `--ring-current 2`, `--rule-accent 3`.
- `start-[19px]` (Plan, Play): the step rail's centre (half the 32 node + ring + offset). **Proposal:** derive it
  from the `step` height token.
- `gap-[3px]` (Progress), `size-[9px]` and `px-[13px]` (Marks legend dots), `tracking-[0.2em]` (Onboarding),
  `scroll-mb-[300px]` (Listen, keeps the playing word above the pinned player), `grid-cols-[260px_1fr]`,
  `text-[34px]` (Explainer title). Each gets a token or a comment saying why it's a layout constant.
- Flutter: `BorderRadius.circular(999)` ×5 → `Radii.full`.

### 1.5 Colour roles that share a value

`background = surface`; `surface-container-highest = outline-variant`; `primary = on-primary-container = focus-ink`;
`primary-container = focus-bg` (both modes). These are separate roles on purpose (Material 3 role names). All 35
roles are used on both platforms. **Proposal:** in Figma, two collections: `ramp` (the palette's tonal steps, one
mode, from `scripts/palette.mjs`) and `color` (the 35 roles, modes light/dark, **aliasing** ramp steps). Then a
shared value is visible as a shared alias, and Muqim's pins stay in one place. This changes `design/tokens.json` to
carry the alias names.

### 1.6 Type in Figma

The type roles differ by language (`body-md` is 14/22 in English and 16/28 in Arabic UI). Figma text styles have no
modes, but variables do. **Proposal:** a `type` collection with modes `en` / `ar` holding size, line height and
letter-spacing per role, bound to one text style per role. Switching a frame's mode then switches its language
scale, matching how the code works.

## 2. Components

### 2.1 Defined twice (web)

`src/components/Controls.tsx` says it is a "legacy API, rebuilt on ui/kit". It re-exports wrappers under the same names
as the real components, so screens use two APIs for one Figma component:

| Name | Real one (users) | Legacy wrapper (users) |
|---|---|---|
| `Button` | `ui/button` (17) | `Controls` (14) |
| `EmptyState` | `kit/layout` (5) | `Controls` (8) |
| `Skeleton` | `ui/skeleton` (8) | `Controls` (4) |
| `SegmentedControl` | `kit/controls` (2) | `Controls` (3) |
| `Sheet` | `ui/sheet` (3) | `Controls` (2) |
| `Card` | `ui/card` (1) | `Controls` (2) |

**Proposal:** move every screen onto the real component and delete the wrappers. Then move the composites that live
only in `Controls.tsx` (`AudioTransport`, `RecordButton`, `Confirm`, `Field`, `Group`, `Row`, `Msg`, `Actions`,
`Nudge`, `Eyebrow`, `ToggleChip`) into `kit/`, and delete `Controls.tsx`. Behaviour and looks don't change; one PR.

### 2.2 Local look-alikes

- `screens/Resources.tsx` defines its own `Panel` (a `Group` with a divided list); `kit` has a different `Panel` (9
  users). Rename the local one (`ResourceList`).
- `components/Verse.tsx` defines its own `Badge` (a word-mark badge); `ui/badge` exists. Rename it (`MarkBadge`) or
  build it on `ui/badge`.
- `screens/Progress.tsx` defines its own `Eyebrow` beside the shared one. Use the shared one.
- `screens/path/blocks.tsx` defines its own `Row` beside `Controls.Row`. Rename or merge.
- `kit/layout.tsx` `Divider` (the gold rule with a star) has no users on web; Flutter's equivalent is `GoldDivider`.
  Keep it as `GoldDivider` for the ornament, or delete it.
- `ui/separator` (1 user) vs `kit/Sep` (17). Keep `Sep`, drop `separator`.

### 2.3 Names across platforms

One Figma component needs one name. Where they differ today:

| Web | Flutter | Note |
|---|---|---|
| `Button` | `AppButton` | the prefix isn't needed: Material has no `Button` class |
| `Chip` | `AppChip` | Material has `Chip` |
| `SegmentedControl` | `Segmented` | — |
| `Divider` (kit, unused) | `GoldDivider` | Material has `Divider` |
| `Progress` (ui) | `ProgressBar` | — |
| `Row` (Controls) | `ListRow` | Flutter has `Row` |
| `ExampleCard` | `ExampleFrame` | — |
| — | `AppIconButton`, `StepBar`, `Tx` | Flutter-only, web uses `Button size=icon`, its stepper and `T` |

**Proposal:** Figma names follow the web, except where the web name is generic (`Row` → `ListRow`,
`Divider` → `GoldDivider`). Flutter renames where nothing clashes (`Segmented` → `SegmentedControl`,
`ExampleFrame` → `ExampleCard`, `ProgressBar` → `Progress`?) and keeps the `App` prefix where Material clashes.
`design/component-map.json` records every pair either way.

### 2.4 Screen-private components

Web screens define ~100 local components, and Flutter screens ~35 private widgets (learn.dart 9, progress 5,
onboarding 5). Most are page sections and belong in the page frame, not the library. **Proposal:** promote one only
when a second page needs it, during `/design-page`.

## 3. Flutter: Material defaults

The theme sets no `splashFactory`, so the 33 `InkWell`s in screens and the kit's buttons ripple, and Figma has no
ripple. The new rule in `.claude/rules/mobile.md` says to override it. **Decision:** turn off the splash
(`NoSplash.splashFactory`, transparent highlight) and show pressed as the state layer DESIGN.md defines, or keep the
platform ripple as a deliberate exception that parity ignores.

## 4. States

No state has a Figma frame yet. DESIGN.md defines 7. A keyword scan suggests which screens handle which; it is rough
(it missed that Flutter handles microphone permission once in `audio/recorder_view.dart` and that Review's offline and
loading states live in the shared study components):

| Screen | Loading | Empty | Offline | Error | Mic denied | First run |
|---|---|---|---|---|---|---|
| Today | ✓ | — | — | — | — | ✓ |
| Learn / Review | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Listen | ✓ | ✓ | ✓ | ✓ | ✓ | — |
| Rule, Unit | ✓ (web) | ✓ | ✓ | ✓ | — | — |
| Rules, Mutun | — | ✓ | ✓ (Rules) | ✓ (Rules) | — | — |
| Settings | ✓ | — | ✓ | ✓ | — | — |
| Plan, Resources, Guide | — | — | — | — | — | — |

**Proposal:** each `/ux-brief` lists the states its page reaches, with "not applicable" where it reaches none, and
`/design-page` draws exactly those.

## 5. Decisions for the owner

1. Spacing: **A** (widen the scale, no visual change) or **B** (snap to the scale, a design change)?
2. Widths: keep 680 and 760 apart, or merge?
3. Height tokens (§1.3) and ring and hairline tokens (§1.4): add them?
4. Figma colour: `ramp` + aliased `color` roles (§1.5), and a `type` collection with `en`/`ar` modes (§1.6)?
5. Components: remove the `Controls.tsx` layer (§2.1) and rename the look-alikes (§2.2)?
6. Names: the §2.3 table: Figma follows web, Flutter renames where free?
7. Flutter ripple off, or kept as an exception (§3)?

**Decided 2026-12-02** (the owner left the picks to Claude, choosing for no visual change wherever there was a choice):
1 **A**, widen the scale at current values · 2 keep **680 and 760 apart** · 3 **yes**, heights, rings and hairlines ·
4 **yes**, `ramp` + aliased roles and `type` with `en`/`ar` modes · 5 **yes** · 6 **yes**, Figma follows web; Flutter
renames where free · 7 **ripple off**: DESIGN.md already defines pressed as `surface-container-high` plus the press
scale (Motion), and no ripple.

Once decided, the work splits into separate PRs: **tokens** (§1, before/after screenshots identical under A),
**components** (§2), then the Figma push (variables, then the library).

## How these were counted

- Bracketed values: `grep -rnoE "\b[a-z:-]*-\[[^]]+\]" src --include='*.tsx'`, minus `data-[…]`, `env()`, `var()`.
- Spacing: a script over every `.tsx` matching `(p|m|gap|space)-<n>`; px = n × 4; on-scale = 0/4/8/16/24/40.
- Flutter: `EdgeInsets…(<n>)`, `SizedBox(height|width: <n>)`, `BorderRadius.circular(<n>)`, `fontSize:` in
  `mobile/lib/{screens,app,ui/kit.dart}`.
- Components: for each name, the files rendering `<Name` and where that file imports it from.

## Log

- **Step 2, tokens (branch `design/tokens`).** §1.1–1.4 done at current values: 20 spacing tokens (scale 2/4/6/8/12/16/
  24/40 plus named clearances), 11 heights, 7 content widths, 3 line widths, `tracking-wordmark`, `radius-full`. Web:
  245 numeric spacing classes and every bracketed px/rem value replaced; Heights-table sizes in `ui/`, `kit/`,
  `Controls.tsx` and `Shell.tsx` (screens' icon and avatar sizes stay numeric: they become component sizes in Figma).
  Flutter: 70 literals in `EdgeInsets`/`SizedBox` → `Space.*`, `circular(999)` → `Radii.full`. Proof: 215/216 web shots
  (18 routes × 375/768/1440 × light/dark × ar/en) and 100/100 deterministic Flutter shots pixel-identical; the odd
  ones out (Guide at 375, Flutter Review) differ between two runs of the same code. Picks: tokens named by role where
  one exists (`chip-x`, `clear-icon`), by scale step otherwise (`space-xs-plus`); 10 px used vertically maps to
  `chip-x` too (one value, one token). `tailwind-merge` learns the new names (`src/lib/utils.ts`), otherwise an
  override no longer replaces a token class (this caught 114 shots on the first pass). Line heights (§1.4) left for
  the type pass with the Figma `type` collection.
- **2026-12-02, components (branch `design/components`).** §2.1–2.3 and §3 done. Web: `Controls.tsx` deleted; every
  screen is on the real component (ui `Button` with `destructive` / `asChild` + `<a>` for `href` / `w-full` for
  `block`; kit `EmptyState`, `SegmentedControl`). What only the wrappers did now lives in the real component: ui `Card`
  takes `level` (e0/e1/e2, the app card) and `as`; ui `Skeleton` takes `lines` / `label` / `verse`; ui `SheetContent`
  takes `handle`. The composites moved to `kit/`: `forms.tsx` (`Group`, `ListRow` ex-`Row`, `Field`, `Msg`, `Actions`,
  `Confirm`, `fieldCls`), `audio.tsx` (`AudioTransport`, `RecordButton`), `ToggleChip` in `controls.tsx`, `Eyebrow`
  and `Nudge` in `layout.tsx`, `RULE_BG` and `OptionState` in `lesson.tsx`. Local look-alikes: `ResourceList`,
  `MarkBadge`, `PathRow`, kit `GoldDivider`; Progress uses the shared `Eyebrow` (same markup). Flutter:
  `SegmentedControl`, `ExampleCard`, `Progress`; ripple and highlight off in the theme. `design/component-map.json`:
  42 entries. Proof: web 214/216 shots identical (Guide at 375, and the dev gallery, whose iframes were still blank in
  the baseline shot); Flutter 100/104 (Review's random question). Picks: `ui/separator` stays (its one user, the dev
  gallery, draws a full-width hairline, not `Sep`'s gold dot); `materialTapTargetSize.shrinkWrap` left out (it moves
  Settings' switches 4 px); the Flutter `Progress` screen became `ProgressScreen` (the repo's `…Screen` rule for
  clashes), and study.dart's stateful `ExampleCard` keeps its name, using the kit one as `kit.ExampleCard`, as web's
  verse.tsx does; the `aria-label` on Rule's "open in the player" link, which the wrapper dropped with `href`, is
  now on the link.
- **Step 3, Figma foundations (2026-12-02).** Collections Ramp (44 palette steps used by roles, hidden), Color (35
  roles + 3 shadow colours, Light/Dark, aliasing Ramp; `scrim` and dark `success-container` stay raw, they sit on no
  ramp step), Mushaf (11, Light/Dark), Dimension (spacing, radius, container, border in px), Type (`en`, `ar`,
  `en-wide`, `ar-wide`: size, line height, tracking per role, families, weight names). Web code syntax `var(--…)` on
  every role and dimension. 23 role text styles + 16 weight variants, 3 shadow effect styles. Picks: `-wide` modes for
  the 640 px type step (it is a viewport step, not a language); Inter's "Semi Bold" vs Noto's "SemiBold" via a
  `style/*` string variable per mode; **Noto Naskh Arabic is not in Figma**, Amiri (the CSS fallback) stands in,
  one variable to switch once the font is installed locally; `design/tokens.json` keeps resolved values (the
  /sync-tokens diff compares values, not alias names).
- **Step 4, library (2026-12-02).** Pages Icons, Components, Screens. 56 icons as vector components
  (`icon/<name>`; Figma has no Material Symbols **Outlined** font, so paths come from Google's
  `@material-symbols/svg-400`; three retired ligatures — auto_awesome, insights, expand_more — from v0.4, three from
  v0.20). ~40 components named after the code, variants = props, all fills/strokes/text bound; RTL as a `dir`
  variant where a layout is uneven (Figma auto layout has no right-to-left), physical icon-left/right on Button and
  Input. Light/dark only by Color mode. Kept raw (numeric in code too, tokenise when a second use appears): GoldDivider
  width 128, IconDisc 36, the small segment 36, Today's side column 380, Settings field widths 160/248/224. Not built
  yet: CountBeats, LetterTile, the open Rules chooser, select menus.
- **Step 5, Code Connect: not available.** It needs a Figma Organization or Enterprise plan; this file is on Pro.
  `design/component-map.json` is the link for both platforms instead: each entry has the Figma `node` (28 of 51), and
  every Figma component's description names its code path. Revisit if the plan changes.
- **Step 6, screens (2026-12-02).** Today, Rules, Settings, normal state, 375/768/1440 × light/dark × ar/en (36 frames,
  `<screen>/normal/<width>/<theme>/<lang>`), only library instances, built against the shipped app's screenshots.
  Picks: 768 uses the `-wide` type mode (the app switches at 640); tab bar at the frame's bottom and the rail full
  height (the screenshots caught them mid-page); Settings shows "System" theme as shipped.
- **Step 7, parity baseline (2026-12-02), `scripts/parity.mjs`.** **Web 36/36 ≥ 95** (uiMatch DFS 97–100).
  **Flutter 8/24 ≥ 95** (87.0–96.8). The Flutter gaps are real differences from the shared design, not drift:
  Settings has no Account and backup section (sign-in is web-only), a titled top bar, a full-width language control
  and the tab bar on Settings; Today has no install card (PWA-only) and differs at 768; Rules differs in dark.
  **Open decision for the owner:** make Flutter match these frames, or draw mobile-specific frames where the platforms
  differ on purpose (accounts, install card). Parity runner picks: `?parity=<theme>-<lang>` on localhost seeds the
  app's data and mode; Flutter `PARITY=1` shots at 375×812 / 768×1024 compare against the frame's top screen;
  frames taller than 8192 px compare at 1× (Figma's 16384 px render limit).
- **Housekeeping.** The Figma token had been put in the tracked `.env`; it was moved to `.env.local` (ignored)
  before any commit. The `FIGMA_ACCESS_TOKEN` GitHub secret is still to be set (CI's parity step needs it). Local
  `main` has two commits not on `origin/main` (d37c750, 6fbe913), which therefore show in PR 4's diff.
