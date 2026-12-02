// Record yourself and play it back (Drill, lesson Say/Recite steps, unit finale). Recordings stay on the device.
import { useEffect, useState, type ReactNode } from 'react'
import type { Recording, VerseKey } from '../../core/types'
import { noteRecording, uuid } from '../../core/store'
import { useRecorder } from '../../audio/useRecorder'
import { list, save } from '../../audio/recordings'
import { playMe, playModelThenMe } from '../../audio/compare'
import { Passage } from '../../components'
import { Callout, Panel, RecordButton } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { digits, t } from '../../i18n'
import { useVerses } from '../path/ui'
import { listenHref } from '../path/helpers'
import { rangeRef } from './helpers'
import { Tx } from './i18n'
import type { StudyAudio } from './verse'

const mmss = (s: number) => digits(`${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`)

/**
 * The takes for `from`/`to` (a verse range, or a pseudo-range like `drill:<id>`) and the record action.
 * `onStatus` reports a saved take, or that recording is off here.
 */
export function useTakes(from: string, to: string, audio: StudyAudio, onStatus?: (s: 'saved' | 'off') => void) {
  const rec = useRecorder()
  const [takes, setTakes] = useState<Recording[]>([])
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(0)
  const recording = rec.state.status === 'recording'
  const refresh = () => list(from, to).then(setTakes, () => setTakes([]))
  useEffect(() => { refresh() }, [from, to]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!recording) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [recording])

  const record = () => {
    if (recording) return rec.stop()
    audio.stop()
    setError(null)
    setNow(Date.now())
    rec.start().then(async take => {
      if (!take) return
      try {
        await save({ id: uuid(), from, to, createdAt: new Date().toISOString(), durationMs: take.durationMs, mime: take.mime, blob: take.blob })
        noteRecording()
      } catch {
        setError(t("Couldn't save the recording. Your device may be out of space."))
      }
      refresh()
    })
  }
  const last = takes[0] as Recording | undefined
  const off = rec.state.status === 'unsupported' || rec.state.status === 'denied'
  useEffect(() => { if (last || off) onStatus?.(last ? 'saved' : 'off') }, [!!last, off]) // eslint-disable-line react-hooks/exhaustive-deps
  const seconds = recording ? Math.max(0, Math.round((now - (rec.state.startedAt ?? now)) / 1000)) : Math.round((last?.durationMs ?? 0) / 1000)
  const alert = error ?? rec.state.error ?? (rec.state.status === 'denied' ? t('The microphone is blocked. Allow it in the browser settings.') : null)
  return { record, recording, last, off: rec.state.status === 'unsupported', alert, seconds, audio }
}
export type Takes = ReturnType<typeof useTakes>

/** The kit record button for a set of takes: Tap to record, Recording 0:04, then "Recorded 0:04" (a tap records again). */
export function RecordControl({ r, offReason = t("Recording isn't available here. Say it aloud, then rate yourself.") }: { r: Takes; offReason?: string }) {
  if (r.off) return <Callout variant="note" icon="mic_off">{offReason}</Callout>
  return (
    <div className="flex flex-col items-center gap-space-sm">
      <RecordButton state={r.recording ? 'recording' : 'idle'} seconds={r.seconds} onClick={r.record}
        label={!r.recording && r.last ? t('Recorded {time}', { time: mmss(r.seconds) }) : undefined}
        ariaLabel={!r.recording && r.last ? t('Record again') : undefined} />
      {r.alert && <p className="text-body-md text-error" role="alert">{r.alert}</p>}
    </div>
  )
}

/** [▶ Reciter] [▶ Me] [▶ Both], all secondary: the screen's one primary is elsewhere (the rating). Needs a take. */
export function CompareControl({ r, reciter, model }: { r: Takes; reciter?: () => void; model?: (rec: Recording) => void }) {
  const { audio, last } = r
  if (!last || r.recording) return <p className="text-body-md text-on-surface-variant">{t('Record first, then compare.')}</p>
  const play = <Icon name="play_arrow" size={20} fill />
  return (
    <div className="flex flex-wrap justify-center gap-space-sm" role="group" aria-label={t('Compare')}>
      {reciter && !audio.offline && <Button variant="secondary" onClick={() => { audio.stop(); reciter() }}>{play}{t('Reciter')}</Button>}
      <Button variant="secondary" onClick={() => { audio.stop(); playMe(audio.player, last) }}>{play}{t('Me')}</Button>
      {model && !audio.offline && <Button variant="secondary" onClick={() => { audio.stop(); model(last) }}>{play}{t('Both')}</Button>}
    </div>
  )
}

const Private = () => <p className="flex items-center gap-space-xs-plus text-caption text-on-surface-variant"><Icon name="lock" size={14} />{t('Recordings stay on this device.')}</p>

