// #/plan: the course map (v2 spec §5, docs/ux/refresh.md 1 and 8). Units in order: a finished unit is one row with a
// check, the open unit a card that starts with its next lesson and the filled button, a locked unit one dashed row.
import type { ReactNode } from 'react'
import type { Unit } from '../core/types'
import { useData } from '../core/store'
import { courseProgress } from '../core/course'
import { getLesson } from '../content'
import { courseOrder, units } from '../content/course'
import { href } from '../app/router'
import { PathHeader, PathTabs } from './path/blocks'
import { getSteps } from './study/lessonSteps'
import { isAr, SEP, t } from '../i18n'
import { Eyebrow, LockedUnit, Panel } from '@/components/kit'
import { tn } from './study/i18n'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Progress } from '@/components/ui/progress'

type P = ReturnType<typeof courseProgress>

const unitName = (u: Unit) => <>{t('Unit {n}', { n: u.n })}: <bdi lang="ar">{u.nameAr}</bdi></>

/** A row that opens something: icon disc, title, one line under it, and the chevron when it links. */
function Row({ to, icon, title, sub, done }: { to: string; icon: string; title: ReactNode; sub?: ReactNode; done?: boolean }) {
  return (
    <li>
      <a href={to} className="flex min-h-16 items-center gap-space-sm-plus rounded-control p-space-sm text-on-surface no-underline transition-colors hover:bg-surface-container-low">
        <span className={done ? 'grid size-10 shrink-0 place-items-center rounded-full bg-surface-container text-primary' : 'grid size-10 shrink-0 place-items-center rounded-control bg-surface-container text-on-surface-variant'}>
          <Icon name={icon} size={20} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-space-2xs">
          <span className="text-body-lg font-semibold">{title}</span>
          {sub && <span className="text-body-md text-on-surface-variant">{sub}</span>}
        </span>
        <Icon name="chevron_right" size={20} rtlFlip className="shrink-0 text-on-surface-variant" />
      </a>
    </li>
  )
}

/** The open unit: its name and progress, the next lesson first with the filled button, the lessons after it, and the
 *  earlier ones folded. */
