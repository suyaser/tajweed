import { Children, type ReactNode } from 'react'
import { arRefs, carryMarks, isArabicLine, splitBidi, splitLatin } from './bidi'
import { digits, isAr } from '../i18n'
import { cn } from '@/lib/utils'

/** One explicit Arabic island inside Latin text. */
export function Bdi({ children }: { children: ReactNode }) {
  // A short run (≤ 30 characters: a term, a letter set, a mnemonic, a bracketed vowel list) never wraps mid-run (m12):
  // a break inside an RTL island in English text flipped its brackets. Longer runs (a title) wrap.
  const nw = typeof children === 'string' && children.trim().length <= 30
  // leading-none only on a run that cannot wrap: a wrapped one needs its line height, or its underline hits the next line
  return <bdi className={cn('font-arabic', !isAr && 'text-[1.1em]', !isAr && nw && 'leading-none', nw && 'whitespace-nowrap')} lang="ar">{children}</bdi>
}

const latinLine = (s: string) => (s.match(/[A-Za-z]/g)?.length ?? 0) > (s.match(/[؀-ۿ]/g)?.length ?? 0)

/** Mixed English–Arabic text: every Arabic run in a top-level string child becomes a <bdi class="a" lang="ar">.
 *  In the Arabic UI it is the other way round: every Latin run becomes a <bdi> so it reads LTR inside the RTL line, and digits are Arabic-Indic. */
export function T({ children }: { children: ReactNode }) {
  return (
    <>
      {Children.map(children, (raw) => {
        if (typeof raw !== 'string') return raw
        const c = glue(raw)
        // an untranslated English line (more Latin than Arabic letters) stays one LTR line with Arabic islands
        return isAr && latinLine(c) ? <bdi dir="ltr">{splitBidi(carryMarks(arRefs(c))).map((p, i) => (p.ar ? <Bdi key={i}>{p.text}</Bdi> : p.text))}</bdi>
          : isAr ? splitLatin(digits(carryMarks(arRefs(c)))).map((p, i) => (p.latin ? <bdi key={i} dir="ltr">{joinParts(p.text)}</bdi> : p.text))
          : splitBidi(carryMarks(arRefs(c))).map((p, i) => (p.ar ? <Bdi key={i}>{p.text}</Bdi> : p.text))
      })}
    </>
  )
}

/** A content line: an all-Arabic line (an example like ٱدْعُ ← اُدْعُ) is its own RTL block so it reads one way (M3);
 *  mixed lines go through <T>. */
export function Line({ text }: { text: string }) {
  const t = isAr ? digits(carryMarks(arRefs(text))) : carryMarks(arRefs(text)) // Arabic UI: Arabic-Indic digits in content
  return isArabicLine(t) ? <span className="block text-start text-verse-inline leading-[2] text-on-surface" lang="ar" dir="rtl">{glue(t)}</span> : <span><T>{t}</T></span> // one element: safe in grid/flex parents (UX B1)
}

/** A Latin name or URL in Arabic text breaks only at its spaces: a word joiner after / and - keeps cpfair/quran-align whole. */
const joinParts = (s: string) => s.replace(/([/-])(?=\S)/g, '$1\u2060')

/** An equation (رَبِّ = رَبْ + بِ) never breaks at its = or +, a name at its al- (al-Husary), a path at its / or -
 *  (cpfair/quran-align), nor a number from the Arabic unit after it (2 حركات). */
const glue = (s: string) => s.replace(/ ([=+]) /g, '\u00a0$1\u00a0').replace(/\b([Aa][lnrsdtz]|[Aa]sh)-(?=[A-Z])/g, '$1\u2011')
  .replace(/\S+\/\S+/g, joinParts).replace(/(\d) (?=[\u0600-\u06FF])/g, '$1\u00a0')
