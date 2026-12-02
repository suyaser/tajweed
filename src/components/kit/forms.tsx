import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { isAr } from '@/i18n'
import { Icon } from '@/components/ui/icon'

/* Settings-style screens: groups of list rows, fields, inline messages, confirmations. */

/** A titled group: EN label at the start with its Arabic at the end (AR UI: Arabic only), then a card of rows. */
export function Group({ en, ar, id, children, className }: { en: string; ar?: string; id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-label={isAr ? ar ?? en : en} className={cn('flex scroll-mt-20 flex-col gap-space-xs', className)}>
      <h2 className="flex items-baseline justify-between gap-space-sm px-space-xs">
        <span className="text-label font-semibold tracking-wider text-on-surface-variant uppercase rtl:normal-case">{isAr ? ar ?? en : en}</span>
        {!isAr && ar && <span lang="ar" dir="rtl" className="text-arabic-label text-secondary">{ar}</span>}
      </h2>
      <div className="flex flex-col divide-y divide-outline-variant overflow-hidden rounded-card border border-outline-variant bg-surface-container-lowest">
        {children}
      </div>
    </section>
  )
}

/** One row: icon tile, label + hint, then the control (wraps under on narrow screens). `href` makes it a link with a chevron. */
export function ListRow({ icon, label, hint, children, href, className, stack }: {
  icon?: string; label: ReactNode; hint?: ReactNode; children?: ReactNode; href?: string; className?: string
  /** Put the control under the label (wide controls). */
  stack?: boolean
}) {
  const head = (
    <div className={cn('flex min-w-0 flex-1 items-start gap-space-sm-plus', !stack && (hint ? 'basis-60' : 'basis-32'))}>
      {icon && <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-container text-on-surface-variant"><Icon name={icon} size={20} /></span>}
      <div className="flex min-w-0 flex-1 flex-col self-center">
        <span className="text-body-md font-semibold text-on-surface rtl:text-body-lg">{label}</span>
        {hint && <span className="text-label font-normal text-on-surface-variant rtl:text-body-md">{hint}</span>}
      </div>
    </div>
  )
  // compact grouped-list row (Stitch settings): 12px block padding, 36px icon tile, 14px label, 12px hint
  const box = 'flex gap-x-space-sm-plus gap-y-space-sm px-space-md py-space-sm-plus'
  if (href)
    return (
      <a href={href} className={cn(box, 'min-h-14 items-center text-on-surface no-underline transition-colors hover:bg-surface-container-low', className)}>
        {head}{children}
        <Icon name="chevron_right" rtlFlip className="text-outline" />
      </a>
    )
  return (
    <div className={cn(box, stack ? 'flex-col' : 'flex-wrap items-center', className)}>
      {head}
      {children && <div className={cn('flex flex-wrap items-center gap-space-sm', stack ? (icon ? 'sm:ps-clear-icon' : '') : 'ms-auto')}>{children}</div>}
    </div>
  )
}

const inputCls = 'h-control w-full min-w-0 rounded-control border border-outline bg-surface-container-lowest px-space-md text-body-lg text-on-surface placeholder:text-on-surface-variant'
/** Classes for a text input / textarea / select (same look as ui Input). */
export const fieldCls = (extra?: string) => cn(inputCls, extra)

/** Label above a control, optional hint under it. */
export function Field({ label, hint, children, className }: { label: ReactNode; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={cn('flex flex-col gap-space-xs', className)}>
      <span className="text-label font-semibold text-on-surface-variant">{label}</span>
      {children}
      {hint && <span className="text-body-md text-on-surface-variant">{hint}</span>}
    </label>
  )
}

/** Inline message: role="alert" for errors, role="status" otherwise. */
export function Msg({ error, children, className }: { error?: boolean; children: ReactNode; className?: string }) {
  return <p role={error ? 'alert' : 'status'} className={cn('text-body-md', error ? 'text-error' : 'text-on-surface', className)}>{children}</p>
}

/** A row of buttons that wraps. */
export function Actions({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap items-center gap-space-sm', className)}>{children}</div>
}

/** Confirmation panel inside a card (role alertdialog). */
export function Confirm({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div role="alertdialog" aria-label={label} className={cn('flex flex-col gap-space-sm rounded-control border border-error/40 bg-error-container/40 p-space-md text-body-md text-on-surface', className)}>
      {children}
    </div>
  )
}
