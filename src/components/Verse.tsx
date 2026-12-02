import { Fragment, memo, useCallback, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { ColourKey, Verse } from '../core/types'
import { surahName } from '../quran'
import { BASMALA_PREFIX } from '../quran/data'
import { arDigits } from './bidi'
import { isAr, t } from '../i18n'
import { cn } from '@/lib/utils'
import { Icon } from '@/components/ui/icon'
import { Sep, WordTile } from '@/components/kit'

// Tailwind styling (docs/13), set once on the text block: words (.w), the focus highlight (mark.focus) and pause marks
// keep their plain class names (other screens and tests hook on them).
const TEXT = cn(
  'verse-text min-w-0 font-quran text-start break-words text-on-surface',
  '[&_.w]:rounded-mark [&_.w]:transition-colors',
  '[&_.w[role=button]]:cursor-pointer [&_.w[role=button]]:py-[0.15em] [&_.w[role=button]]:focus-visible:outline-offset-0',
  '[&_.w[data-mark=lamp]]:bg-secondary-container',
  '[&_.w[data-mark=lamp-dotted]]:bg-transparent [&_.w[data-mark=lamp-dotted]]:outline-2 [&_.w[data-mark=lamp-dotted]]:outline-dotted [&_.w[data-mark=lamp-dotted]]:outline-gold',
  '[&_.w[data-mark=ring]]:bg-focus-bg [&_.w[data-mark=ring]]:shadow-[0_0_0_2px_var(--color-focus-ink)]',
  '[&_.w[data-mark=found]]:bg-success-container [&_.w[data-mark=found]]:shadow-[0_0_0_2px_var(--color-success)]',
  '[&_.w[data-mark=missed]]:outline-2 [&_.w[data-mark=missed]]:outline-offset-1 [&_.w[data-mark=missed]]:outline-dashed [&_.w[data-mark=missed]]:outline-gold',
  '[&_.w[data-mark=wrong]]:outline-2 [&_.w[data-mark=wrong]]:outline-offset-1 [&_.w[data-mark=wrong]]:outline-dotted [&_.w[data-mark=wrong]]:outline-outline',
  '[&_mark.focus]:rounded-mark [&_mark.focus]:bg-focus-bg [&_mark.focus]:shadow-[0.12em_0_0_var(--color-focus-bg),-0.12em_0_0_var(--color-focus-bg)]',
  '[&_mark.focus[data-js]]:rounded-s-none [&_mark.focus[data-je]]:rounded-e-none [&_mark.focus]:[box-decoration-break:clone] [&_mark.focus]:text-focus-ink [&_mark.focus]:[-webkit-text-stroke:0.025em_currentColor]',
  '[&_.pause]:text-[0.8em] [&_.pause]:text-secondary [&_.br]:text-[0.85em] [&_.br]:text-gold',
)
/** Find: each tappable word a WordTile. */
const CHIPS = 'flex flex-wrap items-center gap-space-sm'
/** Find results: a labelled badge under the word (in the flow, so nothing is clipped; never over the Quran text). */
const BADGE: Partial<Record<WordMark, { icon: string; label: string; cls: string }>> = {
  found: { icon: 'check', label: 'Found', cls: 'bg-success-container text-on-success-container' },
  missed: { icon: 'error', label: 'Missed', cls: 'bg-secondary-container text-on-secondary-container' },
  wrong: { icon: 'close', label: 'Not this one', cls: 'bg-surface-container-high text-on-surface-variant' },
}
function MarkBadge({ mark }: { mark: WordMark }) {
  const b = BADGE[mark]!
  return (
    <span aria-hidden lang={isAr ? 'ar' : 'en'} dir={isAr ? 'rtl' : 'ltr'}
      className={cn('mx-auto mt-space-2xs mb-space-xs flex w-fit items-center gap-space-2xs rounded-full ps-space-xs pe-space-sm text-label leading-6 font-semibold whitespace-nowrap', b.cls)}>
      <Icon name={b.icon} size={14} />{t(b.label)}
    </span>
  )
}
const SIZE = {
  inline: 'text-verse-inline',
  read: 'text-verse-read',
  focus: 'text-verse-focus text-center',
} as const
const AYAH_END = 'ayah-end inline-grid min-h-12 min-w-12 place-items-center border-0 bg-transparent px-space-2xs font-quran text-[0.85em] leading-none text-gold'

/** A run of verse text; `colour` set = a tajweed rule from a named source (design §1.2). */
export interface TajweedSegment { text: string; colour?: ColourKey | null }
export type WordMark = 'lamp' | 'lamp-dotted' | 'ring' | 'found' | 'missed' | 'wrong'

/** A pause (waqf/sakt) or sajdah mark after a 1-based word (Verse.marks). */
export type PauseMark = NonNullable<Verse['marks']>[number]

const PAUSE_LABEL: Record<string, string> = {
  'ۖ': 'pause mark: continuing is better', 'ۗ': 'pause mark: stopping is better', 'ۘ': 'pause mark: stop',
  'ۙ': 'pause mark: do not stop', 'ۚ': 'pause mark: stopping allowed', 'ۛ': 'pause mark: stop at one of the pair',
  'ۜ': 'pause mark: sakt', '۩': 'prostration mark',
}

/** Tanzil 1:1 verbatim (the basmala removed from ayah 1 of the other surahs). */
const BASMALA = BASMALA_PREFIX.trim()

/** Surah title, and the basmala line for every surah except الفاتحة (its ayah 1) and التوبة (none). Not a numbered ayah. */
export function SurahOpening({ surah }: { surah: number }) {
  return (
    <span className="surah-open mt-space-sm mb-space-xs block text-center text-on-surface [&>span]:block [&>[role=heading]]:border-y [&>[role=heading]]:border-secondary-container [&>[role=heading]]:py-space-2xs [&>[role=heading]]:text-naskh-18 [&>[role=heading]]:leading-[1.6] [&>[role=heading]]:font-bold [&>[role=heading]]:text-secondary">
      <span className="surah-name" role="heading" aria-level={3}>سورة {surahName(surah)}</span>
      {surah !== 1 && surah !== 9 && (
        <span className="basmala">
          <span className="br" aria-hidden="true">﴿</span> {BASMALA} <span className="br" aria-hidden="true">﴾</span>
        </span>
      )}
    </span>
  )
}

const MARK_LABEL: Record<WordMark, string> = {
  lamp: 'playing', 'lamp-dotted': 'playing', ring: 'marked', found: 'found', missed: 'missed', wrong: 'not this rule',
}

/** Split segments on spaces into words, keeping colour runs that start or end mid-word. */
export function toWords(segments: TajweedSegment[]): TajweedSegment[][] {
  const words: TajweedSegment[][] = [[]]
  for (const seg of segments)
    seg.text.split(' ').forEach((part, i) => {
      if (i > 0) words.push([])
      if (part) words[words.length - 1].push({ text: part, colour: seg.colour })
    })
  return words.filter((w) => w.length)
}

interface WordTokenProps {
  parts: TajweedSegment[]
  mark?: WordMark
  tajweed?: boolean
  isolate?: ColourKey | null
  onTap?: () => void
  tabbable?: boolean
  /** Highlight only these UTF-16 offsets [start, end) of the word (focusText); `js` / `je`: the highlight goes on
   *  from the word before / into the word after (one box over the whole focus run). */
  q?: [number, number, boolean?, boolean?]
  /** Tappable word drawn as a WordTile (Find). */
  chip?: boolean
}

const ZWJ = '\u200d'
const MARK = /\p{M}/u
/**
 * `text` starting at word offset `off`, with the part inside `q` wrapped in the focus highlight. A cut inside the word
 * gets a zero-width joiner on both sides, so the letters keep their joined forms across the box; a cut never parts a
 * letter from its marks.
 */
function underline(text: string, off: number, q?: WordTokenProps['q']): ReactNode {
  let a = q ? Math.max(0, q[0] - off) : 0, b = q ? Math.min(text.length, q[1] - off) : 0
  if (a >= b) return text
  while (a > 0 && MARK.test(text[a])) a--
  while (b < text.length && MARK.test(text[b])) b++
  const za = a > 0 ? ZWJ : '', zb = b < text.length ? ZWJ : ''
  return (
    <>{text.slice(0, a) + za}<mark className="focus" data-js={(a === 0 && q?.[2]) || undefined} data-je={(b === text.length && q?.[3]) || undefined}>
      {za + text.slice(a, b) + zb}</mark>{zb + text.slice(b)}</>
  )
}

export function WordToken({ parts, mark, tajweed = true, isolate, onTap, tabbable, q, chip }: WordTokenProps) {
  const word = parts.map((p) => p.text).join('')
  let off = 0
  // Uncoloured words get one highlight over the whole substring: a highlight per segment cut a letter off from its
  // vowel mark where segments meet (the tanween of بَرَآءَةٌ vanished).
  const coloured = tajweed && parts.some((p) => p.colour && (!isolate || isolate === p.colour))
  const inner = !coloured ? underline(word, 0, q) : parts.map((p, i) => {
    const t = underline(p.text, off, q)
    off += p.text.length
    return p.colour && tajweed && (!isolate || isolate === p.colour) ? (
      <span key={i} className={`tj tj-${p.colour}${isolate ? ' tj-iso' : ''}`} data-rule={p.colour}>{t}</span>
    ) : (
      <Fragment key={i}>{t}</Fragment>
    )
  })
  const badge = mark && BADGE[mark] && <MarkBadge mark={mark} />
  if (!onTap) return <span className="w" data-mark={mark}>{inner}{badge}</span>
  if (chip) return (
    <WordTile picked={mark === 'ring'} className="w flex-col" data-w="" data-mark={mark === 'ring' ? undefined : mark} role="button" tabIndex={tabbable ? 0 : -1}
      aria-pressed={mark === 'ring'} aria-label={mark && mark !== 'ring' ? `${word}${t(', ')}${t(MARK_LABEL[mark])}` : word} onClick={onTap}>
      {inner}{badge}
    </WordTile>
  )
  return (
    <span
      className="w"
      data-w=""
      data-mark={mark}
      role="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={mark ? `${word}${t(', ')}${t(MARK_LABEL[mark])}` : word}
      onClick={onTap}
    >
      {inner}{badge}
    </span>
  )
}

/** Roving tabindex over [data-w] words (design §7.1): ← next (RTL), → previous, Enter taps, Esc leaves. */
function roving(e: KeyboardEvent<HTMLElement>) {
  const ws = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-w]')]
  const i = ws.indexOf(document.activeElement as HTMLElement)
  if (i < 0) return
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ws[i].click(); return }
  if (e.key === 'Escape') { ws[i].blur(); return }
  const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0
  if (!d) return
  e.preventDefault()
  const next = ws[Math.max(0, Math.min(ws.length - 1, i + d))]
  ws[i].tabIndex = -1
  next.tabIndex = 0
  next.focus()
}