function OpenUnit({ u, p }: { u: Unit; p: P }) {
  const done = u.lessonIds.filter((id) => p.done.has(id))
  const nextId = p.next.kind === 'lesson' && u.lessonIds.includes(p.next.id) ? p.next.id : null
  const next = nextId ? getLesson(nextId) : undefined
  const steps = nextId ? getSteps(nextId) : undefined
  const started = !!steps && (steps.done.length > 0 || steps.current !== 'hear')
  const later = u.lessonIds.filter((id) => !p.done.has(id) && id !== nextId)
  const n = (id: string) => courseOrder.indexOf(id) + 1
  const finaleNext = p.next.kind === 'finale' && p.next.unit === u
  return (
    <Panel className="gap-space-sm sm:p-space-md" aria-label={isAr ? u.nameAr : u.nameEn}>
      <Eyebrow>{t('Unit {n}', { n: u.n })}</Eyebrow>
      <div className="flex flex-col gap-space-2xs">
        <p lang="ar" className="text-naskh-22 leading-[1.5] font-bold text-on-surface">{u.nameAr}</p>
        {!isAr && <p className="text-body-md font-medium text-on-surface-variant">{u.nameEn}</p>}
      </div>
      {u.lessonIds.length > 0 && (
        <div className="flex flex-col gap-space-xs-plus">
          <p className="text-body-md text-on-surface-variant">{t('{n} of {m} lessons', { n: done.length, m: u.lessonIds.length })}</p>
          <Progress value={(100 * done.length) / u.lessonIds.length} aria-label={t('{n} of {m} lessons done', { n: done.length, m: u.lessonIds.length })} />
        </div>
      )}
      {next && (
        <div className="flex flex-col gap-space-sm rounded-control bg-primary-container p-space-md">
          <p className="text-label font-semibold text-on-primary-container">{t('Next: lesson {n}', { n: n(next.id) })}</p>
          <p lang="ar" className="text-naskh-22 leading-[1.5] text-on-surface">{next.nameAr}</p>
          {!isAr && <p className="-mt-space-sm text-body-md text-on-surface-variant">{next.nameEn}</p>}
          <Button asChild className="w-full"><a href={href('learn', next.id)}>{started ? t('Continue lesson') : t('Start lesson')}<Icon name="arrow_forward" size={20} rtlFlip /></a></Button>
        </div>
      )}
      {finaleNext && u.finale && (
        <div className="flex flex-col gap-space-sm rounded-control bg-primary-container p-space-md">
          <p className="text-label font-semibold text-on-primary-container">{t('Unit {n} finale', { n: u.n })}</p>
          <p lang="ar" className="text-naskh-22 leading-[1.5] text-on-surface">{u.finale.label}</p>
          <Button asChild className="w-full"><a href={href('unit', u.id) + '?finale=1'}>{t('Recite the finale')}<Icon name="arrow_forward" size={20} rtlFlip /></a></Button>
        </div>
      )}
      <ul className="-mx-space-sm flex flex-col">
        {later.map((id) => (
          <Row key={id} to={href('learn', id)} icon="menu_book" title={<bdi lang="ar">{getLesson(id)?.nameAr}</bdi>} sub={t('Lesson {n}', { n: n(id) })} />
        ))}
        {u.finale && !p.finaleDone(u) && !finaleNext && (
          <Row to={href('unit', u.id) + '?finale=1'} icon="star" title={<bdi lang="ar">{u.finale.label}</bdi>} sub={t('Unit finale: recite the passage')} />
        )}
      </ul>
      {done.length > 0 && (
        <details className="group -mx-space-sm">
          <summary className="flex min-h-target cursor-pointer list-none items-center justify-between gap-space-sm rounded-control px-space-sm text-body-lg font-semibold text-on-surface hover:bg-surface-container-low [&::-webkit-details-marker]:hidden">
            {t('Earlier lessons ({n})', { n: done.length })}
            <Icon name="chevron_right" size={20} rtlFlip className="text-on-surface-variant transition-transform group-open:rotate-90" />
          </summary>
          <ul className="flex flex-col">
            {done.map((id) => (
              <Row key={id} done to={href('learn', id)} icon="check" title={<bdi lang="ar">{getLesson(id)?.nameAr}</bdi>} sub={t('Lesson {n}', { n: n(id) })} />
            ))}
          </ul>
        </details>
      )}
      <Button asChild variant="tertiary" className="self-start px-0 no-underline">
        <a href={href('unit', u.id)} aria-label={t('Open unit {n}, {name}', { n: u.n, name: isAr ? u.nameAr : u.nameEn })}>
          {t('Open the unit')}<Icon name="chevron_right" size={20} rtlFlip />
        </a>
      </Button>
    </Panel>
  )
}

export default function Plan() {
  const d = useData()
  const p = courseProgress(d, units)
  const current = units.find((u) => !(p.lessonsDone(u) && p.finaleDone(u)) && p.open(u))
  return (
    <div className="flex flex-col gap-space-lg">
      <PathHeader p={p} />
      <PathTabs value="plan" />
      {/* from lg: the units list beside the open unit's card */}
      <div className="flex flex-col gap-space-sm lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-space-lg">
        <ol className="flex min-w-0 flex-col gap-space-sm">
          {units.map((u) => {
            const passed = p.lessonsDone(u) && p.finaleDone(u)
            const open = !passed && p.open(u)
            const n = u.lessonIds.filter((id) => p.done.has(id)).length
            return (
              <li key={u.id}>
                {passed ? (
                  <ul className="flex flex-col">
                    <Row done to={href('unit', u.id)} icon="check" title={unitName(u)} sub={`${t('done')}${SEP}${tn('{n} lesson', '{n} lessons', u.lessonIds.length)}`} />
                  </ul>
                ) : open ? (
                  <>
                    <div className="lg:hidden"><OpenUnit u={u} p={p} /></div>
                    <ul className="hidden lg:flex lg:flex-col">
                      <Row to={href('unit', u.id)} icon="menu_book" title={unitName(u)} sub={t('{n} of {m} lessons', { n, m: u.lessonIds.length })} />
                    </ul>
                  </>
                ) : (
                  <LockedUnit name={unitName(u)} when={t('Opens after unit {n}', { n: u.n - 1 })} />
                )}
              </li>
            )
          })}
        </ol>
        {current && <div className="hidden min-w-0 lg:sticky lg:top-space-lg lg:block"><OpenUnit u={current} p={p} /></div>}
      </div>
    </div>
  )
}
