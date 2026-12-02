// #/onboarding: Welcome (language, backup restore) → Can you read this? → How it works → lesson 1 (doc 12 §6). Reciter, study time and
// teacher days wait in Today's "Set up your routine" card after the first lesson; the منفصل question is asked in its lesson.
import { useRef, useState, type ReactNode } from 'react'
import { completeOnboarding, importJson } from '../core/store'
import { href, navigate } from '../app/router'
import { isAr, lang, setLang, t, type Lang } from '../i18n'
import { Tx } from './study/i18n'
import { verseRef } from './study/helpers'
import { useVerse } from './study/verse'
import { Basics } from './guide/content'
import { courseOrder } from '../content/course'
import { BottomBar, Callout, Chip, GoldDivider, SegmentedControl, Sep } from '@/components/kit'
import { VerseBlock } from '../components'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/** Device-local flag: this learner onboarded with the short flow, so Today offers the routine card (existing users never see it). */
export const ROUTINE_KEY = 'tajweed-path:routine-card'

const N = 3
// Language is fixed per page load, so module-level t() is safe.
const STEP_NAMES = [t('Welcome'), t('Reading check'), t('How it works')]

function Steps({ step }: { step: number }) {
  return (
    <p className="flex items-center justify-center gap-space-sm text-label text-on-surface-variant">
      <span aria-hidden className="flex gap-space-xs">
        {Array.from({ length: N }, (_, i) => <span key={i} className={cn('h-1.5 rounded-full', i === step ? 'w-4 bg-primary' : i < step ? 'w-1.5 bg-primary' : 'w-1.5 bg-surface-container-highest')} />)}
      </span>
      <span>{t('Step {n} of {m}', { n: step + 1, m: N })}<Sep /><Tx>{STEP_NAMES[step]}</Tx></span>
    </p>
  )
}

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const start = () => {
    completeOnboarding({})
    try { localStorage.setItem(ROUTINE_KEY, 'pending') } catch { /* storage blocked: no card */ }
    navigate(href('learn', courseOrder[0]))
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh/var(--zoom)-2*var(--spacing-space-lg))] w-full max-w-narrow flex-col gap-space-lg">
      {step === 0 && <Welcome onNext={() => { setStep(1); window.scrollTo(0, 0) }} />}
      {step === 1 && <ReadingCheck onNext={() => { setStep(2); window.scrollTo(0, 0) }} />}
      {step === 2 && (
        <section className="flex flex-col gap-space-lg">
          <Steps step={2} />
          <header className="flex flex-col items-center gap-space-xs text-center">
            <h1 lang="ar" className="text-arabic-headline text-primary">كيف يعمل</h1>
            {!isAr && <p className="text-headline-md text-on-surface">{t('How the course works')}</p>}
            <p className="text-body-md text-on-surface-variant">{t('Four things to know. You can read this again any time from Help.')}</p>
          </header>
          <Basics />
          <Button size="lg" className="w-full" onClick={start}>{t('Start lesson 1')}<Icon name="arrow_forward" size={20} rtlFlip /></Button>
        </section>
      )}
    </div>
  )
}

