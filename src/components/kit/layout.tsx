import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { digits, isAr, t } from '@/i18n'
import { Icon } from '@/components/ui/icon'

/** Separator between items on one line (dates, eyebrows, counts): a small gold dot, never a "·" glyph, which reads
 *  as the Arabic zero ٠ next to Arabic-Indic digits. Screen readers hear a comma. For plain strings use SEP (i18n). */
export function Sep({ className }: { className?: string }) {
  return <><span className="sr-only">, </span><span aria-hidden className={cn('mx-space-xs-plus inline-block size-1 shrink-0 rounded-full bg-gold align-middle', className)} /></>
}

/** A white card on the sand canvas. `title` (translated) with its Arabic beside it in the English UI. */
export function Panel({ title, ar, icon, aside, children, className, as: Tag = 'section', ...rest }: {
  title?: ReactNode; ar?: string; icon?: string; aside?: ReactNode; children?: ReactNode; className?: string
  as?: 'section' | 'div' | 'article'
} & Omit<HTMLAttributes<HTMLElement>, 'title'>) {
  return (
    <Tag {...rest} className={cn('flex min-w-0 flex-col gap-space-md rounded-card border border-outline-variant bg-surface-container-lowest p-space-md sm:p-space-lg', className)}>
      {(title || aside) && (
        <header className="flex items-center justify-between gap-space-sm">
          <h2 className="flex min-w-0 flex-wrap items-center gap-x-space-sm gap-y-space-2xs">
            {icon && <Icon name={icon} size={20} className="text-primary" />}
            {title && <span className="text-body-lg font-semibold text-on-surface">{title}</span>}
            {!isAr && ar && <span lang="ar" dir="rtl" className="text-arabic-label text-on-surface-variant">{ar}</span>}
          </h2>
          {aside && <span className="shrink-0 text-label text-on-surface-variant">{aside}</span>}
        </header>
      )}
      {children}
    </Tag>
  )
}

/** Screen body: centred column, gutters (safe-area aware), vertical rhythm between children. */
export function Page({ children, width = 'default', className }: { children: ReactNode; width?: 'default' | 'narrow' | 'wide'; className?: string }) {
  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col gap-space-lg py-space-lg',
        'ps-[max(var(--spacing-gutter),env(safe-area-inset-left))] pe-[max(var(--spacing-gutter),env(safe-area-inset-right))] md:px-gutter-md',
        { narrow: 'max-w-read', default: 'max-w-read-wide', wide: 'max-w-desk' }[width],
        className,
      )}
    >
      {children}
    </div>
  )
}

/** The thin gold rule with a small star under a page title (also the lesson header). */
export function GoldDivider({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('flex w-32 items-center gap-space-sm opacity-80', className)}>
      <span className="h-px flex-1 bg-gold" /><Icon name="star" size={12} fill className="text-gold" /><span className="h-px flex-1 bg-gold" />
    </span>
  )
}

/**
 * Page title (docs/13 "Page header"): ornament ۞, the title (English · Arabic in the English UI, Arabic only in the
 * Arabic UI), a detail line of real facts (items joined by Sep), and the gold divider. Centred on phones; from lg it
 * sits at the start with `actions` at the end. `place`: a gold line under the facts (the riwayah). `stacked`: the Arabic is the title and the English a gloss under it
 * (lessons). `eyebrow` and `actions` share the top row on phones. `plain`: no ornament and no divider (lesson steps).
 */
export function PageHeader({ en, ar, eyebrow, detail, place, actions, stacked, plain, start, className }: {
  en: string; ar?: string; eyebrow?: ReactNode; detail?: ReactNode[]; place?: ReactNode; actions?: ReactNode; stacked?: boolean; plain?: boolean
  /** Start-aligned at every width, no ornament or divider (Today). */
  start?: boolean; className?: string
}) {
  plain ||= start
  const items = (detail ?? []).filter((x) => x != null && x !== false && x !== '')
  return (
    <header className={cn('flex flex-col items-center gap-space-xs text-center lg:flex-row lg:items-end lg:justify-between lg:gap-space-lg lg:text-start', start && 'items-start text-start', className)}>
      <div className={cn('flex w-full min-w-0 flex-col items-center gap-space-xs lg:w-auto lg:items-start', start && 'items-start')}>
        {(eyebrow || actions) && (
          <div className={cn('flex min-h-12 w-full items-center gap-space-sm lg:min-h-0', eyebrow ? 'justify-between' : 'justify-end lg:hidden')}>
            {eyebrow && <p className="text-label font-semibold tracking-widest text-secondary uppercase rtl:tracking-normal">{eyebrow}</p>}
            {actions && <div className="flex shrink-0 items-center gap-space-xs lg:hidden">{actions}</div>}
          </div>
        )}
        {!eyebrow && !plain && <span aria-hidden lang="ar" className="text-ornament text-gold lg:hidden">۞</span>}
        {stacked ? (
          <>
            <h1 lang="ar" className="text-arabic-headline text-on-surface">{ar ?? en}</h1>
            {!isAr && <p className="text-body-lg text-on-surface-variant">{en}</p>}
          </>
        ) : (
          // English UI: the heading in English only (docs/ux/refresh.md 7); the Arabic stays where it is the subject
          <h1 className={cn('flex flex-wrap items-baseline justify-center gap-x-space-sm lg:justify-start', start && 'justify-start')}>
            {isAr ? <span className="text-arabic-headline text-on-surface">{ar ?? en}</span> : <span className="text-headline-lg text-on-surface">{en}</span>}
          </h1>
        )}
        {items.length > 0 && (
          <p className={cn('flex flex-wrap items-center justify-center text-body-md text-on-surface-variant lg:justify-start', start && 'justify-start')}>
            {items.map((x, i) => <span key={i} className="whitespace-nowrap">{i > 0 && <Sep />}{x}</span>)}{/* Sep + item never part: a line never ends on a bullet */}
          </p>
        )}
        {/* the place (riwayah) on its own line, in gold: it is not one more fact, and a wrap put a bullet before it */}
        {place && <p lang="ar" className="text-body-md text-secondary">{place}</p>}
        {!plain && <GoldDivider className="mt-space-xs-plus lg:hidden" />}
      </div>
      {actions && <div className="hidden shrink-0 items-center gap-space-xs lg:flex">{actions}</div>}
    </header>
  )
}

