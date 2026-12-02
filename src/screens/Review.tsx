// #/review: run today's queue (spec F3, design §5.4–5.5).
import { useEffect, useMemo, useState } from 'react'
import type { ScreenProps } from '../app/App'
import type { ReviewItem, UserData } from '../core/types'
import { getSnapshot, markDayPart, recordAttempt, useData } from '../core/store'
import { buildQueue } from '../core/scheduler'
import { makeQuestion, seeded, shuffle } from '../core/questions'
import { diffDays, today } from '../core/day'
import { getLesson, lessons, pairs } from '../content'
import { units } from '../content/course'
import { href } from '../app/router'
import { BottomBar, Callout, EmptyState, PageHeader, Sep } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { isAr, locale, SEP, t } from '../i18n'
import { tn, Tx } from './study/i18n'
import { confusableHint, mem, spread } from './study/helpers'
import { useStudyAudio } from './study/verse'
import { QuestionView } from './study/QuestionView'
import { CorrectionStep } from './study/CorrectionStep'
import { Summary, type Result } from './study/Summary'

/** relearn = example id to avoid; contrast = after a confusion, a two-option question between the two rules (learning M6). */
interface Entry { item: ReviewItem; relearn?: string; contrast?: { ask: string; vs: string } }

const isJali = (i: ReviewItem) => i.kind === 'correction' && i.severity === 'jali'
const topicOf = (i: ReviewItem) => (i.kind === 'correction' ? 'correction' : getLesson(i.refId)?.topicId ?? i.refId)

/**
 * Today's run: جلي corrections first, the rest shuffled (seeded by the day, so the order never names the answer,
 * learning review B1), then spread so no two corrections and no two of one topic sit back to back (M6).
 */
function start(d: UserData, extra: number) {
  const day = today()
  const q = buildQueue(d, units, day, extra)
  const askable = (i: ReviewItem) =>
    i.kind === 'lesson' ? !!getLesson(i.refId)?.questionKinds.length
      : i.kind === 'correction' && d.corrections.some(c => c.id === i.refId && c.status === 'open' && !c.deletedAt)
  // ponytail: matn/contrast items (R2) and lessons without questions are left due, not asked.
  const all = shuffle([...q.sabqi, ...q.manzil].filter(askable), seeded(Number(day.replace(/-/g, '')) + extra))
  const entries: Entry[] = spread([...all.filter(isJali), ...all.filter(i => !isJali(i))], topicOf).map(item => ({ item }))
  return { q, entries, day }
}

/* The run in progress survives leaving the screen (UX review M10): kept per tab, for today only. */
const RUN_KEY = 'tajweed-path:review-run'
interface SavedRun { day: string; extra: number; entries: Entry[]; idx: number; results: Result[] }
function loadRun(day: string): SavedRun | null {
  try {
    const r = JSON.parse(sessionStorage.getItem(RUN_KEY) ?? 'null') as SavedRun | null
    return r?.day === day ? r : null
  } catch { return null }
}
function saveRun(r: SavedRun) {
  try { sessionStorage.setItem(RUN_KEY, JSON.stringify(r)) } catch { /* storage blocked: the run restarts */ }
}

/** The example or fact asked last for this lesson, from any source (Learn checks too), so it is not asked again next. */
const lastAsked = (d: UserData, refId: string) => d.attempts.filter(a => a.kind === 'lesson' && a.refId === refId && a.exampleId).pop()?.exampleId

const COLUMN = 'mx-auto flex w-full max-w-lesson min-w-0 flex-col gap-space-lg pt-space-sm pb-space-lg'

const DAY_NAME = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' })