const join = (xs: ReactNode[]) => xs.flatMap((x, i) => (i ? [' ', x] : [x]))

interface WordsOpts {
  tajweed: boolean
  isolate?: ColourKey | null
  current?: number
  marks?: Record<number, WordMark>
  onWord?: (word: number, text: string) => void
  tabStop?: number
  pauses?: PauseMark[]
  q?: Record<number, NonNullable<WordTokenProps['q']>>
  chip?: boolean
}

function tokens(segments: TajweedSegment[], o: WordsOpts, keyPrefix = '') {
  return toWords(segments).map((parts, i) => {
    const n = i + 1
    const ps = o.pauses?.filter((p) => p.after === n)
    const tok = (
      <WordToken
        key={keyPrefix + n}
        q={o.q?.[n]}
        parts={parts}
        mark={o.marks?.[n] ?? (o.current === n ? 'lamp' : undefined)}
        tajweed={o.tajweed}
        isolate={o.isolate}
        tabbable={o.onWord && n === (o.tabStop ?? 1)}
        chip={o.chip}
        onTap={o.onWord && (() => o.onWord!(n, parts.map((p) => p.text).join('')))}
      />
    )
    if (!ps?.length) return tok
    // NBSP: the mark is a combining sign shown on its own (as Tanzil writes it) and must not wrap away from its word.
    const pause = ps.map((p, j) => <span key={j} className="pause" role="img" aria-label={t(PAUSE_LABEL[p.mark] ?? 'pause mark')}>{'\u00a0' + p.mark}</span>)
    // a WordTile keeps its pause mark beside it (one flex item)
    return o.chip ? <span key={keyPrefix + n} className="inline-flex items-center">{tok}{pause}</span> : <Fragment key={keyPrefix + n}>{tok}{pause}</Fragment>
  })
}

