// The lesson shell (docs/10 §3, refresh 2026-12): one header row, the step bar on the page, a plain instruction line,
// the done line, and the bottom bar.
import { useEffect, useState, type ReactNode } from 'react'
import type { Lesson } from '../../core/types'
import { courseOrder } from '../../content/course'
import { isAr, t } from '../../i18n'
import { BottomBar as KitBottomBar, STEP_ICONS, type StepState as NodeState } from '@/components/kit'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import { STEP_IDS, type StepId } from './lessonSteps'

export const STEP_NAMES: Record<StepId, [string, string]> = {
  hear: ['اسمع', 'Hear'], notice: ['لاحظ', 'Notice'], learn: ['تعلّم', 'Learn'], say: ['ردّد', 'Say'],
  find: ['استخرج', 'Find'], check: ['تحقّق', 'Check'], recite: ['اقرأ', 'Recite'],
}
export const stepName = (id: StepId) => (isAr ? STEP_NAMES[id][0] : t(STEP_NAMES[id][1]))

/** The header's eyebrow: "Lesson 17 of 58" (nothing for a lesson outside the course). */
export function lessonEyebrow(lesson: Lesson) {
  const n = courseOrder.indexOf(lesson.id) + 1
  return n > 0 ? t('Lesson {n} of {m}', { n, m: courseOrder.length }) : undefined
}

/** `skipped`: not in this lesson, not drawn. */
export type StepState = NodeState | 'skipped'

/** The step bar's items: every step that exists, each a button backward or forward (docs/10 §3.1). */
export function stepItems(stateOf: (id: StepId) => StepState) {
  const ids = STEP_IDS.filter(id => stateOf(id) !== 'skipped')
  return ids.map((id, k) => {
    const s = stateOf(id) as NodeState
    const ariaLabel = s === 'current' ? t('{x}, step {n} of {m}, current', { x: stepName(id), n: k + 1, m: ids.length })
      : s === 'done' ? t('{x}, done', { x: stepName(id) })
        : s === 'visited' ? t('{x}, visited, not finished', { x: stepName(id) })
          : t('{x}, not started', { x: stepName(id) })
    return { key: id, icon: STEP_ICONS[id], label: stepName(id), state: s, ariaLabel }
  })
}

/** The step's one instruction line (its h2): plain `body-lg`, no box. `gloss`: the lesson's English name, English UI only. */
export function Instruction({ children, gloss }: { children: ReactNode; gloss?: string }) {
  return (
    <div className="flex flex-col gap-space-2xs">
      <h2 className="text-body-lg font-medium text-on-surface outline-none" tabIndex={-1}>{children}</h2>
      {!isAr && gloss && <p className="text-body-md text-on-surface-variant">{gloss}</p>}
    </div>
  )
}

/** "What you just did", on arrival from the previous step; gone on the first tap or key. */
export function DoneLine({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    const hide = () => setShown(false)
    const id = setTimeout(() => { addEventListener('pointerdown', hide, { once: true }); addEventListener('keydown', hide, { once: true }) }, 0)
    return () => { clearTimeout(id); removeEventListener('pointerdown', hide); removeEventListener('keydown', hide) }
  }, [])
  return (
    <p role="status" className={cn('flex items-start gap-space-sm rounded-card bg-success-container px-space-md py-space-sm text-body-md text-on-success-container', !shown && 'sr-only')}>
      <Icon name="check_circle" size={20} fill className="shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  )
}

/** The step's action bar, sticky at the bottom of the lesson column at every width; the hint says what is missing
 *  while the button is the outlined secondary. */
export function BottomBar({ hint, children }: { hint?: ReactNode; children: ReactNode }) {
  return (
    <KitBottomBar className="mt-auto lg:sticky lg:mx-0 lg:bg-surface/90 lg:px-gutter lg:shadow-bar lg:backdrop-blur-md">
      {hint && <p className="text-center text-body-md text-on-surface-variant">{hint}</p>}
      {children}
    </KitBottomBar>
  )
}
