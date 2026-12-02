import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { digits, isAr, t } from '@/i18n'
import { Icon } from '@/components/ui/icon'
import { Chip, ToggleChip } from './controls'
import { Sep } from './layout'
import { PlayButton } from './lesson'

const mmss = (s: number) => digits(`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`)

export interface AudioTransportProps {
  playing: boolean
  loading?: boolean
  /** Text shown instead of playing, e.g. "Audio needs a connection." */
  unavailable?: string
  /** What is playing, used in labels: "Play الضحى ٥". */
  label: string
  /** Who is speaking now: the reciter's name, or "You". */
  speaker?: string
  loop: number
  rate: number
  gap: boolean
  ayahCount?: number
  /** 0-based index into the range. */
  ayahIndex?: number
  /** Seconds left in the pause-to-repeat gap; shows "Your turn". */
  yourTurn?: number | null
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onLoop: () => void
  onRate: () => void
  onGap: () => void
  onSeekAyah?: (index: number) => void
  /** Extra chips after Loop / Speed / Gap (e.g. Colours). */
  chips?: ReactNode
}

const tbtn = 'flex h-control min-w-control cursor-pointer items-center justify-center gap-space-xs rounded-full px-space-sm text-label font-semibold text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface'

/** Docked player transport (design §5.7, §6, §7.5). The ayahs run right to left (Arabic text) in both UI languages, so
 *  the row is pinned LTR: ← Next on the left, Prev → on the right (the ← / → keys do the same); play is never mirrored. */
export function AudioTransport(p: AudioTransportProps) {
  return (
    <div className="flex flex-col gap-space-md" role="group" aria-label={t('Recitation player')}>
      {p.ayahCount ? (
        <div className="flex items-center gap-space-xs" dir="rtl">
          {Array.from({ length: p.ayahCount }, (_, i) => (
            <button key={i} type="button" aria-current={i === p.ayahIndex || undefined} aria-label={t('Ayah {n}', { n: i + 1 })}
              onClick={() => p.onSeekAyah?.(i)} disabled={!p.onSeekAyah}
              className="group flex h-6 min-w-2 flex-1 cursor-pointer items-center disabled:cursor-default">
              <i className={cn('block h-1 w-full rounded-full transition-colors', i <= (p.ayahIndex ?? -1) ? 'bg-primary' : 'bg-surface-container-highest', i === p.ayahIndex && 'h-1.5')} />
            </button>
          ))}
        </div>
      ) : null}
      <p className="min-h-6 text-center text-body-md text-on-surface-variant" aria-live="polite">
        {p.unavailable ??
          (p.yourTurn != null ? (
            <b className="font-semibold text-secondary">{t('Your turn')}{!isAr && <><Sep /><span lang="ar">ردّد</span></>}<Sep />{t('{n}s', { n: Math.ceil(p.yourTurn) })}</b>
          ) : (
            <>{p.speaker && <><bdi lang="ar">{p.speaker}</bdi><Sep /></>}<bdi lang="ar" className="text-on-surface">{p.label}</bdi></>
          ))}
      </p>
      <div className="flex items-center justify-center gap-space-lg" dir="ltr">
        <button type="button" className={tbtn} onClick={p.onNext} aria-label={t('Next ayah')}>
          <Icon name="arrow_back" />{t('Next')}
        </button>
        <PlayButton size="listen" playing={p.playing} loading={p.loading} onClick={p.onPlayPause} disabled={!!p.unavailable}
          label={`${p.playing ? t('Pause') : t('Play')} ${p.label}`} />
        <button type="button" className={tbtn} onClick={p.onPrev} aria-label={t('Previous ayah')}>
          {t('Prev')}<Icon name="arrow_forward" />
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-space-sm gap-y-space-md">
        <ToggleChip icon="repeat" label={t('Loop')} value={digits(`×${p.loop}`)} pressed={p.loop > 1} onClick={p.onLoop} />
        <Chip icon="speed" pressed={p.rate !== 1} onClick={p.onRate}>{t('Slower')}</Chip>
        <ToggleChip icon="hourglass_empty" label={t('Gap')} value={p.gap ? t('on') : t('off')} pressed={p.gap} onClick={p.onGap} />
        {p.chips}
      </div>
    </div>
  )
}

export type RecordState = 'idle' | 'recording' | 'recorded' | 'off'

/**
 * Record yourself: a 64 round error-red button with its state in words under it (never icon-only). `recorded`: the
 * take exists and a tap plays it (play icon). `label` replaces the default words (e.g. Listen's "Saved 0:04").
 */
export function RecordButton({ state, seconds = 0, onClick, offReason, label, ariaLabel }: {
  state: RecordState; seconds?: number; onClick: () => void; offReason?: string; label?: ReactNode; ariaLabel?: string
}) {
  if (state === 'off') return <p className="text-body-md text-on-surface-variant">{offReason ?? t('Recording is off.')}</p>
  const rec = state === 'recording'
  const words = label ?? (rec ? t('Recording {time}', { time: mmss(seconds) }) : state === 'recorded' ? t('Your recitation is recorded. Tap to hear it.') : t('Tap to record'))
  return (
    <div className="flex flex-col items-center gap-space-sm">
      <button type="button" data-state={state} onClick={onClick}
        aria-label={ariaLabel ?? (rec ? t('Stop recording') : state === 'recorded' ? t('Play my recording') : t('Record'))}
        className={cn('grid size-play-lg shrink-0 cursor-pointer place-items-center rounded-full bg-error text-on-error transition-transform active:scale-95',
          rec && 'ring-4 ring-error-container motion-safe:animate-pulse')}>
        <Icon name={rec ? 'stop' : state === 'recorded' ? 'play_arrow' : 'mic'} size={28} fill />
      </button>
      <span className={cn('text-center text-body-md', rec ? 'text-error' : 'text-on-surface-variant')} aria-live="polite">{words}</span>
    </div>
  )
}