/** Offsets of the first `text` inside words from..to (1-based), per word; undefined when not found. */
function focusRanges(segments: TajweedSegment[], [from, to]: [number, number], text: string) {
  const words = toWords(segments).slice(from - 1, to).map((w) => w.map((p) => p.text).join(''))
  const i = words.join(' ').indexOf(text)
  if (i < 0 || !text) return undefined
  const q: Record<number, [number, number, boolean, boolean]> = {}
  let off = 0
  words.forEach((w, k) => {
    const a = Math.max(i, off), b = Math.min(i + text.length, off + w.length)
    if (a < b) q[from + k] = [a - off, b - off, false, false]
    off += w.length + 1
  })
  // the run crosses a space: the words on either side join one box
  for (const n of Object.keys(q).map(Number)) { if (q[n + 1]) { q[n][3] = true; q[n + 1][2] = true } }
  return q
}

export interface VerseBlockProps {
  /** Plain Uthmani text, or `segments` when tajweed colours are known. */
  text?: string
  segments?: TajweedSegment[]
  /** Caption: surah name + Arabic-Indic ayah, e.g. 'العصر ٢'. */
  reference?: string
  size?: 'inline' | 'read' | 'focus'
  /** Show tajweed colours from segments (default true). Quiz prompts pass false. */
  tajweed?: boolean
  /** 1-based inclusive word range: neutral focus highlight, never a tajweed hue. */
  focus?: [number, number]
  /** Highlight only this substring (first occurrence inside `focus`); whole focus words if not found. */
  focusText?: string
  /** Pause / sajdah marks (Verse.marks), shown after their word. */
  pauses?: PauseMark[]
  /** Set when the text is a whole ayah: ayah 1 gets the surah title and basmala above it. */
  verseKey?: string
  /** 1-based word now playing: lamp. */
  current?: number
  marks?: Record<number, WordMark>
  /** Legend isolate: only this rule keeps its colour, underlined. */
  isolate?: ColourKey | null
  onWord?: (word: number, text: string) => void
  stopping?: boolean
  /** ▶ / › controls placed in the caption. */
  actions?: ReactNode
  /** Tappable words (`onWord`) drawn as chips. */
  chips?: boolean
  /** The ayah brackets ﴿ ﴾ around the text (default on; off for a lone example word). */
  brackets?: boolean
}

