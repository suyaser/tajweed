---
name: Sand & Ink
colors:
  background: '#f8f3eb'
  surface: '#f8f3eb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2eee5'
  surface-container: '#ece8df'
  surface-container-high: '#e7e2da'
  surface-container-highest: '#dedad1'
  on-surface: '#1e1c16'
  on-surface-variant: '#4a4740'
  outline: '#625e57'
  outline-variant: '#dedad1'
  inverse-surface: '#34302a'
  inverse-on-surface: '#f5f1e8'
  primary: '#004f46'
  primary-fill: '#004f46'
  primary-hover: '#00433c'
  on-primary: '#ffffff'
  primary-container: '#daf4ee'
  on-primary-container: '#004f46'
  secondary: '#765b06'
  gold: '#957200'
  on-secondary: '#ffffff'
  secondary-container: '#fde09a'
  on-secondary-container: '#4c3901'
  focus-ink: '#004f46'
  focus-bg: '#daf4ee'
  error: '#a62c37'
  on-error: '#ffffff'
  error-container: '#ffe9e8'
  on-error-container: '#7d021b'
  success: '#366a35'
  on-success: '#ffffff'
  success-container: '#ddf4dc'
  on-success-container: '#0f4512'
  dark-background: '#16130d'
  dark-surface: '#16130d'
  dark-surface-container-lowest: '#1e1c16'
  dark-surface-container-low: '#222019'
  dark-surface-container: '#2d2a23'
  dark-surface-container-high: '#38352e'
  dark-surface-container-highest: '#3f3b35'
  dark-on-surface: '#ece8df'
  dark-on-surface-variant: '#cac7be'
  dark-outline: '#aeaba3'
  dark-outline-variant: '#3f3b35'
  dark-inverse-surface: '#e7e2da'
  dark-inverse-on-surface: '#34302a'
  dark-primary: '#62c6bf'
  dark-primary-fill: '#26695f'
  dark-primary-hover: '#418177'
  dark-on-primary: '#ffffff'
  dark-primary-container: '#013831'
  dark-on-primary-container: '#62c6bf'
  dark-secondary: '#e2b540'
  dark-gold: '#e2b540'
  dark-on-secondary: '#251a00'
  dark-secondary-container: '#4c3901'
  dark-on-secondary-container: '#fde09a'
  dark-focus-ink: '#62c6bf'
  dark-focus-bg: '#013831'
  dark-error: '#ffb3b2'
  dark-on-error: '#680014'
  dark-error-container: '#8e1024'
  dark-on-error-container: '#ffdad9'
  dark-success: '#9dd59a'
  dark-on-success: '#003904'
  dark-success-container: '#354c34'
  dark-on-success-container: '#b8f0b5'
typography:
  caption:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: 0.02em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.02em
  arabic-caption:
    fontFamily: Noto Sans Arabic
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  arabic-label:
    fontFamily: Noto Sans Arabic
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 22px
  arabic-body:
    fontFamily: Noto Sans Arabic
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 28px
  arabic-body-lg:
    fontFamily: Noto Sans Arabic
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 30px
  arabic-headline-md:
    fontFamily: Noto Sans Arabic
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 32px
  arabic-headline-lg:
    fontFamily: Noto Sans Arabic
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 38px
  arabic-title:
    fontFamily: Noto Naskh Arabic
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 34px
  arabic-title-lg:
    fontFamily: Noto Naskh Arabic
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 42px
  quran-display-mobile:
    fontFamily: Amiri Quran
    fontSize: 28px
    fontWeight: '400'
    lineHeight: 58px
  quran-display:
    fontFamily: Amiri Quran
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 74px
rounded:
  fine: 4px
  segment: 10px
  control: 14px
  card: 18px
  full: 9999px
spacing:
  space-xs: 4px
  space-sm: 8px
  space-md: 16px
  space-lg: 24px
  space-xl: 40px
  gutter: 16px
  gutter-md: 32px
  gutter-lg: 56px
  target: 48px