function Welcome({ onNext }: { onNext: () => void }) {
  const vs = useVerse('73:4')
  const file = useRef<HTMLInputElement>(null)
  const [err, setErr] = useState<string | null>(null)
  const onFile = async (f?: File) => {
    if (!f) return
    try {
      importJson(await f.text())
      navigate('today')
    } catch (e) {
      setErr(/newer/i.test((e as Error).message)
        ? t('This file is from a newer version of Tajweed Path. Update the app first.')
        : t("This file isn't a Tajweed Path backup."))
    }
  }
  return (
    <>
      <LangChoice />

      <header className="flex flex-col items-center gap-space-xs text-center">
        <p lang="ar" className="text-naskh-32 leading-[1.4] text-primary">مسار التجويد</p>
        {!isAr && <p lang="en" className="text-label tracking-wordmark text-on-surface-variant uppercase">Tajweed Path</p>}
        <GoldDivider />
      </header>

      {vs.verse
        ? <VerseBlock text={vs.verse.text} size="read" brackets={false} reference={verseRef('73:4')} />
        : <Skeleton className="h-14 w-3/4 self-end" />}

      <section className="flex flex-col gap-space-lg">
        <h1 className="text-center text-body-lg font-semibold text-on-surface">{t('A tajweed course on real Quran words, one lesson at a time.')}</h1>
        <ul className="flex flex-col gap-space-sm">
          {([
            ['headphones', t('Lessons are short (about 15 minutes): hear it, say it, then learn the rule')],
            ['menu_book', t('Each lesson ends on a real passage you recite')],
            ['history_edu', t('Brings rules back before you forget them')],
            ['record_voice_over', t("Keeps your teacher's corrections, if you have one")],
          ] as const).map(([icon, text]) => (
            <li key={icon} className="flex items-center gap-space-sm">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-container text-on-surface-variant"><Icon name={icon} size={20} /></span>
              <span className="text-body-md text-on-surface">{text}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-start gap-space-xs text-label text-on-surface-variant">
          <Icon name="info" size={16} className="mt-space-2xs shrink-0" />
          <span><span className="sr-only">{t('An honest note')}: </span>{t('It does not grade your recitation. Only a teacher can. Your recordings stay on this device.')}</span>
        </p>
      </section>

      <BottomBar className="mt-auto lg:static">
        <Button onClick={onNext}>
          {isAr ? 'ابدأ' : <>Begin<Sep /><span lang="ar">ابدأ</span></>}<Icon name="arrow_forward" size={20} rtlFlip />
        </Button>
        <Button variant="tertiary" size="sm" onClick={() => file.current?.click()}><Icon name="restart_alt" size={20} />{t('I have a backup file')}</Button>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => onFile(e.target.files?.[0])} />
        {err && <p role="alert" className="text-center text-body-md text-error">{err}</p>}
      </BottomBar>
    </>
  )
}

/**
 * The course assumes the learner already reads Arabic with its marks (competitor review, doc 14 idea 5). No test, no
 * gate: an honest question, and a pointer to القاعدة النورانية for anyone who can't yet.
 */
function ReadingCheck({ onNext }: { onNext: () => void }) {
  const vs = useVerse('112:1'), vs2 = useVerse('112:2')
  const [answer, setAnswer] = useState<'yes' | 'slow' | null>(null)
  return (
    <section className="flex flex-col gap-space-lg">
      <Steps step={1} />
      <header className="flex flex-col items-center gap-space-xs text-center">
        <h1 className="text-headline-md text-on-surface">{t('Can you read this?')}</h1>
        <p className="text-body-md text-on-surface-variant">{t('The course starts from reading Arabic with its marks (fatha, kasra, sukun…). Read these aloud.')}</p>
      </header>
      <figure className="flex flex-col items-center gap-space-sm rounded-card border border-outline-variant bg-surface-container-lowest px-space-md py-space-lg text-center shadow-card">
        {vs.verse && vs2.verse
          ? <p lang="ar" dir="rtl" className="text-quran text-on-surface">{vs.verse.text} ﴿١﴾ {vs2.verse.text} ﴿٢﴾</p>
          : <Skeleton className="h-14 w-3/4" />}
        <figcaption><Chip tone="gold" icon="bookmark"><span lang="ar">{verseRef('112:1')}–٢</span></Chip></figcaption>
      </figure>
      <div className="flex flex-col gap-space-sm sm:flex-row">
        <Choice on={answer === 'yes'} onClick={() => setAnswer('yes')}><span className="text-body-lg">{t('Yes, I read it')}</span></Choice>
        <Choice on={answer === 'slow'} onClick={() => setAnswer('slow')}><span className="text-body-lg">{t('Not yet, or only slowly')}</span></Choice>
      </div>
      {answer === 'slow' && (
        <Callout variant="note" title={t('Start with القاعدة النورانية')}>
          <Tx>{t('Learn the letters and marks first with القاعدة النورانية (a short reading primer), alongside the first units or before them. A teacher or a maqraʾa can take you through it; see Resources.')}</Tx>{' '}
          <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent('القاعدة النورانية')}`} target="_blank" rel="noopener" className="font-semibold text-primary underline underline-offset-4">{t('Watch القاعدة النورانية')}</a>
        </Callout>
      )}
      <Button size="lg" className="w-full" disabled={!answer} onClick={onNext}>{t('Next')}<Icon name="arrow_forward" size={20} rtlFlip /></Button>
    </section>
  )
}

/** Big two-way choice with aria-pressed (48px+). */
function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn(
        'flex min-h-16 flex-1 cursor-pointer items-center justify-between gap-space-sm rounded-card border px-space-md text-start transition-colors',
        on ? 'border-2 border-primary bg-surface-container-lowest text-primary' : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container',
      )}>
      {children}
      <Icon name={on ? 'check_circle' : 'radio_button_unchecked'} size={22} fill={on} className={on ? 'text-primary' : 'text-outline'} />
    </button>
  )
}

/** First thing on Welcome: the interface language (saved on the device; switching reloads into it). */
function LangChoice() {
  return (
    <div className="flex items-center justify-between gap-space-sm">
      <p className="flex items-center gap-space-xs text-arabic-label text-outline" aria-hidden>
        <span lang="ar">اللغة</span>{!isAr && <><Sep /><span lang="en" className="text-label">Language</span></>}
      </p>
      <SegmentedControl size="sm" label="Language · اللغة" value={lang} onChange={(l: Lang) => setLang(l, l !== lang)} className="w-52"
        options={[{ value: 'ar', label: <span lang="ar">العربية</span> }, { value: 'en', label: <span lang="en">English</span> }]} />
    </div>
  )
}