export function VerseBlock({
  text = '', segments, reference, size = 'inline', tajweed = true, focus, focusText, pauses, verseKey, current, marks, isolate, onWord, stopping, actions, chips, brackets = true,
}: VerseBlockProps) {
  const capId = useId()
  const segs = segments ?? [{ text }]
  const q = focus && focusText ? focusRanges(segs, focus, focusText) : undefined
  const toks = tokens(segs, { tajweed, isolate, current, marks, onWord, tabStop: current ?? focus?.[0], pauses, q, chip: chips })
  // between two highlighted words the space is highlighted too
  const joinQ = (xs: ReactNode[]) => xs.flatMap((x, i) => (i ? [q?.[i]?.[3] ? <mark key={`g${i}`} className="focus" data-js data-je> </mark> : ' ', x] : [x]))
  const [surah, ayah] = (verseKey ?? '').split(':').map(Number)
  const body = focus && q
    ? [
        ...joinQ(toks.slice(0, focus[1])),
        <span key="q" className="sr-only">{t(' (highlighted: {x})', { x: focusText! })}</span>,
        focus[1] < toks.length ? ' ' : null,
        ...join(toks.slice(focus[1])),
      ]
    : focus
    ? [
        ...join(toks.slice(0, focus[0] - 1)),
        focus[0] > 1 ? ' ' : null,
        <mark key="q" className="focus">
          {join(toks.slice(focus[0] - 1, focus[1]))}
          <span className="sr-only">{t(' (highlighted)')}</span>
        </mark>,
        focus[1] < toks.length ? ' ' : null,
        ...join(toks.slice(focus[1])),
      ]
    : join(toks)
  const hasCaption = reference || stopping || actions
  return (
    <figure className={`verse verse-${size} m-0 grid min-w-0 gap-space-xs py-space-sm`} lang="ar" dir="rtl" data-isolate={isolate ?? undefined} aria-describedby={hasCaption ? capId : undefined}>
      {ayah === 1 && <SurahOpening surah={surah} />}
      <p className={cn(TEXT, SIZE[size], chips && CHIPS, !brackets && '[&_.br]:hidden')} onKeyDown={onWord ? roving : undefined}>
        {chips ? body : <><span className="br" aria-hidden="true">﴿</span>{'\u00A0'}{body}<span className="whitespace-nowrap">{'\u00A0'}<span className="br" aria-hidden="true">﴾</span></span></>}
      </p>
      {hasCaption && (
        <figcaption id={capId} className={cn('flex flex-wrap items-center gap-space-sm-plus text-caption text-on-surface-variant', size === 'focus' && 'justify-center')}>
          {stopping && <em className="stop rounded border border-current px-space-xs-plus text-label font-bold text-on-surface not-italic">◼ وقف{!isAr && <><Sep /><span lang="en" className="font-ui">stopping here</span></>}</em>}
          {reference && <span className="ref text-arabic-label text-on-surface-variant">{reference}</span>}
          {actions}
        </figcaption>
      )}
    </figure>
  )
}

