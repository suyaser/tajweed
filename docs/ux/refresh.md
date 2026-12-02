# Refresh — UX brief

Status: approved 2026-12-02 (scope "do the refresh and 1 to 9", frames "approved, build the full matrix and code"); built   ·
Figma: page **Refresh** (approval drafts), page **Refreshed screens** (the 180-frame matrix) in "Tajweed Path"   ·   Source: the design review (Stitch vs shipped, ux-critic), 2026-12-02

## Goal
Keep Sand & Ink (palette, type, ornament, copy) and fix how the screens are composed: each screen leads to one thing,
the Quran text comes first, and gold goes back to ornament.

## Out of scope
New colours, fonts or radii; streaks, scores, levels or profiles from Stitch; content and copy changes beyond the
labels named here; the lesson's step logic (what a step asks before Next opens) stays as it is.

## Decisions, item by item

1. **One main action per screen.** Exactly one filled teal control on a screen at a time.
   - Today: the course card's button (Start / Continue lesson, or Recite the finale). Review is a row with its count
     on it ("Review · 16 due"), not a second button.
   - Lesson steps: while a step still needs something, the thing to do is the teal one (Play on Hear, Record on Say,
     a word on Find) and the bottom button is the outlined secondary with the hint above it; once the step is
     satisfied, the bottom button turns filled teal. No grey disabled primary. Find drops "(0 picked)".
   - Welcome: the language choice, then Begin, both on the first screen at 375 × 812.
   - Path: the next lesson is the first row of the open unit, with the filled button.
   - Review: "Start review" under the list of what is due.
2. **Lesson chrome.** One 56 px header row: Close at the start, "Lesson 17 of 58" eyebrow over the Arabic name
   (Naskh 22) in the middle, the Rule book as an icon button at the end. The English gloss moves under the instruction
   in English only. The step bar loses its card and shadow (nodes on the page, current one labelled, others labelled
   in `caption`). The instruction is one plain `body-lg` line, no tinted box, no gold disc. Target: the example card
   starts at ≤ 220 px on a 375 × 812 phone (now ~430).
3. **Gold back to ornament.** The Rule chip becomes an outlined icon button (teal icon). "Listen for" becomes the
   DESIGN callout: `surface-container` with a 2 px gold start edge, not a gold fill. "Not backed up" moves into
   Settings' Account group as a plain row with an icon and a word, not the page's first item. The instruction loses
   its gold icon disc.
4. **Fewer cards, none nested.** Today: course card, one "Also today" card with rows (Review, Practice, Teacher when
   near), the week. The install nudge is one dismissible line, not a card. The finale has no inset. Recite: one card,
   sections split by hairlines; Compare shows only after a take exists. Rule page: one card per idea, Remember as a
   callout. Learn: no tray inside a card.
5. **Learn shows before it tells.** Learn opens with the rule's letters as `LetterTile`s, the count as `CountBeats`,
   and a two-case panel (where it applies / where it does not) with one example each; the prose shrinks to two
   lines; Common mistakes list the Arabic example on its own line with the English under it.
6. **Desktop uses its space** (1440). Today: course card and Also today in the main column, week and the day's verse
   beside it. Lesson: everything, step bar included, in the 640 column; the bottom bar matches the column.
   Review: the rail, and the due list in the 640 column.
7. **Arabic first.** In the English UI page headings are English only (the tabs keep both names); Arabic appears
   where it is the subject (rule and surah names). The focus highlight is one box behind the whole focus letters with
   room above and below for the marks. Mixed lines put the Arabic run on its own line when it is longer than a word.
   The date line is short: weekday and Hijri date (the Gregorian date in `label` under it).
8. **Quiet locked and done.** A locked unit is one dashed row: name and "Opens after unit n", no chevron. A finished
   unit collapses to one row with a check. Review with nothing due shows `EmptyState`: "Nothing to review yet. It
   starts with your first lesson." with "Today's lesson" as its action.
