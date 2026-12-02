import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { digits, isAr, t } from '@/i18n'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Chip } from './controls'
import type { ColourKey } from '@/core/types'

/** Lesson step → icon. */
export const STEP_ICONS = {
  hear: 'headphones', notice: 'visibility', learn: 'menu_book', say: 'record_voice_over', find: 'search', check: 'fact_check', recite: 'verified',
} as const
export type StepKey = keyof typeof STEP_ICONS

/* ---------------- LessonHeader ---------------- */

const roundBtn = 'grid size-target shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-surface-container'

/** The lesson's one header row: Close at the start, the eyebrow ("Lesson 17 of 58") over the Arabic name, and the
 *  Rule book at the end (an outlined icon button; `onRule` unset keeps its place empty so the title never shifts). */
export function LessonHeader({ eyebrow, title, onClose, onRule, className }: {
  eyebrow?: ReactNode; title: string; onClose: () => void; onRule?: () => void; className?: string
}) {
  return (
    <header className={cn('flex h-topbar items-center gap-space-xs px-space-sm', className)}>
      <button type="button" onClick={onClose} aria-label={t('Close')} className={cn(roundBtn, 'text-on-surface')}>
        <Icon name="close" size={20} />
      </button>
      <div className="flex min-w-0 flex-1 flex-col items-center text-center">
        {eyebrow && <p className="truncate text-label font-semibold tracking-wider text-secondary uppercase rtl:font-medium rtl:normal-case rtl:tracking-normal">{eyebrow}</p>}
        <h1 lang="ar" dir="rtl" tabIndex={-1} className="max-w-full truncate text-naskh-22 leading-[1.4] font-bold text-on-surface outline-none">{title}</h1>
      </div>
      {onRule
        ? <button type="button" onClick={onRule} aria-label={t('Rule')} className={cn(roundBtn, 'border border-outline-variant text-primary')}><Icon name="menu_book" size={20} /></button>
        : <span aria-hidden className="size-target shrink-0" />}
    </header>
  )
}

/* ---------------- StepNode, StepBar ---------------- */

/** `pending`: the step may not exist (still loading); drawn as `new`, not a button. */
export type StepState = 'current' | 'done' | 'visited' | 'new' | 'pending'

const NODE: Record<StepState, string> = {
  current: 'border-(length:--border-current) border-gold bg-primary-fill text-on-primary',
  done: 'bg-primary-fill text-on-primary',
  visited: 'border-(length:--border-ring) border-dashed border-gold bg-surface-container-lowest text-secondary',
  new: 'bg-surface-container-high text-outline',
  pending: 'bg-surface-container-high text-outline',
}
const NODE_LABEL: Record<StepState, string> = {
  current: 'font-bold text-primary', done: 'text-on-surface-variant', visited: 'text-on-surface-variant', new: 'text-outline', pending: 'text-outline',
}

/** One step on the step bar: a 32 node (done = teal + check; current = teal with the gold ring) over its name. */
export function StepNode({ icon, label, state, onClick, ariaLabel }: {
  icon: string; label: string; state: StepState; onClick?: () => void; ariaLabel?: string
}) {
  const body = (
    <>
      <span className={cn('grid size-step place-items-center rounded-full transition-colors', NODE[state])}>
        <Icon name={state === 'done' ? 'check' : icon} size={state === 'current' ? 18 : 16} />
      </span>
      <span aria-hidden={!!ariaLabel} className={cn('max-w-full truncate text-caption', NODE_LABEL[state])}>{label}</span>
    </>
  )
  const cls = 'relative z-10 flex min-h-target w-full min-w-target flex-col items-center gap-space-xs rounded-control pt-space-sm'
  return onClick && state !== 'pending'
    ? <button type="button" onClick={onClick} aria-current={state === 'current' ? 'step' : undefined} aria-label={ariaLabel}
        className={cn(cls, 'cursor-pointer hover:bg-surface-container-low')}>{body}</button>
    : <span className={cls} aria-label={ariaLabel}>{body}</span>
}