/**
 * Numbered content card. EN UI: number · English label at the start, Arabic label at the end.
 * AR UI: number · Arabic label only.
 */
export function SectionCard({ n, en, ar, children, className }: { n?: number | string; en: string; ar?: string; children: ReactNode; className?: string }) {
  const num = n == null ? null : digits(n)
  return (
    <section className={cn('rounded-card border border-outline-variant bg-surface-container-lowest p-space-md sm:p-space-lg', className)}>
      <h2 className="mb-space-sm flex items-center justify-between gap-space-sm">
        <span className="flex min-w-0 items-center gap-space-sm">
          {num != null && (
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-container text-label font-bold text-primary">{num}</span>
          )}
          <span className="text-label font-semibold tracking-wider text-on-surface-variant uppercase rtl:normal-case">{isAr ? ar ?? en : en}</span>
        </span>
        {!isAr && ar && <span lang="ar" dir="rtl" className="text-arabic-label text-secondary">{ar}</span>}
      </h2>
      <div className="text-body-md text-on-surface">{children}</div>
    </section>
  )
}

const CALLOUT = {
  'listen-for': { icon: 'hearing', box: 'bg-surface-container', badge: 'bg-surface-container-high text-on-surface-variant' },
  tip: { icon: 'lightbulb', box: 'bg-primary-container/60', badge: 'bg-primary-container text-on-primary-container' },
  note: { icon: 'info', box: 'bg-surface-container', badge: 'bg-surface-container-high text-on-surface-variant' },
} as const

/** Annotation box with a 2px gold edge on the inline start. `title` is a short label ("Listen for"). */
export function Callout({ variant = 'note', title, icon, children, className }: {
  variant?: keyof typeof CALLOUT; title?: ReactNode; icon?: string; children: ReactNode; className?: string
}) {
  const v = CALLOUT[variant]
  return (
    <aside className={cn('flex items-start gap-space-sm rounded-e-card rounded-s-sm border-s-2 border-gold p-space-md', v.box, className)}>
      <span className={cn('grid size-7 shrink-0 place-items-center rounded-full', v.badge)}><Icon name={icon ?? v.icon} size={16} /></span>
      <div className="flex min-w-0 flex-col gap-space-2xs">
        {title && <span className="text-label font-semibold tracking-wider text-secondary uppercase rtl:normal-case">{title}</span>}
        <div className="text-body-md text-on-surface">{children}</div>
      </div>
    </aside>
  )
}

/** Nothing-here state: icon, title, optional body and one action. */
export function EmptyState({ icon = 'inbox', title, children, action, className }: {
  icon?: string; title: ReactNode; children?: ReactNode; action?: ReactNode; className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center gap-space-sm rounded-card border border-dashed border-outline-variant px-space-lg py-space-xl text-center', className)}>
      <span className="grid size-12 place-items-center rounded-full bg-surface-container text-on-surface-variant"><Icon name={icon} /></span>
      <p className="text-headline-md text-on-surface">{title}</p>
      {children && <div className="max-w-[40ch] text-body-md text-on-surface-variant">{children}</div>}
      {action && <div className="mt-space-sm">{action}</div>}
    </div>
  )
}

/**
 * Sticky bottom action bar (the screen's one primary action). Phone: pinned to the bottom with the safe area;
 * ≥ lg: sits inline at the end of the content. Leave room under the content with `pb-clear-bar` on phones.
 */
export function BottomBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'sticky bottom-0 z-40 -mx-gutter flex flex-col gap-space-sm bg-surface/90 px-gutter pt-space-sm shadow-bar backdrop-blur-md',
        'pb-[max(var(--spacing-space-sm),env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:shadow-none lg:backdrop-blur-none',
        '[&>[data-slot=button]]:w-full',
        className,
      )}
    >
      {children}
    </div>
  )
}

const eyebrowCls = 'text-label font-semibold tracking-wider text-secondary uppercase rtl:normal-case'

/** Gold uppercase label above a block. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn(eyebrowCls, className)}>{children}</p>
}

/** One framed line, one action, ✕ (design §6 Nudge). */
export function Nudge({ children, action, onDismiss }: { children: ReactNode; action?: ReactNode; onDismiss?: () => void }) {
  return (
    <div role="note" className="flex items-start gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest py-space-sm ps-space-md pe-space-xs text-body-md text-on-surface">
      <Icon name="info" size={20} className="mt-space-sm-plus text-primary" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-space-sm gap-y-space-xs py-space-xs">
        <p className="min-w-0 flex-1 basis-56 py-space-xs-plus">{children}</p>
        {action}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label={t('Dismiss')}
          className="grid size-target shrink-0 cursor-pointer place-items-center rounded-full text-on-surface-variant hover:bg-surface-container">
          <Icon name="close" size={20} />
        </button>
      )}
    </div>
  )
}