---

# Tajweed Path design system

The one design reference for the web app (`src/`) and the mobile app (`mobile/`), kept in step with the Stitch
project **"Tajweed Path Learning App"** (`9221109099842782442`, design system "Sand & Ink") and with the sister app
Muqim (`~/athan`, `lib/theme.dart`, its own `docs/DESIGN.md`). Stitch is the hard reference: a design change is made in
Stitch first, then here and in code (see `CLAUDE.md`).

Feel: calm, devotional, Arabic first. Paper and ink, a teal that leads, gold that ornaments. No streaks, confetti,
sound effects or pressure.

## Colour

### Seeds and method

Five tonal families keyed on colours from Wada Sanzo's *A Dictionary of Color Combinations* (wscolors.com), the same
as Muqim's:

| Family | Seed | Book combinations |
|---|---|---|
| Teal (brand) | Dusky Green `#004f46`; Venice Green `#62c6bf` for dark-mode text | #278, #94, #338 |
| Gold (accent) | Yellow Ocher `#e2b540` | #126, #325 |
| Sand (neutral) | Ivory Buff's hue (`#ebd3a2`) at chroma 0.0125 | #94, #126 |
| Error | Carmine Red `#a62c37` | #338, #225 |
| Success | Cossack Green `#437742` | #278 |

Each family is a ramp on Material 3's tone steps, where a tone is CIE L*. Hue is held in OKLCH; chroma is the seed's,
cut to what sRGB holds at that lightness. A seed sits on its own step unchanged. Tints at L* ≥ 94 keep 40% of the
family's chroma so they never look neon (never the sand). Steps both apps use carry Muqim's exact hex
(`MUQIM_PINS`, within ΔE OK 0.004 of the method), so the two apps match exactly: `node scripts/palette.mjs --muqim
~/athan/lib/theme.dart` must print 54 of 54.

### Meaning

- **Teal**: the way forward. Primary buttons, play, links, the current tab, the chosen segment, icons on rows that open
  something, the lesson focus letter.
- **Gold**: ornament and place, from illuminated muṣḥaf margins. The star divider, ۞, ayah brackets, eyebrows, the
  Hijri date and riwayah, the ring and pip of the current step or day, the callout edge. **Never a call to action**
  (a button on a teal banner is white with teal text).
- **Sand and ink**: paper and ink, so the Quran text leads.
- **Error**: something went wrong; destructive actions; the record button.
- **Success**: done and correct. Kept 40°+ of hue away from the teal.
- No warning or info colour: the app shows neither. Status is never colour alone: a word or an icon goes with it.
- The muṣḥaf tajweed palette (`--t-*`) is its own family with fixed meanings; it is checked against the page and
  cards but never re-tinted.

About 60% sand, 30% teal, 10% gold on a screen.

### Roles (light and dark)

Light uses the dark tones for text and the light tones for fills; dark mode reverses it. One sand family serves both.