/**
 * Record and compare in one block (drill, Recite fallback). With `model` (reciter, then me) and `reciter` (the
 * reciter alone) the compare row has all three.
 */
export function Recorder({ from, to = from, audio, model, reciter, onStatus }: {
  from: string; to?: string; audio: StudyAudio; model?: (rec: Recording) => void; reciter?: () => void; onStatus?: (s: 'saved' | 'off') => void
}) {
  const r = useTakes(from, to, audio, onStatus)
  return (
    <div className="flex flex-col gap-space-md">
      <RecordControl r={r} />
      {r.last && !r.recording && <CompareControl r={r} reciter={reciter} model={model} />}
      <Private />
    </div>
  )
}

/** A numbered sub-card (Say and Recite rows): number, title, optional status at the end. */
export function RowCard({ n, title, status, children }: { n: number; title: string; status?: ReactNode; children: ReactNode }) {
  return (
    <Panel>
      <h3 className="flex items-center gap-space-sm">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-container text-label font-bold text-primary">{digits(n)}</span>
        <span className="min-w-0 flex-1 text-body-lg font-semibold text-on-surface">{title}</span>
        {status}
      </h3>
      {children}
    </Panel>
  )
}

/**
 * A passage to recite (lesson Recite step, unit finale) in one card, its parts split by hairlines: the text, listen,
 * record, and Compare once a take exists (docs/ux/refresh.md 4), then `doneLabel`. No tajweed colours. `onReady` fires
 * once listening finished or a take exists (or neither is possible).
 */
export function PassageRecite({ from, to, audio, doneLabel, onDone, onReady }: {
  from: VerseKey; to: VerseKey; audio: StudyAudio; doneLabel?: string; onDone?: () => void; onReady?: () => void
}) {
  const { verses, ayahs, error, loading } = useVerses(from, to)
  const r = useTakes(from, to, audio, s => (s === 'saved' || audio.offline) && onReady?.())
  const listen = () => {
    if (audio.busy) return audio.stop()
    if (!verses) return
    audio.passage(verses)
    audio.player.whenDone().then(ok => ok && onReady?.())
  }
  return (
    <div className="flex flex-col gap-space-md">
      {!onReady && <p className="text-body-lg text-on-surface"><Tx>{t('Recite {x}. Listen first, then recite it yourself and record.', { x: rangeRef(from, to) })}</Tx></p>}
      <Panel className="gap-space-sm divide-y divide-outline-variant sm:p-space-md [&>*:not(:first-child)]:pt-space-sm">
        <div className="flex flex-col gap-space-xs">
          {loading && <div role="status" className="flex flex-col gap-space-sm-plus py-space-md"><span className="sr-only">{t('Loading the text…')}</span>{[0, 1, 2].map(i => <Skeleton key={i} className="h-6 w-full" />)}</div>}
          {error && <p className="text-body-md text-on-surface-variant">{error}</p>}
          {ayahs && <Passage ayahs={ayahs} size="read" tajweed={false} />}
          <p lang="ar" className="text-arabic-label text-on-surface-variant">{rangeRef(from, to)}</p>
        </div>
        <div className="flex flex-col items-center gap-space-xs">
          {audio.offline ? <p className="text-body-md text-on-surface-variant">{t('Audio needs a connection. Read it aloud instead.')}</p> : (
            <div className="flex w-full items-center gap-space-sm">
              <Button variant="secondary" className="min-w-0 flex-1" aria-pressed={audio.busy} onClick={listen} disabled={!verses}>
                <Icon name={audio.busy ? 'pause' : 'play_arrow'} fill size={20} />{audio.busy ? t('Stop') : t('Listen to the reciter')}
              </Button>
              <Button variant="secondary" size="sm" aria-pressed={audio.slow} onClick={() => audio.setSlow(!audio.slow)}
                className={cn(audio.slow && 'border-primary bg-primary-container text-on-primary-container')}><Icon name="speed" size={20} />{t('Slower')}</Button>
              <Button variant="secondary" size="sm" aria-pressed={audio.loop} aria-label={t('Loop')} onClick={() => audio.setLoop(!audio.loop)}
                className={cn('px-space-sm-plus', audio.loop && 'border-primary bg-primary-container text-on-primary-container')}><Icon name="repeat" size={20} /></Button>
            </div>
          )}
          <Button variant="tertiary" asChild><a href={listenHref(from, to)}>{t('Open in the player')}</a></Button>
        </div>
        <div className="flex flex-col items-center gap-space-sm">
          <RecordControl r={r} />
          <Private />
        </div>
        {r.last && !r.recording && (
          <CompareControl r={r} reciter={() => verses && audio.passage(verses)}
            model={take => { if (verses) { audio.player.load(verses, audio.reciter); playModelThenMe(audio.player, take) } }} />
        )}
      </Panel>
      {onDone && <Button size="lg" className="w-full" onClick={onDone}>{doneLabel}</Button>}
    </div>
  )
}