/** `pauses`: pass Verse.marks. Ayah 1 (n === 1) gets the surah title and basmala before it. */
export interface PassageAyah { key: string; n: number; text?: string; segments?: TajweedSegment[]; pauses?: PauseMark[] }

export interface PassageProps {
  ayahs: PassageAyah[]
  size?: 'inline' | 'read' | 'focus'
  tajweed?: boolean
  currentAyah?: string
  current?: { key: string; word: number }
  /** keyed `${verseKey}/${word}` */
  marks?: Record<string, WordMark>
  isolate?: ColourKey | null
  onWord?: (key: string, word: number, text: string) => void
  onAyah?: (key: string) => void
}

/** Multi-ayah block with inline ayah-end markers ﴿٥﴾, each a tap target that seeks to that ayah. */
export function Passage({ ayahs, size = 'read', tajweed = false, currentAyah, current, marks, isolate, onWord, onAyah }: PassageProps) {
  // Stable callbacks so a lit-word change re-renders only the ayah it touches (M7).
  const cb = useRef({ onWord, onAyah })
  cb.current = { onWord, onAyah }
  const word = useCallback((k: string, w: number, t: string) => cb.current.onWord?.(k, w, t), [])
  const ayah = useCallback((k: string) => cb.current.onAyah?.(k), [])
  return (
    <div className={`verse verse-${size} passage m-0 grid min-w-0 gap-space-xs py-space-sm`} lang="ar" dir="rtl">
      <p className={cn(TEXT, SIZE[size], 'text-start')} onKeyDown={onWord ? roving : undefined}>
        {ayahs.map((a, ai) => (
          <Fragment key={a.key}>
          {a.n === 1 && <SurahOpening surah={+a.key.split(':')[0]} />}
          <AyahRun
            a={a} tajweed={tajweed} isolate={isolate} marks={marks}
            isCurrent={currentAyah === a.key}
            word={current?.key === a.key ? current.word : undefined}
            tabStop={(current ? current.key === a.key : ai === 0) ? (current?.word ?? 1) : -1}
            onWord={onWord && word} onAyah={onAyah && ayah}
          />
          </Fragment>
        ))}
      </p>
    </div>
  )
}

const AyahRun = memo(function AyahRun({ a, tajweed, isolate, marks, isCurrent, word, tabStop, onWord, onAyah }: {
  a: PassageAyah; tajweed: boolean; isolate?: ColourKey | null; marks?: Record<string, WordMark>
  isCurrent: boolean; word?: number; tabStop: number
  onWord?: (key: string, word: number, text: string) => void; onAyah?: (key: string) => void
}) {
  const m: Record<number, WordMark> = {}
  for (const [k, v] of Object.entries(marks ?? {})) if (k.startsWith(a.key + '/')) m[+k.slice(a.key.length + 1)] = v
  const toks = tokens(a.segments ?? [{ text: a.text ?? '' }], {
    tajweed, isolate, marks: m, current: word, tabStop, pauses: a.pauses,
    onWord: onWord && ((w, t) => onWord(a.key, w, t)),
  }, a.key + '/')
  const end = `﴿${arDigits(a.n)}﴾`
  return (
    <span className="ayah rounded-mark transition-colors data-[current]:bg-secondary-container/45" data-current={isCurrent || undefined}>
      {join(toks.slice(0, -1))}{toks.length > 1 && ' '}
      {/* the last word and its marker wrap together: ﴿٥﴾ never sits alone on a line (m17) */}
      <span className="whitespace-nowrap">
        {toks[toks.length - 1]}{'\u00A0'}
        {onAyah ? (
          <button type="button" className={AYAH_END} onClick={() => onAyah(a.key)} lang={isAr ? undefined : 'en'} aria-label={t('Ayah {n}', { n: a.n })}
>{end}</button>
        ) : (
          <span className={AYAH_END}>{end}</span>
        )}
      </span>{' '}
    </span>
  )
})