| Role | Light | Dark | Use |
|---|---|---|---|
| `background` | `#f8f3eb` sand 96 | `#16130d` sand 6 | the page (canvas), behind everything |
| `surface` | `#f8f3eb` sand 96 | `#16130d` sand 6 | = background (page surface) |
| `surface-container-lowest` | `#ffffff` white | `#1e1c16` sand 10 | cards, sheets, inputs |
| `surface-container-low` | `#f2eee5` sand 94 | `#222019` sand 12 | hover on cards, the desktop side rail |
| `surface-container` | `#ece8df` sand 92 | `#2d2a23` sand 17 | tiles, insets, example panels, icon discs, segmented track, chips |
| `surface-container-high` | `#e7e2da` sand 90 | `#38352e` sand 22 | pressed; disabled filled button |
| `surface-container-highest` | `#dedad1` sand 87 | `#3f3b35` sand 25 | rails, tracks, inactive dots |
| `on-surface` | `#1e1c16` sand 10 | `#ece8df` sand 92 | ink: titles and body |
| `on-surface-variant` | `#4a4740` sand 30 | `#cac7be` sand 80 | muted ink: second lines, meta |
| `outline` | `#625e57` sand 40 | `#aeaba3` sand 70 | small labels, inactive icons, input borders |
| `outline-variant` | `#dedad1` sand 87 | `#3f3b35` sand 25 | 1px hairlines, card borders |
| `inverse-surface` | `#34302a` sand 20 | `#e7e2da` sand 90 | inverse panel (dark strip on light, light on dark) |
| `inverse-on-surface` | `#f5f1e8` sand 95 | `#34302a` sand 20 | text on inverse |
| `primary` | `#004f46` Dusky Green | `#62c6bf` Venice Green | teal text, icons, links, focus ring, current tab |
| `primary-fill` | `#004f46` Dusky Green | `#26695f` teal 40 | teal fill behind white (primary buttons, play) |
| `primary-hover` | `#00433c` teal 25 | `#418177` teal 50 | hover on primary-fill |
| `on-primary` | `#ffffff` white | `#ffffff` white | text on primary-fill; the white button on a teal banner |
| `primary-container` | `#daf4ee` teal 94 | `#013831` teal 20 | current tab pill, chosen segment, selected row |
| `on-primary-container` | `#004f46` Dusky Green | `#62c6bf` Venice Green | text on primary-container |
| `secondary` | `#765b06` gold 40 | `#e2b540` Yellow Ocher | gold text (eyebrows, Hijri date, riwayah) |
| `gold` | `#957200` gold 50 | `#e2b540` Yellow Ocher | gold graphics: ornaments, ring of the current step, dots, callout edge |
| `on-secondary` | `#ffffff` white | `#251a00` gold 10 | text on a gold fill |
| `secondary-container` | `#fde09a` gold 90 | `#4c3901` gold 25 | gold chips (unit, in progress) |
| `on-secondary-container` | `#4c3901` gold 25 | `#fde09a` gold 90 | text on secondary-container |
| `focus-ink` | `#004f46` Dusky Green | `#62c6bf` Venice Green | the lesson focus letter |
| `focus-bg` | `#daf4ee` teal 94 | `#013831` teal 20 | behind the focus letter |
| `error` | `#a62c37` Carmine Red | `#ffb3b2` error 80 | errors, destructive |
| `on-error` | `#ffffff` white | `#680014` error 20 | text on error |
| `error-container` | `#ffe9e8` error 94 | `#8e1024` error 30 | error banners |
| `on-error-container` | `#7d021b` error 25 | `#ffdad9` error 90 | text on error-container |
| `success` | `#366a35` success 40 | `#9dd59a` success 80 | done, correct |
| `on-success` | `#ffffff` white | `#003904` success 20 | text on success |
| `success-container` | `#ddf4dc` success 94 | `#354c34` success 30, half chroma | done chips |
| `on-success-container` | `#0f4512` success 25 | `#b8f0b5` success 90 | text on success-container |

Shadcn names in `app.css` (`card`, `muted`, `border`, `ring`, `destructive` …) are aliases of these roles.

### Contrast

Text ≥ 4.5:1 and graphics ≥ 3:1 on every surface they sit on: 161 pairs, checked by `node scripts/palette.mjs
--contrast` and `src/styles/tokens.test.ts`. One recorded exception: the dark card hairline (`outline-variant` on the
page) is 1.67:1, Muqim's value, kept on 2026-12-01 (docs/18 had 1.85); the test guards ≥ 1.65.

Tiles, insets and icon discs that sit on a card use `surface-container`, never `surface-container-low` (1.05:1 on a
dark card).

## Type

Families: **Inter** (Latin UI), **Noto Sans Arabic** (Arabic UI), **Noto Naskh Arabic** (Arabic titles, rule and surah
names), **Amiri Quran** with Amiri and Naskh as fallbacks (Quran text only; a mark and its letter come from one
font). Inter and both Noto faces are variable: set weight with `weight()` on mobile so the axis follows.