9. **Quran on Today.** The course card shows the lesson's example ayah fragment (`text-verse-inline`) with its
   reference, above the button.

## Picks made while drawing (2026-12-02)
- **Say:** while no take exists, Record (the error-red record button, DESIGN) is the action and the bottom bar is
  secondary; after a take the bar holds "Sounds the same" (primary) over "Not yet" (secondary), full width, so neither
  label wraps. Play stays teal on every lesson step: it is where each step starts.
- **Date line (item 7):** on phones the page header is the start-aligned one desktop already uses (no ۞, no divider
  under "Today"); the weekday with the Gregorian date, then the Hijri date in gold, on one line.
- **Today's verse (item 9)** is the lesson's anchor example with its focus marked, not a separate card.
- **Focus highlight (item 7):** the word is split at the focus run with zero-width joiners, so the letters stay joined
  and the box sits behind the focus run only, marks inside it.
- **EmptyState:** its action is now the primary button (it was secondary), everywhere.
- **New library components:** StepNode, StepBar, LessonHeader, PlayButton, LetterTile, CountBeats, WordTile,
  RecordButton, LockedUnit; nine icons (headphones, visibility, fact_check, verified, mic, speed, repeat, bookmark,
  lock). Each goes into `design/component-map.json` with its code twin when built.
- **New Arabic strings** (await the owner's proofread): «أيضًا اليوم»، «تُفتح بعد الوحدة {n}»، «التالي: الدرس {n}»،
  «الدروس السابقة ({n})»، «مستحقة اليوم»، «ابدأ المراجعة»، «درس اليوم»، «لم تُحفظ نسخة بعد. احفظ ملفًا من «بياناتك».»،
  «سُجّلت تلاوتك. اضغط لتسمعها.»، «التالي: ردّد», and the Learn card headings «الغنة تتبع الحرف الذي بعدها».

## Parity at hand-off (2026-12-02)
Web: **156/156** scored frames ≥ 95. Flutter: **75/96** ≥ 95; the owner accepted the Flutter gap for now (below).
36 web and 24 Flutter frames are states reached only by tapping (Hear after playing, Say after a take, Find with words
picked): `parity.mjs` skips them and they were checked by eye.

### TODO (future work): Flutter parity to ≥ 95
Flutter drifted from the frames (which match the shipped web) in small ways; each page below needs Flutter brought to the
web, then `PARITY=1 flutter test tool/screens_test.dart` and `PARITY_PLATFORM=mobile node --env-file=.env.local
scripts/parity.mjs <page>`. Final run (page: frames below 95 of 8, lowest):
- path 8 (82.7): the frame wraps «الوحدة ١: سورة الناس» where Flutter doesn't, shifting the rest; RTL progress fill
  direction; Naskh titles drawn in Amiri in Figma; the Teacher tab.
- rules 5 (92.7; frames from before the refresh), lesson-learn 4 (90.9, 768), lesson-say 2 (94.6, dark),
  settings 1 (94.4, dark 768) and today 1 (94.5, dark 375): what is left is mostly the Teacher tab and install note.
- Passing: hear, find, recite, review (normal and empty), welcome.
- By design, not to fix: Flutter has no Teacher tab and no account section. Where that is the last gap, draw
  Flutter-specific frames (a three-tab TabBar variant) rather than change the app.

## States
Per page as already shipped (docs/DESIGN.md States). New frames in this refresh: Review empty; lesson step before
and after it is satisfied (Hear, Find, Say).

## Responsive
375 and 768 (tab bar), 1440 (rail, web). Approval frames: 375 light Arabic for each screen, 375 English for the
lesson header and Today, 1440 for Today, Say and Review. After approval: the full matrix (light/dark × ar/en × widths)
per page, then code, then `/parity-check`.

## Success criteria
On 375 × 812: the lesson's word and Today's main button are visible without scrolling; one filled teal control per
screen; no gold fill used as a button or notice; no card inside a card; nothing overflows at 200% text; parity ≥ 95.
