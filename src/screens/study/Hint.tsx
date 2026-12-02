// A one-time explanation at the top of a screen; ✕ hides it for good on this device.
import { useState, type ReactNode } from 'react'
import { Nudge } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { href } from '../../app/router'
import { today } from '../../core/day'
import { mem, setMem } from './helpers'
import { t } from '../../i18n'

export function Hint({ id, children }: { id: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(() => !!mem().dismissed?.[`hint:${id}`])
  if (hidden) return null
  const hide = () => { setMem({ dismissed: { ...mem().dismissed, [`hint:${id}`]: today() } }); setHidden(true) }
  return <Nudge action={<Button asChild variant="tertiary" size="sm"><a href={href('guide')}>{t('More')}</a></Button>} onDismiss={hide}>{children}</Nudge>
}