The UI face follows the language; Arabic is never below 14 px.

| Role | English | Arabic UI | Weight | Use |
|---|---|---|---|---|
| `caption` | 11/16 | 14/20 | 400 | footnotes, tab sublabels |
| `label` | 12/18, +0.02em | 14/22 | 500 | chips, eyebrows (caps in English), meta |
| `body-md` | 14/22 | 16/28 | 400 | body |
| `body-lg` | 16/26 | 18/30 | 400 | lead lines, list titles |
| `headline-md` | 20/28, −0.01em | 20/32 | 600 | card titles |
| `headline-lg` | 24/32, −0.02em (30/38 from 640 px) | 24/38 (30 from 640 px) | 600 | page titles |
| `arabic-label` | 14/22 | 14/22 | 500 | Arabic beside English |
| `arabic-body` | 16/28 | 16/28 | 400 | Arabic paragraphs in English pages |
| `arabic-headline` | Naskh 22/34 (28/42 from 640 px) | same | 700 | rule and surah names |
| `quran` | Amiri Quran 28, line 2.05 (36 from 640 px) | same | 400 | verses |

Display sizes the screens still set directly (to become roles): Naskh 22 px for the brand and topic titles; Quran
24–36 px for the focus word and the drill letter; 30–44 px for the rule card title. Keep to these values.

Text rules: headings balance their lines, web paragraphs use `text-wrap: pretty`. A Latin run inside Arabic and an
Arabic run inside English are isolated (`<T>` / `bidi()`), keep their name whole across `/` and `-`, and equations
(`رَبِّ = رَبْ + بِ`) never break at `=` or `+`. A separator dot travels with the item after it. Counts next to Arabic
words go in brackets (`متمكّن (٠)`): a dot beside ٠ reads as two zeros. Digits are Arabic-Indic in the Arabic UI and
Western in English (`digits()`), Quran references always Arabic-Indic.

## Spacing

| Token | Value | Use |
|---|---|---|
| `space-xs` | 4 | icon to label, chip gaps |
| `space-sm` | 8 | within a row |
| `space-md` | 16 | card padding, between rows |
| `space-lg` | 24 | between sections |
| `space-xl` | 40 | page top and bottom |
| `gutter` | 16 | page side margin on phones |
| `gutter-md` / `gutter-lg` | 32 / 56 | tablet / desktop margins |
| `target` | 48 | every tap target, at least |

Content widths (web): 480 (tab bar), 560 (onboarding, recovery), 640 (lesson, review), 680–760 (reading pages), 1120
(desktop grid). Cards stack with `space-md`; sections with `space-lg`.

## Radius

| Token | Value | Use |
|---|---|---|
| `card` | 18 | cards, panels, sheets |
| `control` | 14 | buttons, inputs, tiles, callouts |
| segment | 10 (12 small) | a segment inside its 14 px track |
| full | 9999 | chips, pills, step dots, round buttons |
| fine | 2–6 | progress bars, focus-letter highlight, checkboxes |

## Heights

| Element | Height |
|---|---|
| Top bar | 64 |
| Tab bar | 72 (+ safe area) |
| Button | 48 (small 44, large 52) |
| Input, select | 44–48 |
| Segmented control | 48 (small 40, segments 36 with an outset hit area to 48) |
| Chip | 28–32 |
| Play button | 56 in a lesson, 64 in Listen |
| List row | ≥ 64 with a second line, ≥ 48 single |
| Step node | 32 (ring 1.5 px) |

## Depth

Depth comes from tone and hairlines, not shadows.

- Page `background` → cards `surface-container-lowest` with a 1 px `outline-variant` border → tiles `surface-container`.
- One resting shadow, `shadow-card` (`0 4 20 −2`, ink at 5%; black at 30% in dark), on what floats (the lesson
  stepper, round play buttons). `shadow-bar` above the bottom bar, `shadow-top` under the
  top bar with its hairline.