export default function Review({ params }: ScreenProps) {
  const data = useData()
  const audio = useStudyAudio()
  const [saved] = useState(() => (params.more ? null : loadRun(today())))
  const [extra, setExtra] = useState(() => saved?.extra ?? (Number(params.more) || 0))
  const [run, setRun] = useState(() => {
    const r = start(getSnapshot(), extra)
    return saved ? { ...r, entries: saved.entries } : r
  })
  const [idx, setIdx] = useState(saved?.idx ?? 0)
  const [results, setResults] = useState<Result[]>(saved?.results ?? [])
  // Today's Review button (?go=1) goes straight to the review
  const [offer, setOffer] = useState(() => !params.go && !saved && !!run.q.sabaq && !extra && mem().skipSabaq !== run.day)
  // what is due, listed before the run starts (docs/ux/refresh.md 1); a run in progress goes on where it was
  const [begun, setBegun] = useState(() => !!saved || !!extra)
  const [all, setAll] = useState(false)
  const { entries, day } = run
  useEffect(() => { saveRun({ day, extra, entries, idx, results }) }, [day, extra, entries, idx, results])
  const entry = entries[idx] as Entry | undefined
  const introduced = useMemo(() => data.introductions.map(i => i.lessonId), [data.introductions])

  const question = useMemo(() => {
    if (!entry || entry.item.kind !== 'lesson') return null
    const refId = entry.contrast?.ask ?? entry.item.refId
    const avoid = entry.relearn ?? lastAsked(getSnapshot(), refId)
    return makeQuestion(
      { refId, lastExampleId: avoid ?? entry.item.lastExampleId, reps: entry.item.reps },
      {
        lessons, introduced, munfasilLength: data.settings.munfasilLength, excludeExampleIds: entry.relearn ? [entry.relearn] : [],
        vs: entry.contrast?.vs,
      },
    )
    // a new question only when the entry changes
  }, [entry])

  const next = () => {
    audio.stop()
    if (idx + 1 >= entries.length) markDayPart('review', 'auto')
    setIdx(idx + 1)
    window.scrollTo(0, 0)
  }

  // ---- sabaq offer first (optional) ----
  if (offer && run.q.sabaq) {
    const l = getLesson(run.q.sabaq)
    return (
      <div className={COLUMN}>
        <section className="flex flex-col items-center gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest p-space-lg text-center">
          <p className="text-label font-semibold tracking-wider text-secondary uppercase rtl:normal-case">
            {isAr ? 'السبق: درس اليوم الجديد' : <>Today's new lesson<Sep /><span lang="ar" className="text-arabic-label">السبق</span></>}
          </p>
          <span className="grid size-14 place-items-center rounded-full bg-primary-container text-on-primary-container"><Icon name="menu_book" size={28} /></span>
          <h2 className="text-arabic-headline text-on-surface" lang="ar">{l?.nameAr}</h2>
          {!isAr && <p className="text-body-lg text-on-surface-variant">{l?.nameEn}</p>}
          <div className="mt-space-sm flex w-full flex-col gap-space-sm">
            <Button size="lg" asChild><a href={href('learn', run.q.sabaq)}>{t('Start lesson')}<Icon name="arrow_forward" size={20} rtlFlip /></a></Button>
            <Button variant="secondary" onClick={() => setOffer(false)}>{entries.length ? t('Review first') : t('Not today')}</Button>
          </div>
        </section>
      </div>
    )
  }

  // ---- empty ----
  if (!entries.length) {
    const upcoming = data.items.filter(i => !i.deletedAt && (i.state === 'sabqi' || i.state === 'manzil') && i.dueOn > day).map(i => i.dueOn).sort()[0]
    return (
      <div className={COLUMN}>
        <PageHeader start en="Review" ar="المراجعة" />
        <EmptyState
          icon={data.items.length ? 'event_available' : 'inbox'}
          title={data.items.length ? t('Nothing due today.') : t('Nothing to review yet.')}
          action={<Button asChild><a href={href('today')}>{data.items.length ? t('Back to today') : t("Today's lesson")}</a></Button>}
        >
          {upcoming
            ? (diffDays(upcoming, day) === 1 ? t('Your next review is tomorrow.') : t('Your next review is on {day}.', { day: DAY_NAME(upcoming) }))
            : !data.items.length ? t('It starts with your first lesson.') : null}
        </EmptyState>
      </div>
    )
  }

  // ---- what is due, then Start review ----
  if (!begun && idx === 0) {
    const groups: { key: string; title: string; n: number; sub?: string; to: string }[] = []
    for (const e of entries) {
      const corr = e.item.kind === 'correction'
      const key = corr ? 'correction' : e.item.refId
      const g = groups.find(x => x.key === key)
      if (g) { g.n++; continue }
      const learned = !corr && data.introductions.find(i => i.lessonId === key)?.on
      groups.push({
        key, n: 1, title: corr ? t('Corrections') : getLesson(key)?.nameAr ?? key,
        sub: learned && diffDays(day, learned) === 1 ? t('learned yesterday') : undefined,
        to: corr ? href('teacher') : href('rules', key),
      })
    }
    const shown = all ? groups : groups.slice(0, 4)
    return (
      <div className={`${COLUMN} max-lg:min-h-[calc(100dvh/var(--zoom)-var(--spacing-topbar)-2*var(--spacing-space-lg))] max-lg:pb-0`}>
        <PageHeader start en="Review" ar="المراجعة" detail={[t('{n} due', { n: entries.length })]} />
        <section aria-labelledby="due-today" className="flex flex-col gap-space-sm">
          <h2 id="due-today" className="px-space-xs text-label font-semibold tracking-wider text-on-surface-variant uppercase rtl:normal-case rtl:tracking-normal">{t('Due today')}</h2>
          <ul className="flex flex-col rounded-card border border-outline-variant bg-surface-container-lowest p-space-sm">
            {shown.map(g => (
              <li key={g.key}>
                <a href={g.to} className="flex min-h-16 items-center gap-space-sm-plus rounded-control p-space-sm text-on-surface no-underline transition-colors hover:bg-surface-container-low">
                  <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-container text-on-surface-variant"><Icon name="history_edu" size={20} /></span>
                  <span className="flex min-w-0 flex-1 flex-col gap-space-2xs">
                    <bdi lang="ar" className="font-arabic text-body-lg font-semibold">{g.title}</bdi>
                    <span className="text-body-md text-on-surface-variant">{tn('{n} question', '{n} questions', g.n)}{g.sub && <>{SEP}{g.sub}</>}</span>
                  </span>
                  <Icon name="chevron_right" size={20} rtlFlip className="shrink-0 text-on-surface-variant" />
                </a>
              </li>
            ))}
            {groups.length > shown.length && (
              <li>
                <button type="button" onClick={() => setAll(true)} aria-expanded={false}
                  className="flex min-h-target w-full cursor-pointer items-center justify-between gap-space-sm rounded-control p-space-sm text-start text-body-lg font-semibold text-on-surface hover:bg-surface-container-low">
                  {tn('And {n} more rule', 'And {n} more rules', groups.length - shown.length)}
                  <Icon name="chevron_right" size={20} rtlFlip className="text-on-surface-variant" />
                </button>
              </li>
            )}
          </ul>
        </section>
        <BottomBar className="mt-auto"><Button onClick={() => setBegun(true)}>{t('Start review')}<Icon name="arrow_forward" size={20} rtlFlip /></Button></BottomBar>
      </div>
    )
  }

  // ---- end summary ----
  if (!entry) {
    const more = buildQueue(data, units, day, extra + 10)
    const hasMore = more.sabqi.length + more.manzil.length > 0
    return (
      <Summary
        results={results} items={data.items} corrections={data.corrections} today={day}
        onMore={hasMore ? () => {
          const r = start(getSnapshot(), extra + 10)
          setExtra(extra + 10); setRun(r); setIdx(0); setResults([])
        } : undefined}
      />
    )
  }

  // re-asks are counted apart, so a miss never moves the bar backwards (m3)
  const firstAsk = (e: typeof entry) => !e.relearn && !e.contrast
  const base = entries.filter(firstAsk).length
  const n = entries.slice(0, idx + 1).filter(firstAsk).length
  const againLeft = entries.slice(idx + (firstAsk(entry) ? 1 : 0)).filter((e) => !firstAsk(e)).length
  const progress = (
    <div className="flex flex-col gap-space-xs">
      <span className="text-label text-on-surface-variant">{t('{n} of {m}', { n, m: base })}{againLeft > 0 && t(' · {n} to look at again', { n: againLeft })}</span>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-container-high" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${(n / Math.max(1, base)) * 100}%` }} />
      </div>
    </div>
  )
  const halfway = idx === 10 && entries.length > 12
    ? <Callout variant="note">{t('Halfway. You can stop here; the rest stays due.')}</Callout> : null

  if (entry.item.kind === 'correction') {
    const c = data.corrections.find(c => c.id === entry.item.refId)!
    return (
      <div className={COLUMN}>
        {progress}
        {halfway}
        <CorrectionStep
          key={idx} c={c} audio={audio} onNext={next}
          onRate={applied => {
            recordAttempt({ kind: 'correction', refId: c.id, source: 'selfrate', chosen: applied ? 'applied' : 'not_yet', correct: applied, countsForSchedule: true })
            setResults(r => [...r, { itemId: entry.item.id, kind: 'correction', refId: c.id, correct: applied, selfRated: true }])
          }}
        />
      </div>
    )
  }

  if (!question) return <EmptyState className="mx-auto mt-space-lg max-w-lesson" title={t('This item has no question yet.')} action={<Button onClick={next}>{t('Skip')}</Button>} />

  const it = entry.item
  const again = !!(entry.relearn || entry.contrast)
  const hint = entry.contrast && confusableHint(pairs, entry.contrast.ask, entry.contrast.vs)
  const eyebrow = entry.contrast
    ? t('Tell the two apart')
    : entry.relearn
      ? t('Once more, a different example')
      : undefined // a first ask needs no label (no سبقي / منزل jargon: the progress line counts what's due)

  return (
    <div className={COLUMN}>
      {progress}
      <QuestionView
        key={idx} q={question} mode={again ? 'relearn' : 'review'} eyebrow={eyebrow} audio={audio}
        note={<>{halfway}{hint && <Callout variant="note" title={t('Easy to mix up')}><Tx>{hint}</Tx></Callout>}</>}
        onNext={next}
        onAnswer={(chosen, correct) => {
          recordAttempt({
            kind: 'lesson', refId: question.lessonId, source: again ? 'relearn' : 'review', questionKind: question.kind,
            exampleId: question.exampleId, chosen, correct, countsForSchedule: !again,
          })
          if (again) return
          setResults(r => [...r, { itemId: it.id, kind: 'lesson', refId: it.refId, correct }])
          if (correct) return
          // confused with its partner: ask both ways between the two; otherwise once more on a different example
          const paired = question.kind === 'identify' && confusableHint(pairs, it.refId, chosen) !== undefined
          const more: Entry[] = paired
            ? [{ item: it, contrast: { ask: it.refId, vs: chosen } }, { item: it, contrast: { ask: chosen, vs: it.refId } }]
            : [{ item: it, relearn: question.exampleId }]
          setRun(r => ({ ...r, entries: [...r.entries, ...more] }))
        }}
      />
    </div>
  )
}
