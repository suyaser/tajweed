import { useEffect, useMemo, useState } from 'react'
import type { ScreenProps } from '../app/App'
import { href } from '../app/router'
import { getLesson, lessons, mutun, topics } from '../content'
import { unitOf } from '../content/course'
import { useData } from '../core/store'
import type { Example, Verse } from '../core/types'
import { getVerse, RECITERS } from '../quran'
import { usePlayer } from '../audio/usePlayer'
import { COLOURS, Line, T, VerseBlock, arDigits } from '../components'
import { Button } from '@/components/ui/button'
import { fmtDay, lessonStatus, useOnline } from './library/shared'
import { rangeParam, refLabel } from './library/range'
import { ColourDot, LevelChip, Letters } from './library/ui'
import { digits, isAr, t } from '../i18n'
import { cn } from '@/lib/utils'
import { Callout, Chip, CountBeats, Eyebrow, Page, Sep, EmptyState } from '@/components/kit'
import { Icon } from '@/components/ui/icon'

export default function Rule({ params }: ScreenProps) {
  const lesson = getLesson(params.lessonId)
  const data = useData()
  const online = useOnline()
  const reciter = RECITERS.find((r) => r.id === data.settings.reciterId) ?? RECITERS[0]
  const { state, player } = usePlayer()
  const [verses, setVerses] = useState<Record<string, Verse>>({})
  const [started, setStarted] = useState<string | null>(null) // example whose ▶ was tapped

  useEffect(() => {
    let live = true
    for (const e of lesson?.examples ?? [])
      getVerse(e.verseKey).then((v) => live && v && setVerses((m) => ({ ...m, [v.verseKey]: v })), () => {})
    return () => { live = false }
  }, [lesson])

  const matn = useMemo(() => {
    if (!lesson) return []
    const lines = mutun.filter((m) => m.lessonIds.includes(lesson.id))
    return (['tuhfa', 'jazariyya'] as const).flatMap((k) => {
      const ns = lines.filter((m) => m.matn === k).map((m) => m.n).sort((a, b) => a - b)
      return ns.length ? [{ k, from: ns[0], to: ns[ns.length - 1], name: k === 'tuhfa' ? 'تحفة الأطفال' : 'المقدمة الجزرية', range: ns.length > 1 ? `${arDigits(ns[0])}–${arDigits(ns[ns.length - 1])}` : arDigits(ns[0]) }] : []
    })
  }, [lesson])

  if (!lesson) {
    return (
      <Page>
        <EmptyState icon="search_off" title={t("This rule isn't in the library.")} action={<Button asChild><a href={href('rules')}>{t('All rules')}</a></Button>}>{t('Check the link, or browse the library.')}</EmptyState>
      </Page>
    )
  }

  const s = lessonStatus(data, lesson.id)
  const topic = topics.find((x) => x.id === lesson.topicId)
  const siblings = lessons.filter((l) => l.topicId === lesson.topicId)
  const corrections = data.corrections.filter((c) => !c.deletedAt && c.status === 'open' && c.lessonIds.includes(lesson.id))
  const busy = state.status === 'playing' || state.status === 'loading'
  const facts = !!(lesson.letters || lesson.counts || lesson.conditions?.length || lesson.list?.length)

  const play = (e: Example) => {
    const v = verses[e.verseKey]
    if (!v) return
    if (busy && started === e.id) return player.stop()
    player.load([v], reciter, { skipBasmala: true }) // synchronous inside the tap (iOS)
    player.play()
    setStarted(e.id)
  }

  /** One example row: the ayah (tap a word to hear it) at the start, its note and reference, and a round Play. */
  const exampleRow = (e: Example) => {
    const v = verses[e.verseKey]
    const lit = state.verseKey === e.verseKey && state.word ? state.word[0] + 1 : undefined
    const playingThis = busy && started === e.id
    return (
      <li key={e.id} className="flex flex-col gap-space-sm py-space-sm sm:flex-row-reverse sm:items-center sm:gap-space-md">
        <div className="min-w-0 sm:max-w-[60%]">
          <VerseBlock
            text={v?.text ?? e.text} brackets={false}
            focus={v ? [e.wordFrom, e.wordTo] : undefined}
            focusText={e.focus}
            pauses={v?.marks}
            current={lit}
            stopping={e.stopping}
            onWord={v ? (n) => { setStarted(null); player.playWord(v, n - 1) } : undefined}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-space-2xs">
          {e.note && <p className="text-body-md text-on-surface"><T>{e.note}</T></p>}
          <p className="text-label text-on-surface-variant"><bdi lang="ar">{refLabel(e.verseKey)}</bdi></p>
        </div>
        <div className="flex shrink-0 items-center gap-space-xs">
          <Button variant="secondary" size="icon" onClick={() => play(e)} disabled={!v || !online}
            aria-label={online ? `${playingThis ? t('Stop') : t('Play')} ${refLabel(e.verseKey)}` : t('Play: needs a connection')}>
            <Icon name={playingThis ? 'stop' : 'play_arrow'} size={20} fill />
          </Button>
          <Button asChild variant="tertiary" size="sm"><a href={href('listen', rangeParam({ from: e.verseKey, to: e.verseKey }))} aria-label={t('Open {ref} in the player', { ref: refLabel(e.verseKey) })}>
            {t('Player')}<Icon name="arrow_forward" rtlFlip size={18} />
          </a></Button>
        </div>
      </li>
    )
  }
  const more = lesson.examples.slice(3)

  return (
    <Page width="wide">
      <div className="grid items-start gap-space-lg lg:grid-cols-[var(--spacing-aside)_1fr]">
        {topic && (
          <nav aria-label={t('Topics')} className="hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-card border border-outline-variant bg-surface-container-lowest p-space-sm lg:sticky lg:top-24 lg:block">
            <p className="px-space-sm pt-space-xs pb-space-sm text-label font-semibold tracking-wider text-on-surface-variant uppercase rtl:normal-case">{t('Topics')}</p>
            <ul className="flex flex-col gap-space-2xs">
              {topics.map((tp) => {
                const ls = lessons.filter((l) => l.topicId === tp.id)
                if (!ls.length) return null
                const here = tp.id === topic.id
                return (
                  <li key={tp.id} className={cn(here && 'rounded-control bg-surface-container pb-space-xs')}>
                    <a href={href('rules', here ? lesson.id : ls[0].id)} aria-current={here ? 'true' : undefined}
                      className="flex min-h-11 items-center gap-space-sm rounded-control px-space-sm text-on-surface no-underline hover:bg-surface-container">
                      <Icon name={here ? 'expand_more' : 'chevron_right'} size={18} rtlFlip={!here} className="text-outline" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span lang="ar" className={cn('font-naskh text-body-md leading-snug', here ? 'font-bold text-primary' : 'font-semibold')}>{tp.nameAr}</span>
                        {!isAr && <span className="truncate text-caption text-on-surface-variant">{tp.nameEn}</span>}
                      </span>
                      <span className="text-caption text-on-surface-variant tabular-nums">{digits(ls.length)}</span>
                    </a>
                    {here && (
                      <ul className="flex flex-col gap-space-2xs ps-space-md pe-space-xs">
                        {siblings.map((l) => (
                          <li key={l.id}>
                            <a href={href('rules', l.id)} aria-current={l.id === lesson.id ? 'page' : undefined}
                              className={cn('flex min-h-11 items-center gap-space-sm rounded-control px-space-sm no-underline transition-colors',
                                l.id === lesson.id ? 'bg-primary-fill text-on-primary' : 'text-on-surface hover:bg-surface-container')}>
                              <ColourDot colour={l.colour} />
                              <span lang="ar" className="text-arabic-label">{l.nameAr}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        <article className="flex min-w-0 flex-col gap-space-md">
          <header className="flex flex-col gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest p-space-md">
            <div className="flex flex-wrap items-center gap-space-xs">
              {topic && <Chip>{isAr ? topic.nameAr : topic.nameEn}</Chip>}
              {lesson.colour && <Chip tone="outline"><ColourDot colour={lesson.colour} /><span lang="ar">{COLOURS[lesson.colour].ar}</span></Chip>}
              <LevelChip level={s.level} detail={s.dueOn ? t('next review {day}', { day: fmtDay(s.dueOn) }) : undefined} />
            </div>
            <div className="flex flex-col">
              <h2 lang="ar" className="text-naskh-30 leading-[1.5] font-bold text-primary sm:text-naskh-36">{lesson.nameAr}</h2>
              {!isAr && <p className="text-headline-lg font-semibold text-on-surface">{lesson.nameEn}</p>}
            </div>
            {corrections.map((c) => (
              <p key={c.id} className="flex flex-wrap items-center gap-space-sm">
                <a href={href('listen', c.verseKey)} className="inline-flex min-h-11 items-center gap-space-xs rounded-control bg-error-container px-space-sm-plus text-label font-semibold text-on-error-container no-underline">
                  <Icon name="flag" size={16} fill />{t('Teacher correction open:')} <bdi lang="ar" className="font-arabic">{refLabel(c.verseKey)}</bdi>
                </a>
                {c.note && <span className="text-body-md text-on-surface-variant"><T>{c.note}</T></span>}
              </p>
            ))}
            {lesson.review.status !== 'verified' && (
              <div role="note">
                <Callout variant="note" icon="edit_note" title={t('Draft.')}>
                  {t('Not yet checked by a teacher. Read it with your teacher before relying on it.')}
                  {lesson.review.notes && <p className="mt-space-xs text-on-surface-variant"><T>{lesson.review.notes}</T></p>}
                </Callout>
              </div>
            )}
            {/* not learned yet: the card's one action; reading it doesn't add it to the review */}
            <div className="flex flex-col gap-space-sm sm:flex-row sm:items-center sm:justify-between">
              {s.introduced
                ? <p className="text-body-md text-on-surface-variant">{s.dueOn ? t('In your review. Next due {day}.', { day: fmtDay(s.dueOn) }) : t('In your review.')}</p>
                : <>
                    <p className="text-body-md text-on-surface-variant"><T>{t("You'll meet it in unit {n} of the course.", { n: unitOf(lesson.id)?.n ?? '–' })}</T></p>
                    <Button asChild><a href={href('learn', lesson.id)}>{t('Learn this')}<Icon name="arrow_forward" rtlFlip size={20} /></a></Button>
                  </>}
            </div>
          </header>

          <section className="flex flex-col gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest p-space-md">
            <Eyebrow>{t('The rule')}</Eyebrow>
            <p className="text-body-lg"><T>{lesson.summary}</T></p>
            {facts && (
              <dl className="flex flex-col gap-space-md lg:grid lg:grid-cols-[auto_1fr] lg:gap-x-gutter-md">
                {lesson.letters && <Fact wide label={t('Letters')}><Letters letters={lesson.letters} /></Fact>}
                {lesson.counts && (
                  <Fact label={t('Length')}>
                    <CountBeats min={lesson.counts.min} max={lesson.counts.max}
                      label={lesson.counts.note ? <T>{lesson.counts.note}</T> : lesson.counts.min === lesson.counts.max ? t('{n} counts', { n: lesson.counts.min }) : t('{min}–{max} counts', { min: lesson.counts.min, max: lesson.counts.max })} />
                  </Fact>
                )}
                {lesson.conditions?.length ? (
                  <Fact label={t('When')}>
                    <ul className="flex flex-col gap-space-xs">{lesson.conditions.map((c, i) => <li key={i}><T>{c}</T></li>)}</ul>
                  </Fact>
                ) : null}
                {lesson.list?.length ? (
                  <Fact wide label={t('List')}>
                    <ul className="flex flex-col divide-y divide-outline-variant">
                      {lesson.list.map(([a, b], i) => <li key={i} className="flex flex-col gap-space-xs py-space-sm sm:flex-row sm:items-center sm:justify-between"><span><T>{a}</T></span>{b && <Line text={b} />}</li>)}
                    </ul>
                  </Fact>
                ) : null}
              </dl>
            )}
            {lesson.tip && <Callout icon="lightbulb" title={t('Remember')}><T>{lesson.tip}</T></Callout>}
          </section>

          {lesson.examples.length > 0 && (
            <section aria-label={t('Examples')} className="flex flex-col gap-space-xs rounded-card border border-outline-variant bg-surface-container-lowest p-space-md">
              <Eyebrow>{t('Examples')}</Eyebrow>
              <ul className="flex flex-col divide-y divide-outline-variant">{lesson.examples.slice(0, 3).map(exampleRow)}</ul>
              {more.length > 0 && (
                <details className="group/more">
                  <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-space-xs rounded-control px-space-sm text-body-md font-semibold text-primary hover:bg-surface-container [&::-webkit-details-marker]:hidden">
                    {t('More examples ({n})', { n: more.length })}<Icon name="expand_more" size={20} className="transition-transform group-open/more:rotate-180" />
                  </summary>
                  <ul className="flex flex-col divide-y divide-outline-variant border-t border-outline-variant">{more.map(exampleRow)}</ul>
                </details>
              )}
              {(state.status === 'error' || state.status === 'offline') && <p className="text-body-md" role="status">{state.error}</p>}
            </section>
          )}

          {(lesson.confusableWith.length > 0 || matn.length > 0 || lesson.sources.length > 0) && (
            <section className="flex flex-col gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest p-space-md">
              {lesson.confusableWith.length > 0 && (
                <>
                  <Eyebrow>{t('Easy to mix up with')}</Eyebrow>
                  <div className="flex flex-wrap gap-space-sm">
                    {lesson.confusableWith.map((id) => {
                      const o = getLesson(id)
                      return o ? (
                        <a key={id} href={href('rules', id)} className="inline-flex min-h-11 items-center gap-space-xs-plus rounded-full border border-outline-variant px-space-md no-underline hover:bg-surface-container-low">
                          <span lang="ar" className="text-arabic-label text-on-surface-variant">{o.nameAr}</span>
                        </a>
                      ) : null
                    })}
                  </div>
                </>
              )}
              {(matn.length > 0 || lesson.sources.length > 0 || lesson.review.status === 'verified') && (
                <details className={cn('group', lesson.confusableWith.length > 0 && 'border-t border-outline-variant pt-space-xs')}>
                  <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-space-xs rounded-control px-space-sm text-body-md font-semibold text-primary hover:bg-surface-container [&::-webkit-details-marker]:hidden">
                    {t('Sources and the matn ({n})', { n: lesson.sources.length + matn.length })}
                    <Icon name="expand_more" size={20} className="transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="flex flex-col gap-space-xs pt-space-sm">
                    {matn.map((m) => (
                      <li key={m.k}><a href={`${href('mutun', m.k)}?from=${m.from}&to=${m.to}`} className="text-body-md font-medium text-primary underline-offset-4 hover:underline">{t('In the matn:')} <bdi lang="ar" className="font-arabic">{m.name} {m.range}</bdi></a></li>
                    ))}
                    {lesson.review.status === 'verified' && (
                      <li className="flex gap-space-xs text-body-md text-on-surface-variant"><Icon name="verified" size={18} fill className="mt-space-2xs shrink-0 text-primary" />
                        <span>{t('Checked against at least two sources and the muṣḥaf text. Not yet reviewed by a teacher.')}{lesson.review.notes ? <> <T>{lesson.review.notes}</T></> : null}</span></li>
                    )}
                    {lesson.sources.map((src, i) => (
                      <li key={i} className="text-body-md"><T>{src.title}</T>{src.locator && <span className="text-on-surface-variant"><Sep /><Locator text={src.locator} /></span>}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}
        </article>
      </div>
    </Page>
  )
}

function Fact({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn('flex flex-col gap-space-xs', wide && 'lg:col-span-2')}>
      <dt className="text-label font-semibold tracking-wider text-secondary uppercase rtl:normal-case">{label}</dt>
      <dd className="flex flex-col gap-space-xs text-body-md">{children}</dd>
    </div>
  )
}

/** Source locators mix Arabic, page numbers and URLs: link the URLs, isolate the rest. */
function Locator({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/\S+)/).map((p, i) =>
        /^https?:\/\//.test(p)
          ? <a key={i} href={p.replace(/[)،,.]+$/, '')} target="_blank" rel="noopener" className="break-all text-primary">{p.replace(/^https?:\/\//, '').replace(/[)،,.]+$/, '')} ↗</a>
          : <T key={i}>{p}</T>,
      )}
    </>
  )
}