/** The lesson's steps on the page (no card): nodes on a hairline rail. ← / → move between them in visual order. */
export function StepBar({ steps, onGo, label }: {
  steps: { key: string; icon: string; label: string; state: StepState; ariaLabel?: string }[]; onGo: (key: string) => void; label: string
}) {
  const key = (e: KeyboardEvent<HTMLOListElement>) => {
    const d = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (isAr ? -1 : 1)
    if (!d) return
    const bs = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')]
    const at = bs.indexOf(document.activeElement as HTMLButtonElement)
    if (at < 0) return
    e.preventDefault()
    bs[Math.max(0, Math.min(bs.length - 1, at + d))].focus()
  }
  return (
    <nav aria-label={label}>
      <ol onKeyDown={key} className="relative flex items-start">
        <span aria-hidden className="absolute inset-x-6 top-6 h-(--border-ring) bg-surface-container-highest" />
        {steps.map(s => (
          <li key={s.key} data-state={s.state} className="flex min-w-0 flex-1 justify-center">
            <StepNode icon={s.icon} label={s.label} state={s.state} ariaLabel={s.ariaLabel} onClick={() => onGo(s.key)} />
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ---------------- ExampleCard ---------------- */

/** Pager dots: the current one is a wide pill, played ones teal. Buttons (44px) when `onPick` is given; examples past
 *  `reached` are disabled (the stepper only goes back, docs/10 §4.1). */
export function PagerDots({ index, total, onPick, reached = total - 1, played }: {
  index: number; total: number; onPick?: (i: number) => void; reached?: number; played?: (i: number) => boolean
}) {
  return (
    <div className="flex items-center">
      {Array.from({ length: total }, (_, i) => {
        const dot = <span className={cn('block h-1.5 rounded-full transition-all', i === index ? 'w-4 bg-primary' : played?.(i) ? 'w-1.5 bg-primary' : 'w-1.5 bg-surface-container-highest')} />
        return onPick ? (
          <button key={i} type="button" onClick={() => onPick(i)} disabled={i > reached} aria-current={i === index ? 'step' : undefined}
            aria-label={t('Example {n} of {m}', { n: i + 1, m: total }) + (played?.(i) ? t(', played') : '')}
            className={cn('grid h-11 cursor-pointer place-items-center disabled:cursor-default disabled:opacity-70', total > 5 ? 'w-8' : 'w-11')}>{dot}</button>
        ) : <span key={i} className="grid h-6 w-3 place-items-center">{dot}</span>
      })}
    </div>
  )
}

/**
 * One example (word or ayah) in a lesson step: eyebrow "Example 1 of 3" and the reference chip on one row, the big
 * content, then the controls. Prev / dots / next only when `onPick` is given (Recite's free list); the lesson steps
 * move on with the bottom bar.
 */
export function ExampleCard({ index, total, eyebrow, reference, children, controls, onPrev, onNext, onPick, reached, played, className }: {
  index: number; total: number; reference?: ReactNode; children: ReactNode; controls?: ReactNode
  /** Replaces the "Example 1 of 3" eyebrow (e.g. "Sound A"); false: none (the card sits under its own heading). */
  eyebrow?: ReactNode
  onPrev?: () => void; onNext?: () => void; onPick?: (i: number) => void; className?: string
  /** Last example reached (later dots are disabled) and which are played, for the pager dots. */
  reached?: number; played?: (i: number) => boolean
}) {
  const nav = 'grid size-target cursor-pointer place-items-center rounded-full transition-colors hover:bg-surface-container disabled:cursor-default disabled:opacity-30'
  const showEyebrow = eyebrow !== false && (eyebrow != null || total > 1)
  return (
    <article className={cn('flex flex-col gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest p-space-md', className)}>
      {(showEyebrow || reference) && (
        <header className="flex min-h-chip items-center justify-between gap-space-sm">
          {showEyebrow ? (
            <span className="text-label font-semibold tracking-wider text-secondary uppercase rtl:font-bold rtl:normal-case rtl:tracking-normal">
              {eyebrow ?? t('Example {n} of {total}', { n: index + 1, total })}
            </span>
          ) : <span />}
          {reference && <Chip tone="outline" icon="bookmark">{reference}</Chip>}
        </header>
      )}
      <div className="flex min-h-24 flex-col items-center justify-center gap-space-sm text-center">{children}</div>
      {controls}
      {total > 1 && onPick && (
        <footer className="-mx-space-sm -mb-space-sm flex items-center justify-between border-t border-outline-variant pt-space-xs">
          <button type="button" className={cn(nav, 'text-outline')} onClick={onPrev} disabled={!onPrev || index === 0} aria-label={t('Previous example')}>
            <Icon name="chevron_left" rtlFlip />
          </button>
          <PagerDots index={index} total={total} onPick={onPick} reached={reached} played={played} />
          <button type="button" className={cn(nav, 'text-primary')} onClick={onNext} disabled={!onNext || index === total - 1} aria-label={t('Next example')}>
            <Icon name="chevron_right" rtlFlip />
          </button>
        </footer>
      )}
    </article>
  )
}

/* ---------------- PlayButton, AudioControls ---------------- */

/** Round teal play / pause with shadow-card: 56 in a lesson, 64 in Listen. `label` names it for screen readers. */
export function PlayButton({ playing, loading, onClick, label, size = 'lesson', disabled, className }: {
  playing: boolean; loading?: boolean; onClick: () => void; label: string; size?: 'lesson' | 'listen'; disabled?: boolean; className?: string
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label}
      className={cn('grid shrink-0 cursor-pointer place-items-center rounded-full bg-primary-fill text-on-primary shadow-card transition-transform hover:bg-primary-hover active:scale-95 disabled:cursor-default disabled:opacity-50',
        size === 'listen' ? 'size-play-lg' : 'size-play', loading && 'animate-pulse', className)}>
      <Icon name={playing ? 'pause' : 'play_arrow'} size={size === 'listen' ? 32 : 28} fill />
    </button>
  )
}

const toggleOn = 'border-primary bg-primary-container text-on-primary-container hover:bg-primary-container'

/** Slower (a labelled button) · Play · Loop (an icon button), centred. All state lives in the caller. */
export function AudioControls({ playing, onPlay, slow, onSlow, loop, onLoop, disabled, className }: {
  playing: boolean; onPlay: () => void; slow?: boolean; onSlow?: () => void; loop?: boolean; onLoop?: () => void
  disabled?: boolean; className?: string
}) {
  return (
    <div className={cn('flex items-center justify-center gap-space-md', className)}>
      {onSlow && (
        <Button variant="secondary" size="sm" aria-pressed={!!slow} onClick={onSlow} className={cn('rounded-control', slow && toggleOn)}>
          <Icon name="speed" size={20} />{t('Slower')}
        </Button>
      )}
      <PlayButton playing={playing} onClick={onPlay} disabled={disabled} label={t(playing ? 'Pause' : 'Play')} />
      {onLoop && (
        <Button variant="secondary" size="icon" aria-pressed={!!loop} aria-label={t('Loop')} onClick={onLoop} className={cn(loop && toggleOn)}>
          <Icon name="repeat" size={20} />
        </Button>
      )}
    </div>
  )
}

/* ---------------- LetterTile, CountBeats, WordTile ---------------- */

/** One Arabic letter on a 48 tile, its name under it when given. `focus`: the example's letter (focus colours);
 *  `selected`: a picked option; `onClick` makes it a button. */
export function LetterTile({ letter, name, focus, selected, onClick, className }: {
  letter: string; name?: ReactNode; focus?: boolean; selected?: boolean; onClick?: () => void; className?: string
}) {
  const cls = cn(
    'inline-flex min-h-control min-w-control flex-col items-center justify-center gap-space-2xs rounded-control px-space-xs',
    focus ? 'bg-focus-bg text-focus-ink' : selected ? 'bg-primary-container text-on-primary-container ring-(length:--border-ring) ring-primary' : 'bg-surface-container text-on-surface',
    className,
  )
  const body = (
    <>
      <span lang="ar" dir="rtl" className="text-naskh-28 leading-[1.4]">{letter}</span>
      {name && <span className="text-caption text-on-surface-variant">{name}</span>}
    </>
  )
  return onClick
    ? <button type="button" aria-pressed={selected} onClick={onClick} className={cn(cls, 'cursor-pointer hover:brightness-95')}>{body}</button>
    : <span className={cls}>{body}</span>
}

/**
 * How long a sound holds: one teal bar per count (1…min solid, up to max dashed: allowed), with `label` after them.
 * No tajweed colours.
 */
export function CountBeats({ min, max = min, label, className }: { min: number; max?: number; label?: ReactNode; className?: string }) {
  const name = min === max ? t('{n} counts', { n: min }) : t('{min} to {max} counts', { min, max })
  return (
    <span role="img" aria-label={name} className={cn('inline-flex flex-wrap items-center gap-x-space-sm gap-y-space-xs', className)}>
      <span className="flex flex-wrap gap-space-xs">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={cn('h-2 w-6 rounded-full', i < min ? 'bg-primary' : 'border border-dashed border-primary')} />
        ))}
      </span>
      {label && <span className="text-label font-medium text-on-surface-variant">{label}</span>}
    </span>
  )
}

/** A word of an ayah to tap (Find): a card tile with a hairline, or teal-container with a teal ring when picked. */
export function WordTile({ picked, children, className, ...rest }: { picked?: boolean; children: ReactNode; className?: string } & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>) {
  return (
    <span {...rest} className={cn('inline-flex min-h-control items-center justify-center rounded-control px-space-md py-space-sm transition-colors',
      picked ? 'border-(length:--border-ring) border-primary bg-primary-container text-on-primary-container' : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low',
      className)}>
      {children}
    </span>
  )
}

/* ---------------- LockedUnit ---------------- */

/** A unit not open yet: one dashed row with a lock, its name and when it opens; no chevron. */
export function LockedUnit({ name, when, className }: { name: ReactNode; when: ReactNode; className?: string }) {
  return (
    <div className={cn('flex min-h-target items-center gap-space-sm rounded-card border border-dashed border-outline px-space-md py-space-sm', className)}>
      <Icon name="lock" size={18} className="shrink-0 text-outline" />
      <span className="flex min-w-0 flex-1 flex-col gap-space-2xs">
        <span className="text-body-md font-medium text-on-surface-variant">{name}</span>
        <span className="text-label text-outline">{when}</span>
      </span>
    </div>
  )
}

/* ---------------- UnitPath ---------------- */

export type LessonDotState = 'done' | 'current' | 'todo'

/** A unit's lessons as a row of dots ending in the finale star. Dots link when `href` is set. */
export function UnitPath({ lessons, finale = 'todo', className }: {
  /** `null`: the unit has no finale (no star). */
  lessons: { state: LessonDotState; label: string; href?: string }[]; finale?: LessonDotState | null; className?: string
}) {
  const dot = (state: LessonDotState) => cn(
    'grid size-7 shrink-0 place-items-center rounded-full text-caption font-medium',
    state === 'done' && 'bg-primary-fill text-on-primary',
    state === 'current' && 'bg-surface-container-lowest shadow-[0_0_0_var(--border-current)_var(--color-gold)]',
    state === 'todo' && 'bg-surface-container text-outline',
  )
  const star = finale && (
    <span className={cn(dot(finale), finale === 'todo' ? 'bg-secondary-container text-secondary' : '')}>
      <Icon name="star" size={16} fill={finale === 'done'} />
      <span className="sr-only">{t('Unit finale')}</span>
    </span>
  )
  return (
    <ol className={cn('flex flex-wrap items-center gap-space-xs-plus', className)}>
      {lessons.map((l, i) => {
        const inner = l.state === 'done' ? <Icon name="check" size={16} /> : l.state === 'current' ? <span className="size-2.5 rounded-full bg-gold" /> : digits(i + 1)
        const node = l.href
          ? <a href={l.href} aria-label={l.label} aria-current={l.state === 'current' ? 'step' : undefined} className="grid size-11 place-items-center rounded-full no-underline"><span className={dot(l.state)}>{inner}</span></a>
          : <span title={l.label} className={dot(l.state)}>{inner}<span className="sr-only">{l.label}</span></span>
        // the finale star shares the last lesson's item, so it never wraps onto a line alone
        return <li key={i} className="flex items-center gap-space-xs-plus">{node}{i === lessons.length - 1 && star}</li>
      })}
      {!lessons.length && star && <li>{star}</li>}
    </ol>
  )
}

/** Tajweed colour classes (muṣḥaf/colours views only; legacy --t-* tokens). Static so Tailwind generates them. */
export const RULE_BG: Record<ColourKey, string> = {
  clear: 'bg-(--t-clear)', ghunnah: 'bg-(--t-ghunnah)', silent: 'bg-(--t-silent)', merge: 'bg-(--t-merge)', madd2: 'bg-(--t-madd2)',
  madd45: 'bg-(--t-madd45)', madd246: 'bg-(--t-madd246)', madd6: 'bg-(--t-madd6)', qalqalah: 'bg-(--t-qalqalah)', heavy: 'bg-(--t-heavy)', light: 'bg-(--t-light)',
}

/** A quiz option's look: not picked yet, right, wrong, the right one shown after a wrong pick, or picked. */
export type OptionState = 'idle' | 'correct' | 'wrong' | 'revealed' | 'picked'