- Mobile never uses Material `elevation` (its black shadow draws a ring in dark mode): use the token shadows.
- Focus: a 2 px `primary` outline offset 2 px, never a blur ring.
- Scrim: ink at 50% (black at 60% in dark).

## Ornament

- **Gold divider** under page titles: two 1 px gold rules and a small filled star.
- **۞** in gold above a page title when it has no eyebrow; between the two halves of a mutun bayt.
- **Ayah brackets** ﴿ ﴾ and verse numbers in gold.
- **Callout**: a 2 px gold edge on the start side.
- **Current step or day**: a gold ring (1.5–2 px) and gold pip; done is a teal fill with a white check.
- **Separator**: a 4 px gold dot (`Sep`), never the "·" character.
- Hairlines are 1 px `outline-variant`; the path spine is 1.5 px.
- Letter-spacing: English caps eyebrows +0.08em (`tracking-wider`); Arabic never letter-spaced.

## Motion

Short and quiet; nothing loops for attention. `prefers-reduced-motion` turns every animation and transition off (web
`app.css`; mobile follows the platform setting).

| What | Duration | Curve | Where |
|---|---|---|---|
| Colour, background, hover | 150 ms | `cubic-bezier(0.4, 0, 0.2, 1)` (Tailwind default) | web `transition-colors` |
| Press | instant scale to 0.95–0.99 | same | play buttons, buttons |
| Fold chevron, fades | 150 ms | linear (Flutter default) | `AnimatedRotation`, `AnimatedOpacity` |
| Scroll an item into view | 250 ms | ease | Rules topic, unit lesson |
| Dialog, sheet | 200–500 ms in, out | tw-animate-css defaults | `ui/dialog`, `ui/sheet` |
| Loading | `animate-pulse` | — | play button while audio loads, skeletons |
| Progress bars | width transition | default | review, downloads |
| Audio | 120 ms padding after an ayah; 600 ms between reciter and take; 700 ms between loops | — | `player.dart`, `compare.dart`, `study.dart` |

## Haptics

None. A gentle haptic on a correct answer was proposed (docs/11 C1) and set aside: it conflicts with the
no-feedback-effects rule (docs/03 §1). Add one only through Stitch and this file.

## States

Every screen is designed in each state it can reach, each as its own Stitch screen.

| State | What the learner sees |
|---|---|
| Normal | the screen with real data |
| First run | onboarding in three steps (Welcome, Reading check, How it works) ending in "Start lesson 1"; then Today with lesson 1 and no review |
| Loading | the page with its text; a pulsing play button or a skeleton where audio or remote data is coming; never a blank page |
| Empty | `EmptyState`: an icon disc, one line on what will appear, and the action that fills it ("Nothing to review yet. It starts with your first lesson.") |
| Offline | text works; audio shows "Audio needs a connection. The text is here; recording still works." Downloaded audio plays |
| Permission denied | microphone: "Recording is off." and where to turn it on; the rest of the step still works |
| Error | unreadable saved data opens Recovery (download my data, reload, restore, start over), never a fresh welcome; a failed save shows a banner |

Locked lessons show a dashed card with why and when they open, and a way to read the card meanwhile.

## Navigation

- **Tabs** (bottom bar on phones, side rail from `lg` on the web): Today · Rules · Teacher (web) · Path. Each tab shows
  its English and Arabic name; the current one is teal on a teal-container pill.
- **Top bar**: brand or page title, Help and Settings.
- **Lesson** (`#/learn/:id`): full screen with Close, the step bar (Hear · Learn · Say · Check · Recite), and one primary
  action pinned in the bottom bar.
- **Review**, **Listen**, **Unit**, **Rule card**, **Mutun**, **Resources**, **Settings**, **Guide** open over the tabs
  with a back arrow.
- Routes are hash routes (`src/app/router.ts`, mirrored in `mobile/lib/app/router.dart`).
- The Listen player's Next and Prev follow the Quran's direction (Next on the left) in both languages.
