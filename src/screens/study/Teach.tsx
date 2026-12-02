// The Learn step's teaching (docs/16-teaching-strategy.md): plain words, new words, where it fits, what happens and
// why, how to spot it in the muṣḥaf, common mistakes. Background words and words from other lessons
// that the lesson uses are listed with their meaning, so a beginner never has to look elsewhere.
import { useEffect, useState, type ReactNode } from 'react'
import type { Example, Lesson } from '../../core/types'
import { getLesson } from '../../content'
import { courseOrder } from '../../content/course'
import { fold, loadTeach, teachText, termsIn, type GlossaryEntry, type Teach as TeachT, type Term } from '../../content/teach'
import { href } from '../../app/router'
import { digits, isAr, t } from '../../i18n'
import { Callout, CountBeats, LetterTile, Panel } from '@/components/kit'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { Tx } from './i18n'
import { ExampleCard, type StudyAudio } from './verse'

export function useTeach(lessonId: string) {
  const [s, set] = useState<{ id: string; teach?: TeachT } | null>(null)
  useEffect(() => {
    let live = true
    loadTeach(lessonId).then(teach => live && set({ id: lessonId, teach }), () => live && set({ id: lessonId }))
    return () => { live = false }
  }, [lessonId])
  return s?.id === lessonId ? { loading: false, teach: s.teach } : { loading: true, teach: undefined }
}

const bi = (en: string, ar: string) => ({ en: t(en), ar })

/** One term: the word, how to say it, what it means (and its everyday sense). */
function TermRow({ term, from }: { term: Term; from?: string }) {
  const lesson = from ? getLesson(from) : undefined
  return (
    <li className="flex flex-col gap-space-2xs rounded-control bg-surface-container p-space-md">
      <span className="flex flex-wrap items-baseline gap-x-space-sm">
        <span lang="ar" className="text-naskh-22 leading-[1.5] font-bold text-primary">{term.term}</span>
        {!isAr && <span className="text-body-md text-on-surface-variant italic">{term.say}</span>}
      </span>
      <span className="text-body-md text-on-surface"><Tx>{isAr ? term.ar : term.en}</Tx></span>
      {(isAr ? term.arLiteral : term.literal) && (
        <span className="text-label text-on-surface-variant"><Tx>{t('Literally: {x}', { x: (isAr ? term.arLiteral : term.literal)! })}</Tx></span>
      )}
      {lesson && (
        <a href={href('rules', lesson.id)} className="mt-space-2xs self-start text-label text-primary underline-offset-4 hover:underline">
          <Tx>{courseOrder.indexOf(lesson.id) >= 0 ? t('Lesson {n}: {x}', { n: courseOrder.indexOf(lesson.id) + 1, x: lesson.nameAr }) : lesson.nameAr}</Tx>
        </a>
      )}
    </li>
  )
}

/**
 * The glossary, folded away until wanted: this lesson's background words (`aside`) and the terms from other lessons
 * that its text and card use.
 */
function Glossary({ lesson, teach }: { lesson: Lesson; teach?: TeachT }) {
  const own = new Set((teach?.terms ?? []).map(x => x.term))
  const aside = (teach?.terms ?? []).filter(x => x.aside)
  const text = [
    lesson.summary, ...(lesson.conditions ?? []), lesson.tip ?? '', ...(lesson.list ?? []).flat(), lesson.counts?.note ?? '',
    ...(teach ? [teach.ar.plain, teach.ar.fits, ...teach.ar.how, teach.ar.why, teach.ar.spot ?? '', ...teach.ar.mistakes.flatMap(m => [m.wrong, m.right])] : []),
  ].join(' ')
  const used = (termsIn(text) as GlossaryEntry[]).filter(e => !own.has(e.term) && e.lesson !== lesson.id)
  if (!used.length && !aside.length) return null
  return (
    <details className="group rounded-card border border-outline-variant bg-surface-container-lowest p-space-md">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-space-sm text-body-md font-semibold text-on-surface [&::-webkit-details-marker]:hidden">
        <Icon name="menu_book" size={20} className="text-primary" />
        <span className="flex-1">{t('Glossary ({n})', { n: aside.length + used.length })}</span>
        <Icon name="expand_more" size={20} className="text-outline transition-transform group-open:rotate-180" />
      </summary>
      <ul className="mt-space-sm flex flex-col gap-space-sm">
        {aside.map(e => <TermRow key={e.term} term={e} />)}
        {used.map(e => <TermRow key={e.term} term={e} from={e.lesson} />)}
      </ul>
    </details>
  )
}

/** One idea per card: a gold eyebrow heading, then the body. */
function Card({ title, children }: { title: { en: string; ar: string }; children: ReactNode }) {
  return (
    <Panel className="gap-space-sm sm:p-space-md">
      <h3 className="text-label font-semibold tracking-wider text-secondary uppercase rtl:normal-case rtl:tracking-normal">{isAr ? title.ar : title.en}</h3>
      <div className="flex flex-col gap-space-sm text-body-md text-on-surface">{children}</div>
    </Panel>
  )
}

/**
 * The teaching (docs/ux/refresh.md 5: show, then tell): the plain words with the rule's letters as tiles (the
 * example's letter in focus colours) and its length as beats, then the new words, where it fits, what happens and
 * why, how to spot it in the muṣḥaf (`anchor` shows the sign on the lesson's own word), and the common mistakes.
 * Without a teaching text (not written yet) only the other-lesson words show.
 */
export function Teach({ lesson, anchor, audio }: { lesson: Lesson; anchor?: Example; audio: StudyAudio }) {
  const { loading, teach } = useTeach(lesson.id)
  const [played, setPlayed] = useState(false)
  if (loading) return <Skeleton className="h-40 w-full rounded-card" />
  if (!teach) return <Glossary lesson={lesson} />
  const x = teachText(teach)
  const main = teach.terms.filter(term => !term.aside)
  const letters = lesson.letters?.split(/\s+/).filter(Boolean) ?? []
  const inFocus = fold(anchor?.focus ?? '')
  return (
    <div className="flex min-w-0 flex-col gap-space-md">
      <Card title={bi('In plain words', 'بكلمات بسيطة')}>
        <p className="text-body-lg"><Tx>{x.plain}</Tx></p>
        {letters.length > 0 && (
          <div className="flex flex-wrap gap-space-xs" dir="rtl" lang="ar">
            {letters.map((l, i) => <LetterTile key={i} letter={l} focus={!!inFocus && inFocus.includes(fold(l))} />)}
          </div>
        )}
        {lesson.counts && <CountBeats min={lesson.counts.min} max={lesson.counts.max} label={lesson.counts.note && <Tx>{lesson.counts.note}</Tx>} />}
      </Card>
      {main.length > 0 && (
        <Card title={bi('New words', 'كلمات جديدة')}>
          <ul className="flex flex-col gap-space-sm">{main.map(term => <TermRow key={term.term} term={term} />)}</ul>
        </Card>
      )}
      <Card title={bi('Where it fits', 'أين يقع')}>
        <p><Tx>{x.fits}</Tx></p>
      </Card>
      <Card title={bi('What happens', 'ماذا يحدث')}>
        <ol className="flex flex-col gap-space-sm">
          {x.how.map((s, i) => (
            <li key={i} className="flex gap-space-sm">
              <span className="w-space-md shrink-0 text-label font-semibold text-primary">{digits(i + 1)}</span>
              <span className="min-w-0"><Tx>{s}</Tx></span>
            </li>
          ))}
        </ol>
        <Callout icon="lightbulb" title={t('Why')}><Tx>{x.why}</Tx></Callout>
      </Card>
      {x.spot && (
        <Card title={bi('Spot it in the muṣḥaf', 'كيف تعرفه في المصحف')}>
          <p><Tx>{x.spot}</Tx></p>
          {anchor && <ExampleCard ex={anchor} eyebrow={false} whole={false} className="rounded-control border-0 bg-surface-container" audio={audio} played={played} onPlayed={() => setPlayed(true)} />}
        </Card>
      )}
      {x.mistakes.length > 0 && (
        <Card title={bi('Common mistakes', 'أخطاء شائعة')}>
          <ul className="flex flex-col divide-y divide-outline-variant">
            {x.mistakes.map((m, i) => (
              <li key={i} className="flex flex-col gap-space-xs py-space-sm first:pt-0 last:pb-0">
                <span className="flex gap-space-xs text-on-surface"><Icon name="close" size={18} className="mt-space-2xs shrink-0 text-error" /><Tx>{m.wrong}</Tx></span>
                <span className="flex gap-space-xs text-on-surface-variant"><Icon name="check" size={18} className="mt-space-2xs shrink-0 text-success" /><Tx>{m.right}</Tx></span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Glossary lesson={lesson} teach={teach} />
    </div>
  )
}
